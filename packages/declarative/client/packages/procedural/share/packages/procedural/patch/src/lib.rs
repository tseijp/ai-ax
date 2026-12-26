#![no_std]

extern crate alloc;

mod area;
mod row;

pub use ai_ax_share_engine_port::{Json, Text, is_block, merged, port, print, read, spanned};
pub use row::{call, cut, emit, is_text, kept, put, said, state, table, toggled};
