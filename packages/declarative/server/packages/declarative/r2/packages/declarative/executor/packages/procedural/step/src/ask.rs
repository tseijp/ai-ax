use ai_ax_server_r2_executor_step_tree::Shelf;
use ai_ax_server_r2_share::{Json, Op};
use alloc::string::String;
use alloc::vec::Vec;

fn _many(kind: &'static str, items: Vec<Json>) -> Option<Json> {
        (!items.is_empty()).then(|| [kind.into(), items.into()].into())
}

pub(crate) fn join(parts: &Json) -> String {
        match parts {
                Json::Text(text) => String::from(&**text),
                parts => parts.list().iter().map(join).collect(),
        }
}

pub(crate) fn path(args: &Json, at: usize) -> String {
        args.list().get(at).map(join).unwrap_or_default().trim_end_matches('/').into()
}

pub(crate) fn ask(op: Op, args: &Json, shelf: &Shelf) -> Option<Json> {
        let part = |at: usize| args.list().get(at).cloned().unwrap_or_default();
        let mark = |dir: Json| [dir, "".into(), Json::map([("kind", "folder".into())])].into();
        let id = path(args, 0);
        match op {
                Op::Ready if shelf.is_listed() => None,
                Op::Sync | Op::Ready => Some(["list".into()].into()),
                Op::Head => _many("head", [id.into()].into()),
                Op::Taken => _many("head", [[&id, "/"].concat().into(), id.into()].into()),
                Op::Text => Some(["text".into(), id.into(), part(1)].into()),
                Op::Put => _many("put", [[join(&part(0)).into(), part(1), part(2)].into()].into()),
                Op::Dirs => _many("put", shelf.missing(&id).into_iter().map(mark).collect()),
                Op::Copy => Some(["copy".into(), id.into(), path(args, 1).into()].into()),
                Op::Move => Some(["move".into(), id.into(), path(args, 1).into()].into()),
                Op::Drop => _many("drop", [id.into()].into()),
                Op::Purge => Some(["erase".into(), id.into()].into()),
                Op::Shut => Some(["shut".into(), id.into()].into()),
                Op::Scan => Some(["scan".into(), part(0), part(1)].into()),
                Op::Grep => Some(["grep".into(), part(0), part(1), part(2), part(3)].into()),
                _ => None,
        }
}
