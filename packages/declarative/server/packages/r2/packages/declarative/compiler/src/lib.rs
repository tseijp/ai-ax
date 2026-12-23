#![no_std]

extern crate alloc;

use ai_ax_server_r2_compiler_parse::parse;
use ai_ax_server_r2_compiler_plan::plan;
use ai_ax_server_r2_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

pub use ai_ax_server_r2_compiler_parse::{Sample, samples, types};

pub fn compile(op: &Json) -> Result<Vec<u8>, String> {
        parse(op).map(|it| plan(&it))
}
