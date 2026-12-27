#![no_std]

extern crate alloc;

mod glob;
mod show;

pub use glob::fitting;
pub use show::{show, splice};
