#![no_std]

extern crate alloc;

mod link;
mod port;

pub use link::{compile, link};
