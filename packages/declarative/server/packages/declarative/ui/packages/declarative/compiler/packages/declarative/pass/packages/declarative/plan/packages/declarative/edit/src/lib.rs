#![no_std]

extern crate alloc;

use ai_ax_server_ui_compiler_pass_plan_edit_item::laid;
use ai_ax_server_ui_compiler_pass_plan_edit_page::paged;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json};
use alloc::string::String;

pub fn edit(draft: &mut Draft, op: &Json) -> Option<Result<Json, String>> {
        paged(draft, op).or_else(|| laid(draft, op))
}
