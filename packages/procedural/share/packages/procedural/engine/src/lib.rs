#![no_std]

extern crate alloc;

mod machine;
mod port;

pub use ai_ax_share_engine_code::{
        BOTH, Code, Item, Json, Lane, MUTE, SLOT, Text, assemble, decode, encode, join, masked, name_of, ops, print, read, rows,
        write,
};
pub use machine::{Host, Machine, Step};
pub use port::{Room, compiled};
