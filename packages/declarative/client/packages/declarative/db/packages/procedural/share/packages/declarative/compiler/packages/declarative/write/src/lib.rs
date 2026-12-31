#![no_std]

extern crate alloc;

mod add;
mod fill;
mod line;
mod name;
mod paste;
mod span;
mod write;

pub use line::next_col;
pub use write::write;
