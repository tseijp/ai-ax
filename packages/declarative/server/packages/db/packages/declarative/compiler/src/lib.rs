#![no_std]

extern crate alloc;

use ai_ax_server_db_compiler_emit::emit;
use ai_ax_server_db_compiler_parse::parse;
use ai_ax_server_db_compiler_plan::plan;
use alloc::string::String;
use alloc::vec::Vec;

pub use ai_ax_server_db_compiler_parse::{Sample, check, samples};

pub fn compile(request: &[u8]) -> Result<Vec<u8>, String> {
        parse(request).and_then(plan).map(emit)
}
