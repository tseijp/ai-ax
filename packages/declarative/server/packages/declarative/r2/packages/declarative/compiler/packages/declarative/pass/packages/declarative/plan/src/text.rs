use crate::item::{Item, Items, dirs, hold, into, join, kept, label, leave, ready, reg, run, say, when};
use crate::past::{back, past};
use ai_ax_server_r2_share::{FOLDER, Json, Op, Row};

fn _error<const N: usize>(kind: &'static str, rest: [(&'static str, Json); N]) -> Item {
        let Json::Map(rest) = Json::map(rest) else { return label("") };
        let items = [("error".into(), kind.into())].into_iter().chain(rest).collect();
        into(Op::Say, 0, Json::Map(items))
}

fn _invalid(given: &Json) -> Item {
        _error("invalid_path", [("path", given.part("given").clone())])
}

fn _missing(given: &Json) -> Items {
        let lost = _error("not_found", [("path", given.part("path").clone())]);
        leave("missing").into_iter().chain([lost, label("end")]).collect()
}

fn _opened(given: &Json, max: Json, body: Items) -> Items {
        let path = given.part("path");
        let head = [
                into(Op::Text, 1, [path.clone(), max]),
                when(reg("1"), "!=", Json::Null, "missing"),
                when(reg("1.isBinary"), "=", false, "binary"),
        ];
        let binary = _error("binary_file", [("path", path.clone()), ("size", reg("1.size"))]);
        let tail = leave("binary").into_iter().chain([binary]).collect();
        join([head.into(), body, tail, _missing(given)])
}

fn _saved(given: &Json, text: Json) -> Items {
        let path = given.part("path");
        let mime = given.part("mime").clone();
        let meta = Json::map([("kind", Row::Kind.at(3)), ("site", Row::Site.at(3)), ("type", mime)]);
        [into(Op::Put, 4, [path.clone(), text, meta]), run(Op::Mirror, [reg("4")])].into()
}

fn _done(given: &Json, key: &'static str, value: impl Into<Json>) -> Item {
        let path = given.part("path").clone();
        say([("path", path), ("etag", Row::Etag.at(4)), ("size", Row::Size.at(4)), (key, value.into())])
}

pub(crate) fn read(given: &Json) -> Items {
        if !given.part("path").is_true() {
                return [_invalid(given)].into();
        }
        let [path, max, raw] = ["path", "max", "raw"].map(|it| given.part(it).clone());
        let done = say([
                ("path", path),
                ("size", reg("1.size")),
                ("etag", reg("1.etag")),
                ("truncated", reg("2.truncated")),
                ("content", reg("2.content")),
        ]);
        let body = [into(Op::Show, 2, [reg("1.text"), max.clone(), raw]), done];
        _opened(given, max, body.into())
}

pub(crate) fn write(given: &Json) -> Items {
        let [path, content, etag, max] = ["path", "content", "etag", "max"].map(|it| given.part(it).clone());
        if !path.is_true() {
                return [_invalid(given)].into();
        }
        let size = content.text().map(|it| it.encode_utf16().count() as f64);
        if size.is_none() || size > max.num() {
                return [_error("too_large", [("limit", max)])].into();
        }
        let head = [hold(), into(Op::Head, 3, [path.clone()])];
        let stale = [
                when(reg("3"), "!=", Json::Null, "save"),
                when(Row::Etag.at(3), "!=", etag.clone(), "save"),
                _error("etag_mismatch", [("etag", Row::Etag.at(3))]),
        ];
        let check = if etag.is_true() { stale.into_iter().chain(leave("save")).collect() } else { Items::new() };
        let [_, listed] = ready(given);
        let fresh = [
                when(reg("3"), "=", Json::Null, "over"),
                listed,
                into(Op::Find, 1, [path.clone()]),
                when(reg("1.kind"), "!=", FOLDER, "folder"),
        ];
        let gone = kept(given, [("type", "remove".into()), ("id", path.clone())]);
        let done = |is_new: bool| Items::from([_done(given, "created", is_new)]);
        let made = join([fresh.into(), dirs(given, &path), _saved(given, content.clone()), gone, done(true)]);
        let over = join([past(&path), _saved(given, content), back(given, &path), done(false)]);
        let tail = [_invalid(given), label("end")];
        join([head.into(), check, made, leave("over").into(), over, leave("folder").into(), tail.into()])
}

pub(crate) fn edit(given: &Json) -> Items {
        let [path, old, new] = ["path", "old_string", "new_string"].map(|it| given.part(it).clone());
        if !path.is_true() || !old.is_true() {
                return [_invalid(given)].into();
        }
        let head = [
                into(Op::Splice, 2, [reg("1.text"), old, new]),
                when(reg("2.count"), ">", 0u8, "none"),
                when(reg("2.count"), "=", 1u8, "many"),
                into(Op::Head, 3, [path.clone()]),
        ];
        let kept = join([past(&path), _saved(given, reg("2.text")), back(given, &path)]);
        let none = [_error("string_not_found", [("path", path)])];
        let many = [_error("multiple_matches", [("count", reg("2.count"))])];
        let done = [_done(given, "diff", reg("2.diff"))].into_iter().chain(leave("none")).collect();
        let body = [head.into(), kept, done, none.into(), leave("many").into(), many.into()];
        join([[hold()].into(), _opened(given, Json::Null, join(body))])
}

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
        let bad = [_error("invalid_regex", [("pattern", pattern)]), label("end")];
        join([head.into(), leave("bad").into(), bad.into()])
}
