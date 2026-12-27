use crate::refs::{cols_of, fields, keys_of, states};
use ai_ax_server_ui_compiler_pass_plan_item::laid;
use ai_ax_server_ui_compiler_pass_plan_page::paged;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, key_path, page_path};
use alloc::string::String;
use alloc::vec::Vec;

const _TEXTS: [&str; 5] = ["id", "kind", "label", "marks", "text"];

fn _is_using(item: &Json, col: &Json) -> bool {
        let Json::Map(all) = item else { return false };
        all.iter().any(|(key, it)| !_TEXTS.contains(&&**key) && (it == col || it.list().contains(col)))
}

pub(crate) fn held(draft: &Draft, op: &Json) -> Vec<Json> {
        let (page, id, deep) = (op.str("page"), op.str("id"), [op.str("id"), ":"].concat());
        let is_gone = |key: &String| {
                ["item.del", "section.del"].contains(&op.str("type")) && (key == id || key.starts_with(&deep))
        };
        let col = |key: String| {
                draft.get(&key_path(page, &key)).filter(|it| it.str("kind") == "field").map(|it| it.part("col").clone())
        };
        keys_of(draft, page).into_iter().filter(is_gone).filter_map(col).collect()
}

pub(crate) fn freed(draft: &Draft, op: &Json, had: &[Json]) -> Json {
        let item = |key: String| draft.get(&key_path(op.str("page"), &key)).map(|it| Json::clone(it));
        let left: Vec<Json> = keys_of(draft, op.str("page")).into_iter().filter_map(item).collect();
        let is_free = |col: &Json| !op.part("keep").list().contains(col) && !left.iter().any(|it| _is_using(it, col));
        let once = had.iter().enumerate().filter(|(at, col)| !had[..*at].contains(col) && is_free(col));
        once.map(|(_, col)| col.clone()).collect::<Vec<Json>>().into()
}

fn _names(schema: &Json) -> Vec<Json> {
        let mut out: Vec<Json> = schema.list().iter().map(|it| it.part("0").clone()).collect();
        out.dedup();
        out
}

fn _used(draft: &Draft, page: &str, field: &str) -> Vec<Json> {
        let mut out: Vec<Json> = Vec::new();
        for key in keys_of(draft, page) {
                let col = draft.get(&key_path(page, &key)).map(|it| it.part(field).clone());
                out.extend(col.filter(|it| it.is_true() && !out.contains(it)));
        }
        out
}

fn _renamed<'a>(was: &Json, moves: &'a Json) -> Vec<[&'a Json; 2]> {
        let mut out: Vec<[&Json; 2]> = Vec::new();
        for it in moves.list().iter().filter(|it| it.str("0") == "col") {
                let [page, from, to] = ["1", "2", "3"].map(|at| it.part(at));
                if out.contains(&[page, from]) || cols_of(was, page.text().unwrap_or("")).contains(from) {
                        out.push([page, to]);
                }
        }
        out
}

// @NOTE 取り消しで戻る列は、控えに記入欄がある時だけ置く。控えに無い列は、消す前から layout に無かった
fn _is_noted(moves: &Json, field: &str, col: &Json) -> bool {
        let is_on = |it: &Json| matches!(it, Json::Map(all) if all.iter().any(|it| it.1.part(field) == col));
        moves.list().iter().any(|it| it.str("0") == "tree" && is_on(it.part("2")))
}

pub(crate) fn fresh(draft: &mut Draft, op: &Json, was: &Json) {
        let (refs, schema, moves) = (op.part("refs"), op.part("schema"), op.part("moves"));
        let (field, is_back) = (refs.part("field").str("0"), op.part("back").is_true());
        let named = _renamed(was, moves);
        for page in _names(schema).iter().filter(|_| refs.part("field").is_true()) {
                let name = page.text().unwrap_or("");
                let (old, used) = (cols_of(was, name), _used(draft, name, field));
                let is_old = was.list().iter().any(|it| it.str("0") == name);
                let is_made = draft.get(&page_path(name)).is_some();
                if !is_made {
                        _ = paged(draft, &Json::map([("type", "page.add".into()), ("page", page.clone())]));
                }
                let is_kept = |it: &Json| is_back && !_is_noted(moves, field, it);
                let is_held =
                        |it: &Json| old.contains(it) || used.contains(it) || named.contains(&[page, it]) || is_kept(it);
                for col in cols_of(schema, name).into_iter().filter(|it| !is_made || is_old && !is_held(it)) {
                        let item = refs.part("fresh").clone().with(String::from(field), col);
                        let op = [("type", "section.add".into()), ("page", page.clone()), ("items", [item].into())];
                        _ = paged(draft, &Json::map(op));
                }
        }
}

pub(crate) fn only(draft: &mut Draft, op: &Json) {
        let (page, field) = (op.str("page"), op.part("refs").part("field").str("0"));
        let item = op.part("item");
        let col = [item].into_iter().chain(item.part("items").list()).map(|it| it.part(field)).find(|it| it.is_true());
        let col = col.unwrap_or(&Json::Null);
        let is_twin = |it: &String| draft.get(&key_path(page, it)).is_some_and(|at| at.part(field) == col);
        let twins: Vec<String> = keys_of(draft, page).into_iter().filter(is_twin).collect();
        for id in twins.into_iter().rev().filter(|_| col.is_true()) {
                laid(draft, &Json::map([("type", "item.del".into()), ("page", Json::word(page)), ("id", id.into())]));
        }
}

pub(crate) fn settled(draft: &mut Draft, refs: &Json, schema: &Json) {
        let is_page = |it: &&String| schema.list().iter().any(|row| row.str("0") == **it);
        for page in draft.names().iter().filter(is_page).filter(|_| refs.part("field").is_true()) {
                fields(draft, page, refs, schema);
        }
        states(draft, refs, schema);
}

pub(crate) fn mend(draft: &mut Draft, op: &Json) -> Json {
        let (refs, schema) = (op.part("refs"), op.part("schema"));
        let names = _names(schema);
        let field = refs.part("field").str("0");
        let is_lone = |it: &&String| !names.iter().any(|on| on.text() == Some(it));
        let of = |it: &String| [Json::word(it), _used(draft, it, field).into()].into();
        let lone: Vec<Json> = draft.names().iter().filter(is_lone).map(of).collect();
        fresh(draft, op, schema);
        if lone.is_empty() {
                settled(draft, refs, schema);
        }
        lone.into()
}
