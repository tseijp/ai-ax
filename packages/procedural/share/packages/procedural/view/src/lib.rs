#![no_std]

extern crate alloc;

mod flow;

pub use flow::{TRACKS, clamp, compress, round};
