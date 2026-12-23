#![no_std]

extern crate alloc;

mod parse;
mod path;
mod plan;

use ai_ax_hono_share::{Json, assemble, encode};
use alloc::vec::Vec;

pub use parse::KINDS;

pub fn compile(facts: &Json) -> Vec<u8> {
        encode(&assemble(plan::plan(&parse::parse(facts))))
}
