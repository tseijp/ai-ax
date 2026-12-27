#![no_std]

extern crate alloc;

mod add;
mod fill;
mod line;
mod name;
mod paste;
mod span;
mod write;

pub use write::write;
