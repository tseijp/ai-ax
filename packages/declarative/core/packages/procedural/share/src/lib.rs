#![no_std]

extern crate alloc;

mod code;

pub use ai_ax_share_engine_port::{
        BOTH, Host, Json, MUTE, Machine, Step, Text, assemble, compiled, decode, encode, name_of, port, print, read,
};
pub use code::{Code, Item, Lane, Op, filled, ops};

pub const BIND: u8 = 126;

pub const GOT: u8 = 125;

pub const SIDES: [&str; 3] = ["both", "server", "client"];
