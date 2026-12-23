#![no_std]

extern crate alloc;

mod live;
mod parse;
mod plan;

use ai_ax_core_share::{Json, assemble, encode};
use alloc::string::String;
use alloc::vec::Vec;

pub fn compile(items: &Json, sides: &Json) -> Result<Vec<u8>, String> {
        let steps = parse::parse(items)?;
        let codes = assemble(plan::plan(steps, sides)?);
        Ok(encode(&live::trimmed(codes)))
}
