use crate::pick::{Items, cells, col_of, made, row_of, text_of, typed};
use crate::rand::Rand;
use crate::raw::{raw, shut};
use crate::sheet::{odd, table};
use crate::space::Region;
use crate::wide::{many, wide};
use ai_ax_chore_lite_test_scene_shot::Page;
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::vec::Vec;

const _EDITS: [(usize, &str); 26] = [
        (30, "cell"),
        (12, "cells"),
        (6, "span"),
        (3, "down"),
        (12, "style"),
        (3, "meta"),
        (12, "row.add"),
        (6, "row.gap"),
        (4, "row.copy"),
        (6, "row.del"),
        (3, "rows.del"),
        (8, "paint"),
        (3, "row.clear"),
        (5, "col.add"),
        (2, "col.del"),
        (1, "cols.del"),
        (2, "cols.add"),
        (6, "col.name"),
        (2, "col.clear"),
        (3, "page.add"),
        (1, "page.del"),
        (3, "page.name"),
        (2, "page.copy"),
        (6, "import"),
        (6, "exec"),
        (2, "shut"),
];

const _NAMES: [(&str, &str); 6] = [
        ("row.gap", "row.add"),
        ("span", "cells"),
        ("down", "cells"),
        ("rows.del", "row.del"),
        ("cols.del", "col.del"),
        ("cols.add", "col.add"),
];

const _TIMED: [&str; 7] = ["cell", "cells", "span", "row.add", "row.gap", "row.copy", "row.clear"];

const _USERS: [&str; 3] = ["ann", "bob", "cat"];

const _PAGES: [&str; 9] = ["Sheet", "sheet", "計画", "a \"b\"", "it's", "json_each", "p/q", "_x", "a\nb"];

const _COLS: [&str; 9] = ["name", "Name", "日付", "x\"y", "o'k", "_id", "order", "$page", "a\u{0}b"];

const _KINDS: [&str; 7] = ["hidden", "text", "updated", "created", "multi", "number", "date"];

pub fn user(rand: &mut Rand, region: &Region) -> &'static str {
        if region.uses == "crowd" { _USERS[rand.below(3)] } else { _USERS[0] }
}

fn _fresh(rand: &mut Rand, names: &[&'static str]) -> Json {
        if rand.is_one_in(2) { format!("n{}", rand.below(999)).into() } else { names[rand.below(names.len())].into() }
}

fn _style(rand: &mut Rand, [row, col, text]: [Json; 3]) -> Items {
        let of = |name: &'static str, row: Json, col: Json, value: Json| {
                Vec::from([("row", row), ("col", col), ("name", name.into()), ("value", value)])
        };
        match rand.below(5) {
                0 => of("width", 0.0.into(), col, text),
                1 => of("kind", 0.0.into(), col, rand.pick(&_KINDS).map_or(Json::Null, |it| (*it).into())),
                2 => of("at", row, "".into(), text).into_iter().chain([("loose", true.into())]).collect(),
                3 => of("pin", row, "".into(), text),
                _ => of("color", row, col, text),
        }
}

fn _meta(rand: &mut Rand, text: Json) -> Items {
        let keys = &["k", "k1"][..=rand.below(2)];
        let patch = keys.iter().map(|it| ((*it).into(), text.clone())).collect();
        [("under", ["", "site/"][rand.below(2)].into()), ("patch", Json::Map(patch))].into()
}

pub fn edit(rand: &mut Rand, region: &Region, pages: &[Page], id: &str) -> (&'static str, Json) {
        let (page, is_odd) = (rand.pick(pages), rand.is_one_in(4));
        let kind = match page.map_or(0, |it| it.cols.len()) {
                0 if !is_odd && page.is_some() => "col.add",
                0 if !is_odd => "import",
                _ => rand.swarm(&_EDITS),
        };
        let on = page.map_or("Sheet".into(), |it| Json::word(&it.name));
        let (row, col, text) = (Json::Num(row_of(rand, page)), col_of(rand, page).into(), text_of(rand, region));
        let head = Vec::from([("id", Json::word(id)), ("page", on)]);
        let fresh = |rand: &mut Rand| Items::from([("id", Json::word(id)), ("page", _fresh(rand, &_PAGES))]);
        let more: Items = match kind {
                "exec" => return (kind, raw(rand, region, page)),
                "shut" => return (kind, shut(rand)),
                "meta" => return (kind, made(kind, _meta(rand, text))),
                "cell" => [Items::from([("row", row), ("col", col)]), typed(rand, region, text)].concat(),
                "cells" | "span" | "down" => many(rand, region, page, kind),
                "style" => _style(rand, [row, col, text]),
                "rows.del" | "cols.del" | "cols.add" | "paint" => wide(rand, region, page, kind),
                "row.add" => [("cells", cells(rand, region, page))].into(),
                "row.gap" => {
                        let size = Json::Num(1.0 + rand.below(3) as f64);
                        [("at", row), ("size", size), ("cells", cells(rand, region, page))].into()
                }
                "row.copy" | "row.del" | "row.clear" => [("row", row)].into(),
                "col.add" if rand.is_one_in(2) => [("col", _fresh(rand, &_COLS)), ("before", col)].into(),
                "col.add" => [("col", _fresh(rand, &_COLS))].into(),
                "col.name" => [("col", col), ("name", _fresh(rand, &_COLS))].into(),
                "col.del" | "col.clear" => [("col", col)].into(),
                "page.add" => return (kind, made(kind, fresh(rand))),
                "page.name" => [("name", _fresh(rand, &_PAGES))].into(),
                "page.copy" => [("name", _fresh(rand, &_PAGES)), ("bare", rand.is_one_in(4).into())].into(),
                "import" if rand.is_one_in(2) => {
                        return (kind, made(kind, [fresh(rand), table(rand, region, 3).into()].concat()));
                }
                "import" => odd(rand, region).into_iter().chain([("grow", rand.is_one_in(2).into())]).collect(),
                _ => Vec::new(),
        };
        let now = _TIMED.contains(&kind) && rand.is_one_in(3);
        let now = now.then(|| rand.below(9)).map(|at| ("now", format!("202{at}-12-{}T0{at}:00Z", 28 + at % 4).into()));
        let name = _NAMES.into_iter().find(|it| it.0 == kind).map_or(kind, |it| it.1);
        (kind, made(name, [head, more].concat().into_iter().chain(now).collect()))
}
