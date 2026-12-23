use ai_ax_core_share::{BIND, Code, Json, Lane, Op, decode, encode};
use alloc::vec::Vec;

fn _filled(slots: &Json, input: &Json) -> Json {
        let Json::Map(items) = slots else { return Json::Null };
        Json::Map(items.iter().map(|it| (it.0.clone(), input.part(&it.0).clone())).collect())
}

pub fn bound(bytes: &[u8], input: &Json) -> Option<Vec<u8>> {
        let mut codes: Vec<Code> = decode(bytes)?;
        if let Some(it) = codes.first_mut().filter(|it| it.op == Op::Bind) {
                it.args = _filled(&it.args, input);
        }
        Some(encode(&codes))
}

pub fn entered(bytes: &[u8], input: &Json) -> Option<Lane> {
        let mut lane = Lane::new(bytes)?;
        if let Some(it) = lane.first().filter(|it| it.op == Op::Bind) {
                let input = _filled(&it.args, input);
                lane.keep(BIND, input);
                lane.seek(1);
        }
        Some(lane)
}

pub fn resumed(bytes: &[u8], at: usize, regs: &Json) -> Option<Lane> {
        let mut lane = Lane::new(bytes)?;
        for it in regs.list() {
                let [to, value] = it.list() else { return None };
                lane.keep(u8::try_from(to.num()? as u32).ok()?, value.clone());
        }
        lane.seek(at);
        Some(lane)
}
