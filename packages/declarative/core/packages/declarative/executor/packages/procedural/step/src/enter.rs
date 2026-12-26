use ai_ax_core_share::{BIND, Json, Lane, Op, filled};

pub(crate) fn entered(bytes: &[u8], input: &Json) -> Option<Lane> {
        let mut lane = Lane::new(bytes)?;
        if let Some(it) = lane.first().filter(|it| it.op == Op::Bind) {
                let input = filled(&it.args, input);
                lane.keep(BIND, input);
                lane.seek(1);
        }
        Some(lane)
}

pub(crate) fn resumed(bytes: &[u8], at: usize, regs: Json) -> Option<Lane> {
        let mut lane = Lane::new(bytes)?;
        for it in regs.items() {
                let [to, value] = <[Json; 2]>::try_from(it.items()).ok()?;
                lane.keep(u8::try_from(to.num()? as u32).ok()?, value);
        }
        lane.seek(at);
        Some(lane)
}
