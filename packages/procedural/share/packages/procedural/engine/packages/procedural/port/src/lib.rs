#![no_std]

extern crate alloc;

mod flow;
mod machine;
mod port;
mod span;

pub use ai_ax_share_engine_port_code::{
        BOTH, Code, Item, Json, Lane, MUTE, SLOT, Text, assemble, decode, encode, explained, is_block, join, name_of,
        ops, print, read, shown, spanned, write,
};
pub use flow::{Place, TRACKS, clamp, compress, flow, round};
pub use machine::{Host, Machine, Step};
pub use port::{Room, compiled};
pub use span::{carried, merged, misworn};

pub type Tree = alloc::collections::BTreeMap<alloc::string::String, alloc::rc::Rc<Json>>;
