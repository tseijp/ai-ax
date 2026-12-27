#![no_std]

extern crate alloc;

mod items;
mod speech;
mod talk;

pub use items::{fail_of, items_of};
pub use speech::{lines_of, parts_of};
pub use talk::{caption, reply_of, text_of, turns_of, user};
