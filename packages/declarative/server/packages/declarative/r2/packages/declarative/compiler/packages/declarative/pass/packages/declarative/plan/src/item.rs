use ai_ax_server_r2_share::{Json, MUTE, Op};
use alloc::vec::Vec;

pub(crate) type Item = ai_ax_server_r2_share::Item<Op>;

pub(crate) type Items = Vec<Item>;

const _DEPTH: u8 = 20;

const _SAID: &str = "5";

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

pub(crate) fn ready(given: &Json) -> [Item; 2] {
        [hold(), run(Op::Ready, [given.part("quota").clone()])]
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
        let head = [into(Op::Find, 1, [id.clone()]), when(reg("1"), "!=", Json::Null, "missing")];
        let tail = [say([("text", "not found".into()), ("id", id.clone())]), label("end")];
        join([ready(given).into(), head.into(), body, leave("missing").into(), tail.into()])
}

fn _push<const N: usize>(given: &Json, back: [(&'static str, Json); N]) -> Item {
        run(Op::Push, [given.part("into").clone(), Json::map(back), _DEPTH.into(), given.part("group").clone()])
}

pub(crate) fn dirs(given: &Json, dest: &Json) -> Items {
        let made = [
                into(Op::Dirs, 6, [dest.clone()]),
                when(reg("6"), "!=", Json::Null, "dirs"),
                _push(given, [("type", "remove".into()), ("id", reg("6"))]),
                label("dirs"),
        ];
        made.into()
}

pub(crate) fn clear(given: &Json, dest: &Json) -> Items {
        let lost = ["occupied: ".into(), dest.clone()];
        let head = [
                into(Op::Taken, 3, [dest.clone(), reg("1.kind")]),
                when(reg("3"), "!=", Json::Null, "clear"),
                run(Op::Fail, lost),
                label("clear"),
        ];
        join([head.into(), dirs(given, dest)])
}

pub(crate) fn kept<const N: usize>(given: &Json, back: [(&'static str, Json); N]) -> Items {
        let is_fresh = given.part("isFresh").is_true();
        [_push(given, back)]
                .into_iter()
                .chain(is_fresh.then(|| run(Op::Set, ["redo".into(), Vec::new().into()])))
                .collect()
}

fn _apart(at: usize, it: Item) -> Items {
        let own = |label: Json| [(at as f64).into(), label].into();
        match it {
                Item::Do(Op::Fail, _, args) => {
                        let text = Json::word(args.str("0").trim_end_matches(": "));
                        let lost = [("text", text), ("id", args.part("1").clone())];
                        [say(lost), Item::Hop(Op::Jump, Json::Null, own("end".into()))].into()
                }
                Item::Hop(op, args, label) => [Item::Hop(op, args, own(label))].into(),
                Item::Label(label) => [Item::Label(own(label))].into(),
                it => [it].into(),
        }
}

pub(crate) fn many(parts: impl Iterator<Item = Items>) -> Items {
        let one = |(at, items): (usize, Items)| {
                let more = into(Op::More, 5, [reg(_SAID), reg("0")]);
                items.into_iter().flat_map(move |it| _apart(at, it)).chain([more])
        };
        parts.enumerate().flat_map(one).chain([into(Op::Say, 0, reg(_SAID))]).collect()
}
