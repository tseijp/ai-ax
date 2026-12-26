use crate::effect::kind;
use ai_ax_server_db_share::{Json, Op};
use alloc::vec::Vec;

type Used = [bool; 256];

const _QUIET: &str = "none";

fn _use(value: &Json, used: &mut Used) {
        match value {
                Json::Ref(path) => {
                        let at = path.split('.').next().and_then(|it| it.parse::<u8>().ok());
                        at.into_iter().for_each(|it| used[usize::from(it)] = true);
                }
                Json::List(items) => items.iter().for_each(|it| _use(it, used)),
                Json::Map(items) => items.iter().for_each(|it| _use(&it.1, used)),
                _ => {}
        }
}

fn _is_mute(node: &Json) -> bool {
        let [_, _, op, args] = node.list() else { return false };
        kind(node) == "do" && Op::of(op) == Some(Op::Log) && args.str("0") == _QUIET
}

fn _is_dead(node: &Json, used: &Used) -> bool {
        let [_, Json::Num(to), ..] = node.list() else { return false };
        kind(node) == "pick" && !used[usize::from(*to as u8)]
}

pub(crate) fn prune(nodes: Vec<Json>) -> Vec<Json> {
        let mut used = [false; 256];
        let mut out: Vec<Json> = Vec::with_capacity(nodes.len());
        for node in nodes.into_iter().rev().filter(|it| !_is_mute(it)) {
                if _is_dead(&node, &used) {
                        continue;
                }
                _use(&node, &mut used);
                out.push(node);
        }
        out.reverse();
        out
}
