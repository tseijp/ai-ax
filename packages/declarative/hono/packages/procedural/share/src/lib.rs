#![no_std]

extern crate alloc;

mod code;

pub use ai_ax_share::{Host, Json, MUTE, Machine, Step, assemble, decode, encode, name_of, port, read, rows};
pub use code::{Code, Item, Op, ops};

pub const AUTH_PATH: &str = "/api/auth/";

pub const PARTY_PATH: &str = "/parties/";
