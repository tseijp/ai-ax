#![no_std]

extern crate alloc;

mod form;
mod plan;

use ai_ax_server_ai_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

pub use form::{Sample, samples, types};

pub fn compile(op: &Json) -> Result<Vec<u8>, String> {
        form::parse(op).map(|it| plan::plan(&it))
}
