#![no_std]

extern crate alloc;

mod cast;
mod follow;
mod mend;
mod named;
mod refs;
mod spot;
mod turned;

use ai_ax_server_ui_compiler_pass_plan_item::laid;
use ai_ax_server_ui_compiler_pass_plan_page::paged;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, Tree, bare, page_path};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _known(draft: &Draft, op: &Json) -> Result<(), String> {
        let is_known = op.str("type") == "page.add" || draft.get(&page_path(op.str("page"))).is_some();
        if is_known {
                Ok(())
        } else {
                Err(format!("no page: {} (pages: {})", op.str("page"), draft.names().join(", ")))
        }
}

fn _checked(op: &Json) -> Result<(), String> {
        let cols = refs::cols_of(op.part("schema"), op.str("page"));
        let given = Json::map([("items", [op.part("item").clone(), op.part("patch").clone()].into())]);
        let lack = [&given, op].into_iter().find_map(|it| refs::lacking(it, op.part("refs").part("field"), &cols));
        let Some(lack) = lack.filter(|_| *op.part("schema") != Json::Null) else { return Ok(()) };
        let names: Vec<&str> = cols.iter().filter_map(Json::text).collect();
        Err(format!("no col: {lack} (cols: {})", names.join(", ")))
}

fn _valued(draft: &mut Draft, op: &Json) -> Json {
        let path = [op.str("head"), op.str("key")].concat();
        match op.part("value") {
                Json::Null => draft.cut(&path),
                value => draft.put(path, value.clone()),
        }
        op.part("value").clone()
}

fn _told(draft: &mut Draft, op: &Json) -> Result<Json, String> {
        if op.str("type") == "follow" {
                return Ok(follow::follow(draft, op));
        }
        if op.str("type") == "mend" {
                return Ok(mend::mend(draft, op));
        }
        if op.str("type") == "value.set" {
                return Ok(_valued(draft, op));
        }
        let is_far = op.get("on").is_some_and(|it| *it != Json::Null && it.text() != Some(op.str("page")));
        let near = bare(op, if is_far { &["into", "after"] } else { &[] });
        _known(draft, &near)?;
        let op = &named::named(draft, near)?;
        _checked(op)?;
        if op.part("only").is_true() {
                mend::only(draft, op);
        }
        let had = mend::held(draft, op);
        let told = laid(draft, op).or_else(|| paged(draft, op)).unwrap_or(Ok(Json::Null))?;
        if op.part("refs").is_true() {
                refs::states(draft, op.part("refs"), op.part("schema"));
        }
        Ok(if had.is_empty() { told } else { told.with("cols", mend::freed(draft, op, &had)) })
}

fn _recorded(step: Json, op: &Json) -> Option<Json> {
        if op.str("type") != "follow" || *step.part("0") != Json::from(5u8) {
                return Some(step);
        }
        turned::noted(step.part("1"), op).map(|it| [5u8.into(), it].into())
}

pub fn plan(op: &Json, tree: &Tree) -> Vec<Json> {
        let mut draft = Draft::new(tree);
        match _told(&mut draft, op) {
                Ok(told) => {
                        let steps = draft
                                .steps(told, if op.str("type") == "value.set" { op.str("head") } else { "pages/" });
                        steps.into_iter().filter_map(|it| _recorded(it, op)).collect()
                }
                Err(text) => [[4u8.into(), text.into()].into()].into(),
        }
}
