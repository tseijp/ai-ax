use crate::book::Book;
use crate::pick::{cells, col_of, marks, page_of, row_of};
use crate::rand::Rand;
use crate::raw::raw_of;
use crate::scene::odd_import;
use crate::space::Region;
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::vec::Vec;

const _EDITS: [(usize, &str); 17] = [
        (30, "cell"),
        (12, "style"),
        (3, "meta"),
        (10, "row.add"),
        (6, "row.gap"),
        (6, "row.del"),
        (3, "row.clear"),
        (5, "col.add"),
        (2, "col.del"),
        (3, "col.name"),
        (2, "col.clear"),
        (3, "page.add"),
        (1, "page.del"),
        (2, "page.name"),
        (1, "page.copy"),
        (6, "import"),
        (12, "exec"),
];

const _USERS: [&str; 3] = ["ann", "bob", "cat"];

const _NAMES: [&str; 9] = ["Sheet", "sheet", "計画", "a \"b\"", "it's", "json_each", "p/q", "_x", "a\nb"];

const _COLS: [&str; 9] = ["name", "Name", "日付", "x\"y", "o'k", "_id", "order", "$page", "a\u{0}b"];

pub(crate) fn made(kind: &str, items: Vec<(&'static str, Json)>) -> Json {
        Json::Map([("type", Json::word(kind))].into_iter().chain(items).map(|it| (it.0.into(), it.1)).collect())
}

pub(crate) fn user(rand: &mut Rand, region: &Region) -> &'static str {
        if region.uses == "crowd" { _USERS[rand.below(3)] } else { _USERS[0] }
}

pub(crate) fn edit(rand: &mut Rand, region: &Region, book: &Book) -> Json {
        let kind = rand.swarm(&_EDITS);
        let page = page_of(rand, book);
        let id = Json::from(if rand.is_one_in(12) { "" } else { user(rand, region) });
        let on = page.map_or("Sheet".into(), |it| Json::word(&it.name));
        let (row, col) = (Json::Num(row_of(rand, page)), col_of(rand, page).into());
        let text = if rand.is_one_in(8) { Json::Null } else { rand.text(region.text).into() };
        let named = Json::from(_NAMES[rand.below(9)]);
        let fresh = Json::from(_COLS[rand.below(9)]);
        let now = rand.is_one_in(3).then(|| ("now", format!("t{}", rand.below(9)).into()));
        let made = |kind: &str, items: Vec<(&'static str, Json)>| {
                let is_timed = kind == "cell" || kind == "row.add";
                made(kind, items.into_iter().chain(now.clone().filter(|_| is_timed)).collect())
        };
        match kind {
                "cell" => made(
                        kind,
                        [("id", id), ("page", on), ("row", row), ("col", col), ("text", text), ("marks", marks(rand))]
                                .into(),
                ),
                "style" => {
                        let name = *rand.pick(&["width", "kind", "kind", "color"]).unwrap_or(&"color");
                        let value = if name == "kind" {
                                let kinds = ["hidden", "text", "updated", "created"];
                                rand.pick(&kinds).map_or(Json::Null, |it| (*it).into())
                        } else {
                                text
                        };
                        let row = if name == "color" { row } else { 0.0.into() };
                        made(
                                kind,
                                [
                                        ("id", id),
                                        ("page", on),
                                        ("row", row),
                                        ("col", col),
                                        ("name", name.into()),
                                        ("value", value),
                                ]
                                .into(),
                        )
                }
                "meta" => {
                        let under = *rand.pick(&["", "site/"]).unwrap_or(&"");
                        let from = if rand.is_one_in(4) { 1 } else { 0 };
                        let keys = &["k", "k1", ""][from..=from + rand.below(2)];
                        let patch = keys.iter().map(|it| ((*it).into(), text.clone())).collect();
                        made(kind, [("under", under.into()), ("patch", Json::Map(patch))].into())
                }
                "exec" => raw_of(rand, region, book),
                "row.gap" => {
                        let at = if row == Json::Num(0.0) { 1.0.into() } else { row };
                        let cells = rand.is_one_in(2).then(|| ("cells", cells(rand, region, page)));
                        made("row.add", [("id", id), ("page", on), ("at", at)].into_iter().chain(cells).collect())
                }
                "row.add" if rand.is_one_in(2) => made(kind, [("id", id), ("page", on)].into()),
                "row.add" => made(kind, [("id", id), ("page", on), ("cells", cells(rand, region, page))].into()),
                "row.del" | "row.clear" => made(kind, [("id", id), ("page", on), ("row", row)].into()),
                "col.add" if rand.is_one_in(2) => made(kind, [("page", on), ("col", fresh), ("before", col)].into()),
                "col.add" => made(kind, [("page", on), ("col", fresh)].into()),
                "col.name" => made(kind, [("page", on), ("col", col), ("name", fresh)].into()),
                "col.del" | "col.clear" => made(kind, [("page", on), ("col", col)].into()),
                "page.add" => made(kind, [("page", named)].into()),
                "page.name" | "page.copy" => made(kind, [("page", on), ("name", named)].into()),
                "import" => {
                        let grow = rand.is_one_in(2).then_some(("grow", true.into()));
                        let now = rand.is_one_in(2).then(|| ("now", "t9".into()));
                        let more = odd_import(rand, region);
                        let more = more.into_iter().chain(grow).chain(now);
                        let on = if rand.is_one_in(2) { on } else { named };
                        made(kind, [("id", id), ("page", on)].into_iter().chain(more).collect())
                }
                _ => made(kind, [("page", on)].into()),
        }
}
