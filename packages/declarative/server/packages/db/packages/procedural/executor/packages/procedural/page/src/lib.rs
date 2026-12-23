#![no_std]

extern crate alloc;

mod gz;
mod head;
mod lz;
mod object;
mod sheet;
mod state;
mod store;

pub use state::Pages;
