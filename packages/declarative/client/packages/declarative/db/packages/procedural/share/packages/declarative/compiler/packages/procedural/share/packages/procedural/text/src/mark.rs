use ai_ax_client_share_patch::{Json, is_block};
use alloc::vec::Vec;

pub const TOGGLES: [&str; 5] = ["bold", "italic", "underline", "strike", "code"];

fn _at(mark: &Json, at: usize) -> f64 {
        mark.list().get(at).and_then(Json::num).unwrap_or(0.0)
}

fn _made(start: f64, stop: f64, name: &str, value: &Json) -> Json {
        [start.into(), stop.into(), Json::word(name), value.clone()].into()
}

pub(crate) fn tidy(marks: Vec<Json>) -> Vec<Json> {
        let mut list: Vec<Json> = marks.into_iter().filter(|it| _at(it, 0) < _at(it, 1)).collect();
        let mut out: Vec<Json> = Vec::new();
        list.sort_by(|a, b| _at(a, 0).total_cmp(&_at(b, 0)).then_with(|| a.str("2").cmp(b.str("2"))));
        for it in list {
                let is_near = |last: &&mut Json| {
                        let is_same = last.str("2") == it.str("2") && last.part("3") == it.part("3");
                        is_same && _at(last, 1) >= _at(&it, 0) && !is_block(it.str("2"))
                };
                match out.iter_mut().rev().find(is_near) {
                        Some(last) => {
                                *last = _made(_at(last, 0), _at(last, 1).max(_at(&it, 1)), it.str("2"), it.part("3"))
                        }
                        None => out.push(it),
                }
        }
        out
}

fn _cut(marks: &[Json], start: f64, stop: f64, is_so: impl Fn(&str) -> bool) -> Vec<Json> {
        let parts = |it: &Json| {
                let (from, to, name) = (_at(it, 0), _at(it, 1), it.str("2"));
                if !is_so(name) || to <= start || from >= stop {
                        return Vec::from([it.clone()]);
                }
                let two = [_made(from, start, name, it.part("3")), _made(stop, to, name, it.part("3"))];
                two.into_iter().filter(|it| _at(it, 0) < _at(it, 1)).collect()
        };
        marks.iter().flat_map(parts).collect()
}

pub(crate) fn painted(marks: &[Json], start: f64, stop: f64, name: &str, value: &Json) -> Vec<Json> {
        let mut out = _cut(marks, start, stop, |it| it == name);
        if start < stop && value.text() != Some("") {
                out.push(_made(start, stop, name, value));
        }
        tidy(out)
}

fn _toggled(marks: &[Json], start: f64, stop: f64, name: &str) -> Vec<Json> {
        let on = tidy(marks.iter().filter(|it| it.str("2") == name && it.str("3") == "1").cloned().collect());
        let is_on = on.iter().any(|it| _at(it, 0) <= start && _at(it, 1) >= stop);
        painted(marks, start, stop, name, &if is_on { "" } else { "1" }.into())
}

pub fn lines(text: &str) -> Vec<(f64, f64)> {
        let step = |from: &mut f64, line: &str| {
                let at = *from;
                let end = at + line.encode_utf16().count() as f64;
                *from = end + 1.0;
                Some((at, end))
        };
        text.split('\n').scan(0.0, step).collect()
}

fn _blocked(text: &str, marks: &[Json], start: f64, stop: f64, name: &str, value: &Json) -> Vec<Json> {
        let near = lines(text).into_iter().filter(|it| it.0 <= stop && it.1 >= start);
        let is_on = |it: (f64, f64)| {
                marks.iter().any(|on| {
                        on.str("2") == name && on.part("3") == value && _at(on, 0) <= it.0 && _at(on, 1) > it.0
                })
        };
        let off = "".into();
        let value = if name == "list" && near.clone().all(is_on) { &off } else { value };
        near.fold(marks.to_vec(), |marks, (from, to)| painted(&marks, from, to.max(from + 1.0), name, value))
}

// @MEMO 末尾が改行の文字列は、末尾まで届く範囲を文字数 + 1 まで広げること (server は末尾の空の行の分まで mark を保存する。文字数までで切ると、解除した後に末尾の 1 文字分が残る)
pub fn made(text: &str, marks: &[Json], (start, stop): (f64, f64), name: &str, value: Option<&Json>) -> Json {
        let size = text.encode_utf16().count() as f64;
        let stop = if stop >= size && text.ends_with('\n') { size + 1.0 } else { stop };
        if name == "clear" {
                return tidy(_cut(marks, start, stop, |it| !is_block(it))).into();
        }
        let given = value.filter(|it| **it != Json::Null).cloned().unwrap_or("".into());
        if is_block(name) {
                return _blocked(text, marks, start, stop, name, &given).into();
        }
        if value.is_none() && TOGGLES.contains(&name) {
                return _toggled(marks, start, stop, name).into();
        }
        painted(marks, start, stop, name, &given).into()
}

pub(crate) fn is_held(mark: &Json) -> bool {
        _at(mark, 0) == _at(mark, 1)
}

fn _held(marks: &[Json], at: f64, name: &str, value: Option<&Json>) -> Vec<Json> {
        let on: Vec<&Json> =
                marks.iter().filter(|it| it.str("2") == name && _at(it, 0) <= at && _at(it, 1) >= at).collect();
        let last = on.iter().find(|it| is_held(it)).or_else(|| on.iter().find(|it| _at(it, 0) < at));
        let turned = if last.is_some_and(|it| it.str("3") == "1") { "" } else { "1" };
        let rest = marks.iter().filter(|it| !is_held(it) || it.str("2") != name).cloned();
        rest.chain([_made(at, at, name, &value.cloned().unwrap_or(turned.into()))]).collect()
}

pub fn marked(args: &Json) -> Json {
        let [start, stop] = ["start", "stop"].map(|it| args.part(it).num().unwrap_or(0.0));
        let (marks, name, value) = (args.part("marks").list(), args.str("name"), args.get("value"));
        if start == stop && !is_block(name) && !["link", "clear"].contains(&name) {
                return _held(marks, start, name, value).into();
        }
        made(args.str("text"), marks, (start, stop), name, value)
}
