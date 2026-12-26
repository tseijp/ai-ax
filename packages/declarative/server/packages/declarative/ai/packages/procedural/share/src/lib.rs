#![no_std]

extern crate alloc;

mod code;

pub use ai_ax_share_engine_port::{
        Host, Item, Json, MUTE, Machine, Step, assemble, compiled, decode, encode, explained, port, print, read, shown,
};
pub use code::{Code, Op, ops};

pub const MODEL: &str = "claude-opus-5-5";

pub const MAX_TOKENS: u32 = 64000;

pub const MAX_TURNS: u32 = 8;

pub const TIMEOUT: u32 = 10000;

pub const PRAGMA: &str = "// ai-ax:";
