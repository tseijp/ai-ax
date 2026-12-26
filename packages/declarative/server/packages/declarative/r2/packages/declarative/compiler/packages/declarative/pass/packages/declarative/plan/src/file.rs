use crate::item::{Items, clear, found, hold, into, join, kept, label, leave, ready, reg, run, say, when};
use ai_ax_server_r2_share::{FOLDER, Json, Op, PAST, TRASH};
use alloc::format;
use alloc::vec::Vec;

pub(crate) fn sync(given: &Json) -> Items {
        [hold(), into(Op::Sync, 0, [given.part("quota").clone()])].into()
}

pub(crate) fn mirror(given: &Json) -> Items {
        let path = given.part("path");
        if !path.is_true() {
                return Vec::new();
        }
        [hold(), into(Op::Head, 1, [path.clone()]), into(Op::Mirror, 0, [reg("1")])].into()
}

pub(crate) fn create(given: &Json) -> Items {
        let [kind, name, blank] = ["kind", "name", "blank"].map(|it| given.part(it).clone());
        let is_folder = kind == FOLDER.into();
        let is_site = given.part("sites").list().contains(&kind);
        let base = [name, blank].into_iter().find(Json::is_true).unwrap_or(kind.clone());
        let site = if is_site && !is_folder { given.part("seed").clone() } else { Json::Null };
        let path = [reg("1"), if is_folder { "/" } else { "" }.into()];
        let made = [
                into(Op::Put, 2, [path.into(), "".into(), Json::map([("kind", kind), ("site", site)])]),
                into(Op::Mirror, 0, [reg("2")]),
        ];
        let free = into(Op::Free, 1, [base, given.part("parent").clone()]);
        let back = [("type", "remove".into()), ("id", reg("1"))];
        join([ready(given).into(), [free].into(), clear(given, &reg("1")), made.into(), kept(given, back)])
}

pub(crate) fn empty(given: &Json) -> Items {
        let all = || [Json::from(TRASH)];
        let count = say([("text", "emptied".into()), ("count", reg("1"))]);
        ready(given)
                .into_iter()
                .chain([run(Op::Drop, all()), run(Op::Drop, [PAST.into()]), into(Op::Purge, 1, all()), count])
                .collect()
}

pub(crate) fn pin(given: &Json) -> Items {
        let id = given.part("id");
        let done = [("text", "pinned".into()), ("id", id.clone()), ("isPinned", reg("2"))];
        let back = [("type", "pin".into()), ("id", id.clone())];
        found(given, join([[into(Op::Pin, 2, [id.clone()])].into(), kept(given, back), [say(done)].into()]))
}

pub(crate) fn replay(given: &Json, from: &'static str, dest: &'static str) -> Items {
        let head = [into(Op::Pop, 1, [from.into()]), when(reg("1"), "!=", Json::Null, "none")];
        let none = [say([("text", format!("nothing to {from}").into())]), label("end")];
        join([
                ready(given).into(),
                head.into(),
                [run(Op::Replay, [reg("1"), dest.into()])].into(),
                leave("none").into(),
                none.into(),
        ])
}
