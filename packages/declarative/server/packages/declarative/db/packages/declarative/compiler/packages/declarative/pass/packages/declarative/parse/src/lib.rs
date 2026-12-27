#![no_std]

extern crate alloc;

mod field;
mod form;
mod kind;
mod sample;

use ai_ax_server_db_compiler_pass_parse_look::{look, spots, track};
use ai_ax_server_db_compiler_pass_parse_share::{Json, scope};
use ai_ax_server_db_compiler_pass_parse_turn::turn;
use alloc::string::String;

pub use form::check;
pub use sample::{Sample, samples};

const _LONE: [&str; 5] = ["undo", "redo", "echo", "lapse", "late"];

fn _is_wide(op: &Json) -> bool {
        ["cells", "paint", "row.del"].contains(&op.str("type"))
}

pub fn parse(schema: &Json, ops: &[Json]) -> Result<Json, String> {
        let is_lone = |it: &Json| _LONE.contains(&it.str("type"));
        if ops.len() > 1 && ops.iter().any(is_lone) {
                return Err("undo and redo stand alone".into());
        }
        let mut scope = scope(schema);
        let is_many = |it: &Json| ops.len() > 1 && it.str("type") == "cell" && *it.part("was") != Json::Null;
        let one = |op: &Json| {
                let wide = _is_wide(op).then(|| spots(op, &scope).map(|it| op.clone().with("on", it))).transpose()?;
                let own = wide.or_else(|| is_many(op).then(|| op.clone().with("many", true)));
                let op = own.as_ref().unwrap_or(op);
                let mut made = look(op, &scope).unwrap_or_else(|| turn(op, &mut scope))?;
                made.extend(track(op));
                Ok(Json::List(made))
        };
        ops.iter().map(one).collect::<Result<_, _>>().map(Json::List)
}
