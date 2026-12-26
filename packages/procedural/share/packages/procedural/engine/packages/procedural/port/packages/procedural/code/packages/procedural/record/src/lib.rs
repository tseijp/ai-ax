#![no_std]

extern crate alloc;

mod json;
mod print;
mod record;

pub use json::{Json, Text};
pub use print::print;
pub use record::{join, read, write};
