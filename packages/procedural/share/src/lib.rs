#![no_std]

extern crate alloc;

mod code;
mod flow;
mod json;
mod lane;
mod lock;
mod machine;
mod print;
mod record;
mod refs;

pub use code::{BOTH, Code, MUTE, decode, encode, name_of};
pub use flow::{TRACKS, clamp, compress, round};
pub use json::{Json, Text};
pub use lane::{Item, Lane, assemble};
pub use machine::{Host, Machine, Step};
pub use print::print;
pub use record::{join, read, write};
pub use refs::{SLOT, is_so, masked, resolve, rows};

pub type Tree = alloc::collections::BTreeMap<alloc::string::String, alloc::rc::Rc<Json>>;
