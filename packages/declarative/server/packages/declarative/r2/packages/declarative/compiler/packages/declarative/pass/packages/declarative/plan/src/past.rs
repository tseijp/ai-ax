use crate::item::{Items, found, into, join, kept, leave, reg, run, say, when};
use ai_ax_server_r2_share::{Json, Op, PAST};

fn _at(slot: Json) -> Json {
        [PAST.into(), "/".into(), slot].into()
}

pub(crate) fn past(path: &Json) -> Items {
        [into(Op::Past, 7, Json::Null), run(Op::Copy, [path.clone(), _at(reg("7"))])].into()
}

pub(crate) fn back(given: &Json, path: &Json) -> Items {
        kept(given, [("type", "turn".into()), ("id", path.clone()), ("from", reg("7"))])
}

pub(crate) fn turned(given: &Json) -> Items {
        let (id, from) = (given.part("id"), _at(given.part("from").clone()));
        let head = [into(Op::Head, 3, [from.clone()]), when(reg("3"), "!=", Json::Null, "lost")];
        let put = [into(Op::Copy, 4, [from, id.clone()]), run(Op::Mirror, [reg("4")])];
        let said = |text: &'static str| Items::from([say([("text", text.into()), ("id", id.clone())])]);
        let lost = join([leave("lost").into(), said("no longer kept")]);
        found(given, join([head.into(), past(id), put.into(), back(given, id), said("restored"), lost]))
}
