use crate::refs::{cols_of, fields, keys_of, states};
use ai_ax_server_ui_compiler_pass_plan_item::laid;
use ai_ax_server_ui_compiler_pass_plan_page::paged;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, key_path, page_path};
use alloc::string::String;
use alloc::vec::Vec;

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

pub(crate) fn fresh(draft: &mut Draft, refs: &Json, schema: &Json, [was, moves]: [&Json; 2]) {
        let field = refs.part("field").str("0");
        let named: Vec<&Json> = moves.list().iter().filter(|it| it.str("0") == "col").map(|it| it.part("3")).collect();
        for page in _names(schema).iter().filter(|_| refs.part("field").is_true()) {
                let name = page.text().unwrap_or("");
                let (old, used) = (cols_of(was, name), _used(draft, name, field));
                let is_old = was.list().iter().any(|it| it.str("0") == name);
                let is_made = draft.get(&page_path(name)).is_some();
                if !is_made {
                        _ = paged(draft, &Json::map([("type", "page.add".into()), ("page", page.clone())]));
                }
                let is_held = |it: &Json| old.contains(it) || used.contains(it) || named.contains(&it);
                for col in cols_of(schema, name).into_iter().filter(|it| !is_made || is_old && !is_held(it)) {
                        let item = refs.part("fresh").clone().with(String::from(field), col);
                        let op = [("type", "section.add".into()), ("page", page.clone()), ("items", [item].into())];
                        _ = paged(draft, &Json::map(op));
                }
        }
}

pub(crate) fn only(draft: &mut Draft, op: &Json) {
        let (page, field) = (op.str("page"), op.part("refs").part("field").str("0"));
        let col = op.part("item").part(field);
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
        fresh(draft, refs, schema, [schema, &Json::Null]);
        if lone.is_empty() {
                settled(draft, refs, schema);
        }
        lone.into()
}
