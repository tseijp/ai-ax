#![no_std]

extern crate alloc;

mod code;
mod many;
mod path;
mod row;

pub use ai_ax_share_engine_port::{
        Host, Item, Json, MUTE, Machine, Step, Text, Tree, assemble, compiled, encode, explained, port, read, shown,
};
pub use code::{Code, Op, ops};
pub use many::{MANY, Many};
pub use path::{
        HIDDEN, MAX_HITS, MAX_PATH, MAX_READ, MAX_SCAN, MAX_WRITE, PAST, TRASH, base_of, ext_of, normalize, parent_of,
};
pub use row::Row;

pub const FILES: &str = "files/";

pub const FOLDER: &str = "folder";
