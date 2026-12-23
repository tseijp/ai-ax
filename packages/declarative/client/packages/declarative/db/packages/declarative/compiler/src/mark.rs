use crate::shift::lines;
use ai_ax_client_share::Json;
use alloc::vec::Vec;

const _BLOCKS: [&str; 5] = ["heading", "align", "list", "indent", "spacing"];

const _TOGGLES: [&str; 5] = ["bold", "italic", "underline", "strike", "code"];

fn _at(mark: &Json, at: usize) -> f64 {
        mark.list().get(at).and_then(Json::num).unwrap_or(0.0)
}

fn _made(start: f64, stop: f64, name: &str, value: &Json) -> Json {
        [start.into(), stop.into(), Json::word(name), value.clone()].into()
}

fn _is_block(name: &str) -> bool {
        _BLOCKS.contains(&name)
}

pub(crate) fn tidy(marks: Vec<Json>) -> Vec<Json> {
        let mut list: Vec<Json> = marks.into_iter().filter(|it| _at(it, 0) < _at(it, 1)).collect();
        let mut out: Vec<Json> = Vec::new();
        list.sort_by(|a, b| _at(a, 0).total_cmp(&_at(b, 0)).then_with(|| a.str("2").cmp(b.str("2"))));
        for it in list {
                let is_near = |last: &&mut Json| {
                        let is_same = last.str("2") == it.str("2") && last.part("3") == it.part("3");
                        is_same && _at(last, 1) >= _at(&it, 0) && !_is_block(it.str("2"))
                };
                match out.iter_mut().rev().find(is_near) {
                        Some(last) => *last = _made(_at(last, 0), _at(last, 1).max(_at(&it, 1)), it.str("2"), it.part("3")),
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

fn _painted(marks: &[Json], start: f64, stop: f64, name: &str, value: &Json) -> Vec<Json> {
        let mut out = _cut(marks, start, stop, |it| it == name);
        if start < stop && value.text() != Some("") {
                out.push(_made(start, stop, name, value));
        }
        tidy(out)
}

fn _toggled(marks: &[Json], start: f64, stop: f64, name: &str) -> Vec<Json> {
        let on = tidy(marks.iter().filter(|it| it.str("2") == name && it.str("3") == "1").cloned().collect());
        let is_on = on.iter().any(|it| _at(it, 0) <= start && _at(it, 1) >= stop);
        _painted(marks, start, stop, name, &if is_on { "" } else { "1" }.into())
}

fn _blocked(text: &str, marks: &[Json], start: f64, stop: f64, name: &str, value: &Json) -> Vec<Json> {
        let near = lines(text).into_iter().filter(|it| it.0 <= stop && it.1 >= start);
        near.fold(marks.to_vec(), |marks, (from, to)| _painted(&marks, from, to.max(from + 1.0), name, value))
}

fn _cleared(marks: &[Json], start: f64, stop: f64) -> Vec<Json> {
        tidy(_cut(marks, start, stop, |it| !_is_block(it)))
}

pub(crate) fn made(text: &str, marks: &[Json], (start, stop): (f64, f64), name: &str, value: Option<&Json>) -> Json {
        if name == "clear" {
                return _cleared(marks, start, stop).into();
        }
        let given = value.filter(|it| **it != Json::Null).cloned().unwrap_or("".into());
        if _is_block(name) {
                return _blocked(text, marks, start, stop, name, &given).into();
        }
        if value.is_none() && _TOGGLES.contains(&name) {
                return _toggled(marks, start, stop, name).into();
        }
        _painted(marks, start, stop, name, &given).into()
}

pub(crate) fn marked(args: &Json) -> Json {
        let [start, stop] = ["start", "stop"].map(|it| args.part(it).num().unwrap_or(0.0));
        made(args.str("text"), args.part("marks").list(), (start, stop), args.str("name"), args.get("value"))
}
