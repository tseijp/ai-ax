#![no_std]

extern crate alloc;

mod flow;
mod held;
mod item;
mod place;
mod shift;
mod wrap;

use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json};
use alloc::string::String;

pub fn laid(draft: &mut Draft, op: &Json) -> Option<Result<Json, String>> {
        Some(match op.str("type") {
                "item.add" => item::add(draft, op),
                "item.copy" => item::copy(draft, op),
                "item.del" => item::del(draft, op),
                "item.patch" => item::patch(draft, op),
                "item.move" => shift::shift(draft, op),
                "item.wrap" => wrap::wrap(draft, op),
                "item.eject" => shift::eject(draft, op),
                "item.place" => place::place(draft, op),
                "item.tidy" => {
                        flow::tidied(draft, op.str("page"), op.str("id"));
                        Ok(Json::Null)
                }
                _ => return None,
        })
}
