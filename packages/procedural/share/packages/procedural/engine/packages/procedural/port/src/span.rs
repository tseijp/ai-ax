use ai_ax_share_engine_port_code::{Json, Mark, Side, blended, is_block};
use alloc::string::String;
use alloc::vec::Vec;

fn _units(text: &str) -> Vec<u16> {
        text.encode_utf16().collect()
}

fn _taken(marks: &[Json]) -> Vec<Mark<Json>> {
        let edge = |it: &Json, key: &str| it.part(key).num().unwrap_or(0.0) as usize;
        let one = |it: &Json| ([edge(it, "0"), edge(it, "1")], it.list()[2..].to_vec());
        marks.iter().filter(|it| it.list().len() > 2).map(one).collect()
}

fn _given(marks: Vec<Mark<Json>>) -> Vec<Json> {
        let edges = |it: [usize; 2]| it.map(|it| Json::Num(it as f64));
        marks.into_iter().map(|(ends, rest)| Json::List([&edges(ends)[..], &rest].concat())).collect()
}

pub fn carried(marks: &[Json], old: &str, new: &str) -> Vec<Json> {
        _given(ai_ax_share_engine_port_code::carried(&_taken(marks), &_units(old), &_units(new)))
}

pub fn misworn(looks: &Json) -> Option<String> {
        let one = |it: &Json| match it.list() {
                [.., Json::Text(name), Json::Text(value)] => ai_ax_share_engine_port_code::misworn(name, value),
                _ => None,
        };
        looks.list().iter().find_map(one)
}

pub fn merged(base: &Json, mine: &Json, next: &Json) -> Json {
        let side = |it: &Json| Side { text: _units(it.str("text")), marks: _taken(it.part("marks").list()) };
        let ends = ["start", "stop"].map(|it| mine.part(it).num().unwrap_or(0.0) as usize);
        let (made, ends) = blended([base, mine, next].map(side).each_ref(), ends, |it| it.text().is_some_and(is_block));
        let [start, stop] = ends.map(|it| Json::Num(it as f64));
        let is_same = |it: &[&Json; 3]| ["text", "marks"].iter().all(|key| it[0].part(key) == it[1].part(key));
        let sides = [[mine, base, next], [next, base, mine], [mine, next, mine]];
        let kept = sides.iter().find(|it| is_same(it)).map(|it| it[2].part("marks").clone());
        let marks = kept.unwrap_or_else(|| _given(made.marks).into());
        let text = String::from_utf16_lossy(&made.text).into();
        Json::map([("text", text), ("marks", marks), ("start", start), ("stop", stop)])
}
