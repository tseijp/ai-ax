use crate::pick::{col_of, made, row_of};
use crate::rand::Rand;
use crate::space::Region;
use ai_ax_chore_lite_test_scene_shot::Page;
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _ODD: [[&str; 3]; 4] =
        [["name", "日付", "NAME"], ["name", "a\nb", "o'k"], ["name", "", "o'k"], ["_x", "日付", "o'k"]];

pub(crate) const FINDS: [&str; 5] = ["A", "7", "é", "É", "議"];

pub(crate) fn table(rand: &mut Rand, region: &Region, count: usize) -> [(&'static str, Json); 2] {
        let row = |rand: &mut Rand| {
                let cell = |rand: &mut Rand| {
                        if rand.is_one_in(5) { Json::Null } else { rand.text(region.text).into() }
                };
                Json::List((0..3).map(|_| cell(rand)).collect())
        };
        [
                ("names", ["name", "日付", "o'k"].map(Json::from).into()),
                ("rows", Json::List((0..count).map(|_| row(rand)).collect())),
        ]
}

pub(crate) fn odd(rand: &mut Rand, region: &Region) -> [(&'static str, Json); 2] {
        let [names, rows] = table(rand, region, 3);
        if rand.is_one_in(20) {
                return [("names", _ODD[rand.below(4)].map(Json::from).into()), rows];
        }
        if rand.is_one_in(20) {
                return [names, ("rows", [Json::from(["a", "b", "c", "d"].map(Json::from))].into())];
        }
        if rand.is_one_in(100) {
                let names = (0..498 + rand.below(4)).map(|it| Json::from(format!("c{it}"))).collect();
                return [("names", Json::List(names)), ("rows", [["1".into()].into()].into())];
        }
        [names, rows]
}

fn _heavy(rand: &mut Rand, rows: Json, size: usize) -> Json {
        let tail = |rand: &mut Rand| (0..size).map(|_| format!(" {}", rand.drawn())).collect::<String>();
        let row = |mut it: Json| {
                it.at(2).into_iter().for_each(|cell| *cell = tail(rand).into());
                it
        };
        Json::List(rows.items().into_iter().map(row).collect())
}

pub fn boot(rand: &mut Rand, region: &Region, part: usize) -> Json {
        let (count, size) = [(3, 0), (2500, 0), if region.text == 3 { (4000, 40) } else { (60000, 2) }][region.bulk];
        let [names, (key, rows)] = table(rand, region, count / part);
        let rows = if size > 0 { _heavy(rand, rows, size) } else { rows };
        made("import", [("page", "Sheet".into()), names, (key, rows)].into())
}

pub fn dated(rand: &mut Rand) -> Json {
        let kind = *rand.pick(&["text", "multi", "number", "date", "created", "updated"]).unwrap_or(&"text");
        let head = [("page", "Sheet".into()), ("row", 0.0.into()), ("col", "o'k".into())];
        made("style", head.into_iter().chain([("name", "kind".into()), ("value", kind.into())]).collect())
}

pub fn span(rand: &mut Rand, page: Option<&Page>) -> Json {
        let (is_sorted, is_all) = (rand.is_one_in(3), rand.is_one_in(6));
        let from = if is_sorted { rand.below(5) as f64 } else { row_of(rand, page) };
        let to = if is_all { 2_147_483_646.0 } else { from + rand.below(6) as f64 };
        let skip = if is_sorted {
                from
        } else if rand.is_one_in(4) {
                rand.below(3) as f64
        } else {
                0.0
        };
        let view = Json::map([("top", from.into()), ("skip", skip.into()), ("to", to.into())]);
        if is_sorted { view.with("by", col_of(rand, page)).with("desc", rand.is_one_in(2)) } else { view }
}

pub fn window(rand: &mut Rand, pages: &[Page], id: usize) -> Json {
        let page = rand.pick(pages);
        let on = page.map_or("Sheet".into(), |it| Json::word(&it.name));
        let size = (1.0 + rand.below(40) as f64).into();
        let mut items = Vec::from([("id", format!("w{id}").into()), ("page", on), ("size", size)]);
        items.extend(rand.is_one_in(4).then(|| ("first", (rand.below(5) as f64).into())));
        match rand.below(4) {
                0 | 1 => items.push(("top", Json::Num(row_of(rand, page)))),
                2 => items.extend([
                        ("by", col_of(rand, page).into()),
                        ("desc", Json::Bool(rand.is_one_in(2))),
                        ("skip", (rand.below(5) as f64).into()),
                ]),
                _ => {
                        let scan = page.map(|it| it.cols.iter().map(|col| Json::word(col)).collect());
                        let row = format!("{}", row_of(rand, page));
                        items.push(("scan", Json::List(scan.unwrap_or_default())));
                        items.push(("search", (*rand.pick(&FINDS).unwrap_or(&"A")).into()));
                        items.extend(rand.is_one_in(2).then(|| ("equal", ["_id".into(), row.into()].into())));
                }
        }
        made("window", items)
}
