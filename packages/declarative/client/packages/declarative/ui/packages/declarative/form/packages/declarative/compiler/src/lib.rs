#![no_std]

extern crate alloc;

use ai_ax_client_share_patch::{Json, emit, is_text, kept, said, state};
use alloc::borrow::ToOwned;
use alloc::vec::Vec;

const _READS: [(&str, &[&str]); 3] = [("input", &["draft"]), ("reset", &[]), ("submit", &["draft", "sending", "sent"])];

fn _input(event: &Json, facts: &Json) -> Vec<Json> {
        if !is_text(event.part("name")) {
                return Vec::new();
        }
        let value = event.get("value").filter(|it| **it != Json::Null).map(said).unwrap_or_default();
        let draft = facts.part("draft").clone().with(event.str("name").to_owned(), value);
        [state(Json::map([("draft", draft), ("lacks", [].into())]), true)].into()
}

fn _submit(event: &Json, facts: &Json) -> Vec<Json> {
        let held = |name: &Json| Some(facts.part("draft").part(&said(name))).filter(|it| it.is_true());
        let lacks: Vec<Json> = event.part("required").list().iter().filter(|it| held(it).is_none()).cloned().collect();
        let is_done = facts.part("sent").is_true() && !event.part("names").list().iter().any(|it| held(it).is_some());
        if !is_text(event.part("page")) || facts.part("sending").is_true() || is_done {
                return Vec::new();
        }
        if !lacks.is_empty() {
                let first = emit("reveal", lacks[0].clone());
                return [state(Json::map([("lacks", lacks.into())]), true), first].into();
        }
        let row: Vec<Json> =
                event.part("names").list().iter().map(|it| held(it).cloned().unwrap_or_default()).collect();
        let body = kept(event, &["page", "names"]).with("rows", [row.into()]);
        let post = kept(event, &["path"]).with("body", body);
        [state(Json::map([("sending", true.into())]), true), emit("post", post)].into()
}

fn _compile(event: &Json, facts: &Json) -> Json {
        let made = match event.str("type") {
                "input" => _input(event, facts),
                "reset" => {
                        let fresh = [("draft", Json::map([])), ("sent", false.into()), ("lacks", [].into())];
                        [state(Json::map(fresh), true)].into()
                }
                "submit" => _submit(event, facts),
                _ => Vec::new(),
        };
        made.into()
}

ai_ax_client_share_patch::area!(_compile, _READS);
