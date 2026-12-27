#![no_std]

extern crate alloc;

mod find;
mod open;
mod raw;
mod save;
mod span;
mod window;

use ai_ax_server_db_compiler_pass_parse_share::{Json, MUTE, Scope, node};
use alloc::string::String;
use alloc::vec::Vec;

pub use span::spots;
pub use window::track;

pub(crate) fn jump(to: &'static str) -> Json {
        node("jump", MUTE, [to.into()])
}

pub(crate) fn label(name: &'static str) -> Json {
        node("label", MUTE, [name.into()])
}

pub fn look(op: &Json, scope: &Scope) -> Option<Result<Vec<Json>, String>> {
        Some(match op.str("type") {
                "window" => window::window(op, scope),
                "read" => span::read(op, scope),
                "seat" => span::seat(op, scope),
                "find" => find::find(op, scope),
                "pages" => Ok([window::pages(scope)].into()),
                "metas" => Ok([window::metas()].into()),
                "leave" => Ok(window::leave(op)),
                "hold" => Ok(window::hold(op)),
                "query" => raw::query(op),
                "apply" => raw::apply(op),
                "sql" => Ok(raw::guarded(op, false)),
                "exec" => Ok(raw::guarded(op, true)),
                "open" => Ok(open::open()),
                "save" => Ok(save::save(op)),
                "verify" => Ok(save::verify()),
                "publish" => Ok(save::publish()),
                _ => return None,
        })
}
