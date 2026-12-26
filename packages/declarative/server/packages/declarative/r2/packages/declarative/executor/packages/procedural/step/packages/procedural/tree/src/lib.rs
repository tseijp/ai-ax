#![no_std]

extern crate alloc;

mod entry;
mod kind;
mod name;
mod shelf;
mod shift;
mod stack;

pub use kind::is_text;
pub use shelf::Shelf;
