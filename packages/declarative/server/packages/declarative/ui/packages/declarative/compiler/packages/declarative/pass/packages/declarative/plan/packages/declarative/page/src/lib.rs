#![no_std]

extern crate alloc;

mod page;
mod section;

use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json};
use alloc::string::String;

pub fn paged(draft: &mut Draft, op: &Json) -> Option<Result<Json, String>> {
        Some(match op.str("type") {
                "page.add" => page::add(draft, op),
                "page.del" => page::del(draft, op),
                "page.name" => page::name(draft, op),
                "page.copy" => page::copy(draft, op),
                "page.move" => page::shift(draft, op),
                "page.patch" => page::patch(draft, op),
                "section.add" => section::add(draft, op),
                "section.copy" => section::copy(draft, op),
                "section.del" => section::del(draft, op),
                "section.move" => section::shift(draft, op),
                "section.patch" => section::patch(draft, op),
                _ => return None,
        })
}
