use crate::book::Book;
use crate::rand::Rand;
use crate::space::Region;
use crate::pick::{col_of, page_of, row_of};
use crate::story::made;
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _ODD: [[&str; 3]; 4] =
        [["name", "日付", "NAME"], ["name", "a\nb", "o'k"], ["name", "", "o'k"], ["_x", "日付", "o'k"]];

pub(crate) fn import_of(rand: &mut Rand, region: &Region, count: usize) -> [(&'static str, Json); 2] {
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

pub(crate) fn odd_import(rand: &mut Rand, region: &Region) -> Vec<(&'static str, Json)> {
        let mut out = Vec::from(import_of(rand, region, 3));
        if rand.is_one_in(2) {
                let cut = |it: &Json| Json::from(it.list()[..1].to_vec());
                let rows: Vec<Json> = out[1].1.list().iter().map(cut).collect();
                out = [("names", cut(&out[0].1)), ("rows", rows.into())].into();
        }
        if rand.is_one_in(12) {
                let odd = [["a", "b", "c", "d"].map(Json::from).into(), [1.0.into()].into()];
                out[1].1.at(1).into_iter().for_each(|it| it.clone_from(&odd[rand.below(2)]));
        }
        if rand.is_one_in(12) {
                out[0].1 = _ODD[rand.below(4)].map(Json::from).into();
        }
        if rand.is_one_in(100) {
                let names = (0..498 + rand.below(4)).map(|it| Json::from(format!("c{it}"))).collect();
                out = [("names", Json::List(names)), ("rows", [["1".into()].into()].into())].into();
        }
        out
}

fn _heavy(rand: &mut Rand, rows: Json, size: usize) -> Json {
        let tail = |rand: &mut Rand| (0..size).map(|_| format!(" {}", rand.next())).collect::<String>();
        let row = |mut it: Json| {
                if let Some(cell) = it.at(2) {
                        *cell = tail(rand).into();
                }
                it
        };
        Json::List(rows.items().into_iter().map(row).collect())
}

pub(crate) fn boot(rand: &mut Rand, region: &Region, part: usize) -> Json {
        let (count, size) = [(3, 0), (2500, 0), if region.text == 3 { (4000, 40) } else { (60000, 2) }][region.bulk];
        let [names, (key, rows)] = import_of(rand, region, count / part);
        let rows = if size > 0 { _heavy(rand, rows, size) } else { rows };
        made("import", [("page", "Sheet".into()), names, (key, rows)].into())
}

pub(crate) fn dated(rand: &mut Rand) -> Json {
        let kind = *rand.pick(&["text", "text", "created", "updated"]).unwrap_or(&"text");
        let head = [("page", "Sheet".into()), ("row", 0.0.into()), ("col", "o'k".into())];
        made("style", head.into_iter().chain([("name", "kind".into()), ("value", kind.into())]).collect())
}

pub(crate) fn window(rand: &mut Rand, book: &Book, id: usize) -> Json {
        let page = page_of(rand, book);
        let on = page.map_or("Sheet".into(), |it| Json::word(&it.name));
        let mut items = Vec::from([
                ("id", format!("w{id}").into()),
                ("page", on),
                ("size", (1.0 + rand.below(40) as f64).into()),
        ]);
        items.extend(rand.is_one_in(4).then(|| ("first", (rand.below(5) as f64).into())));
        if rand.is_one_in(2) {
                items.push(("top", Json::Num(row_of(rand, page))));
                return made("window", items);
        }
        items.extend([("by", col_of(rand, page).into()), ("desc", Json::Bool(rand.is_one_in(2)))]);
        items.push(("skip", (rand.below(5) as f64).into()));
        if rand.is_one_in(2) {
                let scan = page.map(|it| it.cols.iter().map(|col| Json::word(&col.1)).collect()).unwrap_or_default();
                items.extend([
                        ("scan", Json::List(scan)),
                        ("search", ["A", "7", "é", "É", "議"][rand.below(5)].into()),
                ]);
        }
        let below = page.and_then(|it| it.cols.get(id % it.cols.len().max(1))).filter(|_| id % 3 == 0);
        items.extend(below.map(|it| ("below", [Json::word(&it.1), ["B", "5", "É", "議"][id % 4].into()].into())));
        made("window", items)
}
