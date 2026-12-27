use crate::enter::{entered, resumed};
use crate::step::Node;
use ai_ax_core_share::{Json, Machine, Op, read};
use alloc::vec::Vec;

type Core = Machine<Op, Node>;

fn _stepped(it: &mut Core, kind: usize, given: Vec<Json>) -> Option<Json> {
        let (size, mut rest) = (given.len(), given.into_iter());
        let at = rest.next()?.num()? as u32;
        let ask = match (kind, size, rest.next(), rest.next(), rest.next()) {
                (0, 3, Some(Json::Bytes(bytes)), Some(input), _) => it.enter(at, entered(&bytes, &input)),
                (1, _, value, ..) => it.answer(at, Ok(value)),
                (2, 2, Some(error), ..) => it.answer(at, Err(error.text()?.into())),
                (3, 4, Some(Json::Bytes(bytes)), Some(pc), Some(regs)) => {
                        let pc = pc.num()? as usize;
                        it.host().limit(at, bytes.len(), &regs);
                        it.enter(at, resumed(&bytes, pc, regs))
                }
                _ => return None,
        };
        let woken = it.woken().into_iter().map(Json::from).collect::<Vec<Json>>();
        Some([ask, it.host().writes(), woken.into()].into())
}

fn _turned(it: &mut Core, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?.items();
        drop(input);
        if let (4, [side]) = (kind, &*given) {
                it.host().settle(side.text()?);
                return Some(Json::Null);
        }
        _stepped(it, kind, given)
}

ai_ax_core_share::port!(Core, _turned);
