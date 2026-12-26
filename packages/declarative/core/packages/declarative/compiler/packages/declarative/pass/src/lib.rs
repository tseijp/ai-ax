#![no_std]

extern crate alloc;

mod list;
mod live;
mod parse;
mod plan;
mod port;

use ai_ax_core_share::{Code, Json, Op, assemble, decode, encode, filled};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn compile(items: &Json, sides: &Json) -> Result<Vec<u8>, String> {
        let steps = parse::parse(items)?;
        let codes = assemble(plan::plan(steps, sides)?);
        Ok(encode(&live::trimmed(codes)))
}

pub(crate) fn bound(bytes: &[u8], input: &Json) -> Option<Vec<u8>> {
        let mut codes: Vec<Code> = decode(bytes)?;
        if let Some(it) = codes.first_mut().filter(|it| it.op == Op::Bind) {
                it.args = filled(&it.args, input);
        }
        Some(encode(&codes))
}
