use crate::pick::{Items, col_of, looks, row_of, text_of};
use crate::rand::Rand;
use crate::sheet::{FINDS, span};
use crate::space::Region;
use ai_ax_chore_lite_test_scene_shot::Page;
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _INKS: [(&str, bool); 4] = [("font", true), ("size", true), ("color", false), ("fill", false)];

const _KINDS: [&str; 5] = ["hidden", "select", "updated", "created", "number"];

fn _more(rand: &mut Rand, region: &Region, page: Option<&Page>) -> Items {
        let names = (0..1 + rand.below(3)).map(|_| format!("m{}", rand.below(99)).into()).collect::<Vec<Json>>();
        let kind = rand.pick(&_KINDS).map_or(Json::Null, |it| (*it).into());
        let styles = Json::map([("options", text_of(rand, region)), ("kind", kind)]);
        [("col", names.into()), ("before", col_of(rand, page).into()), ("styles", styles)].into()
}

fn _some(rand: &mut Rand, page: Option<&Page>) -> Json {
        let names: Vec<String> = page.map_or(Vec::new(), |it| it.cols.clone());
        let from = rand.below(names.len().max(1));
        let some = names.iter().skip(from).take(1 + rand.below(3)).map(|it| Json::word(it)).collect::<Vec<Json>>();
        if some.is_empty() { ["name".into()].into() } else { some.into() }
}

fn _on(rand: &mut Rand, region: &Region, page: Option<&Page>) -> Items {
        let view = |key: &'static str, it: Json| [("view", Json::map([(key, it)]))].into();
        let row = |rand: &mut Rand| Json::from(row_of(rand, page).max(1.0));
        match rand.below(9) {
                0 => [("row", row(rand))].into(),
                1 => view("equal", [col_of(rand, page).into(), text_of(rand, region)].into()),
                2 => view("search", (*rand.pick(&FINDS).unwrap_or(&"A")).into()),
                3 => Items::new(),
                4..=6 => [("view", span(rand, page))].into(),
                _ => [("row", Json::List((0..1 + rand.below(3)).map(|_| row(rand)).collect()))].into(),
        }
}

fn _cells(rand: &mut Rand, region: &Region, page: Option<&Page>, on: Items) -> Items {
        let names: Vec<String> =
                page.map_or(Vec::new(), |it| it.cols.iter().take(1 + rand.below(3)).cloned().collect());
        let is_new = rand.is_one_in(5) || names.is_empty();
        let names: Vec<Json> = names.iter().map(|it| Json::word(it)).chain(is_new.then(|| "more".into())).collect();
        let line = |rand: &mut Rand| names.iter().map(|_| text_of(rand, region)).collect::<Vec<Json>>().into();
        let rows = (0..1 + rand.below(4)).map(|_| line(rand)).collect::<Vec<Json>>();
        let looks = rand.is_one_in(3).then(|| ("looks", looks(rand, [rows.len(), names.len()])));
        let titled = |it: &Json| (String::from(it.text().unwrap_or("")).into(), format!("t{}", rand.below(999)).into());
        let titles =
                (looks.is_none() && !is_new).then(|| ("names", Json::Map(names.iter().take(1).map(titled).collect())));
        let own = [("cols", names.into()), ("rows", rows.into()), ("grow", is_new.into())];
        own.into_iter().chain(on).chain(looks).chain(titles).collect()
}

pub(crate) fn many(rand: &mut Rand, region: &Region, page: Option<&Page>, kind: &str) -> Items {
        if kind == "down" {
                return [("cols", _some(rand, page)), ("down", true.into()), ("view", span(rand, page))].into();
        }
        let row = Json::Num(row_of(rand, page));
        let view = (kind == "span").then(|| ("view", span(rand, page)));
        let on = view.or_else(|| (!rand.is_one_in(4)).then_some(("row", row)));
        _cells(rand, region, page, on.into_iter().collect())
}

pub(crate) fn wide(rand: &mut Rand, region: &Region, page: Option<&Page>, kind: &str) -> Items {
        if kind == "cols.del" {
                return [("col", _some(rand, page))].into();
        }
        if kind == "cols.add" {
                return _more(rand, region, page);
        }
        let on = _on(rand, region, page);
        if kind == "rows.del" {
                return on;
        }
        let (name, is_text) = _INKS[rand.below(_INKS.len())];
        let value = if rand.is_one_in(3) { Json::Null } else { ["1", "red"][rand.below(2)].into() };
        let text = rand.is_one_in(2).then(|| ("text", is_text.into()));
        let own = [("cols", _some(rand, page)), ("name", name.into()), ("value", value)];
        on.into_iter().chain(own).chain(text).collect()
}
