#![no_std]

extern crate alloc;

mod store;
mod wear;

pub use store::{Fault, Store, store};
