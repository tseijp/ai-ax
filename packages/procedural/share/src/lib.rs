#![no_std]

extern crate alloc;

pub use ai_ax_share_engine::{
        BOTH, Code, Host, Item, Json, Lane, MUTE, Machine, Room, SLOT, Step, Text, assemble, compiled, decode, encode, join,
        masked, name_of, ops, port, print, read, rows, write,
};
pub use ai_ax_share_view::{TRACKS, clamp, compress, round};

pub type Tree = alloc::collections::BTreeMap<alloc::string::String, alloc::rc::Rc<Json>>;
