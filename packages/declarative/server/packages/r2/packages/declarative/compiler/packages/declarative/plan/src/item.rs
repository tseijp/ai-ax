use ai_ax_server_r2_share::{Json, MUTE, Op};
use alloc::vec::Vec;

pub(crate) type Item = ai_ax_server_r2_share::Item<Op>;

pub(crate) type Items = Vec<Item>;

const _DEPTH: u8 = 20;

pub(crate) fn reg(path: &'static str) -> Json {
        Json::Ref(path.into())
}

pub(crate) fn into(op: Op, to: u8, args: impl Into<Json>) -> Item {
        Item::Do(op, to, args.into())
}

pub(crate) fn run(op: Op, args: impl Into<Json>) -> Item {
        into(op, MUTE, args)
}

pub(crate) fn hold() -> Item {
        run(Op::Hold, Json::Null)
}

pub(crate) fn say<const N: usize>(items: [(&'static str, Json); N]) -> Item {
        into(Op::Say, 0, Json::map(items))
}

pub(crate) fn when(left: Json, cmp: &'static str, right: impl Into<Json>, label: &'static str) -> Item {
        Item::Hop(Op::When, [left, cmp.into(), right.into()].into(), label.into())
}

pub(crate) fn label(name: &'static str) -> Item {
        Item::Label(name.into())
}

pub(crate) fn leave(name: &'static str) -> [Item; 2] {
        [Item::Hop(Op::Jump, Json::Null, "end".into()), label(name)]
}

pub(crate) fn join(parts: impl IntoIterator<Item = Items>) -> Items {
        parts.into_iter().flatten().collect()
}

pub(crate) fn found(given: &Json, body: Items) -> Items {
        let id = given.part("id");
        let head = [hold(), into(Op::Find, 1, [id.clone()]), when(reg("1"), "!=", Json::Null, "missing")];
        let tail = [say([("text", "not found".into()), ("id", id.clone())]), label("end")];
        join([head.into(), body, leave("missing").into(), tail.into()])
}

pub(crate) fn clear(dest: &Json) -> Items {
        let lost = ["occupied: ".into(), dest.clone()];
        [into(Op::Taken, 3, [dest.clone(), reg("1.kind")]), when(reg("3"), "!=", Json::Null, "clear"), run(Op::Fail, lost)]
                .into_iter()
                .chain([label("clear"), run(Op::Dirs, [dest.clone()])])
                .collect()
}

pub(crate) fn kept<const N: usize>(given: &Json, back: [(&'static str, Json); N]) -> Items {
        let push = run(Op::Push, [given.part("into").clone(), Json::map(back), _DEPTH.into()]);
        let is_fresh = given.part("isFresh").is_true();
        [push].into_iter().chain(is_fresh.then(|| run(Op::Set, ["redo".into(), Vec::new().into()]))).collect()
}
