use crate::item::{Items, into, join, label, leave, reg, say, when};
use crate::text::error;
use ai_ax_server_r2_share::{Json, Op};

pub(crate) fn glob(given: &Json) -> Items {
        let [pattern, source, hits] = ["pattern", "source", "hits"].map(|it| given.part(it).clone());
        let done = say([("pattern", pattern), ("count", reg("1.0")), ("files", reg("1.1"))]);
        [into(Op::Scan, 1, [source, hits]), done].into()
}

pub(crate) fn grep(given: &Json) -> Items {
        let [pattern, source, hits, budget] = ["pattern", "source", "hits", "budget"].map(|it| given.part(it).clone());
        let head = [
                into(Op::Grep, 1, [pattern.clone(), source, hits, budget]),
                when(reg("1"), "!=", Json::Null, "bad"),
                say([
                        ("pattern", pattern.clone()),
                        ("count", reg("1.0")),
                        ("matches", reg("1.1")),
                        ("truncated", reg("1.2")),
                ]),
        ];
        let bad = [error("invalid_regex", [("pattern", pattern)]), label("end")];
        join([head.into(), leave("bad").into(), bad.into()])
}
