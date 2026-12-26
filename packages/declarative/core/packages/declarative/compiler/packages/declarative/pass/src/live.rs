use ai_ax_core_share::{BOTH, Code, Json, MUTE, Op};
use alloc::vec::Vec;

fn _read(value: &Json) -> u128 {
        match value {
                Json::Ref(path) => path.split('.').next().and_then(|it| it.parse::<u32>().ok()).map_or(0, |it| 1 << it),
                Json::List(items) => items.iter().fold(0, |out, it| out | _read(it)),
                Json::Map(items) => items.iter().fold(0, |out, it| out | _read(&it.1)),
                _ => 0,
        }
}

fn _written(code: &Code) -> u128 {
        let is_sure = matches!(code.op, Op::Say | Op::Wipe | Op::Dump | Op::Load | Op::Get | Op::Bind);
        if !is_sure || code.to == MUTE {
                return 0;
        }
        1 << (code.to % BOTH) | u128::from(code.to >= BOTH)
}

fn _left(codes: &[Code]) -> Vec<u128> {
        let mut live = Vec::from_iter(codes.iter().map(|_| 0).chain([1]));
        loop {
                let old = live.clone();
                for (at, it) in codes.iter().enumerate().rev() {
                        let is_hop = matches!(it.op, Op::If | Op::Unless | Op::Jump);
                        let hop = if is_hop { live[usize::from(it.at)] } else { 0 };
                        let next = if it.op == Op::Jump { 0 } else { live[at + 1] };
                        live[at] = _read(&it.args) | (hop | next) & !_written(it);
                }
                if live == old {
                        return live;
                }
        }
}

pub(crate) fn trimmed(mut codes: Vec<Code>) -> Vec<Code> {
        let live = _left(&codes);
        for (at, it) in codes.iter_mut().enumerate() {
                if it.op == Op::Go {
                        let regs =
                                (0..BOTH).filter(|reg| live[at] >> reg & 1 == 1).map(Json::from).collect::<Vec<Json>>();
                        it.args = [it.args.list()[0].clone(), regs.into()].into();
                }
                if it.to != MUTE && it.to > BOTH && live[at + 1] & 1 == 0 {
                        it.to -= BOTH;
                }
        }
        codes
}
