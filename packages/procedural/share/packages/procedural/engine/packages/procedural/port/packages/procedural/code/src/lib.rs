#![no_std]

extern crate alloc;

mod code;
mod lane;
mod refs;
mod rows;

pub use ai_ax_share_engine_port_code_record::{Json, Text, join, print, read, write};
pub use ai_ax_share_engine_port_code_text::{Mark, Side, blended, carried, is_block, misworn, spanned};
pub use code::{BOTH, Code, MUTE, decode, encode, name_of};
pub use lane::{Item, Lane, assemble};
pub use rows::{SLOT, explained, shown};
