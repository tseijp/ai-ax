#![no_std]

extern crate alloc;

mod file;
mod mark;
mod nav;
mod parse;
mod plan;
mod set;
mod view;

use ai_ax_client_share_patch::Json;
use alloc::vec::Vec;

fn _seen(name: &str, _: &Json, _: &Json) -> Option<Json> {
        (name == "pages").then(view::pages)
}

fn _compile(event: &Json, facts: &Json) -> Json {
        parse::parse(event).map_or_else(Vec::new, |event| plan::plan(&event, &view::View::of(facts))).into()
}

ai_ax_client_share_patch::area!(_compile, plan::READS, fresh view::fresh, seen _seen);
