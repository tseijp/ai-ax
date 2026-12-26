#![no_std]

extern crate alloc;

mod blend;
mod ink;
mod mark;
mod wear;

pub use ai_ax_share_engine_port_code_text_span::spanned;
pub use blend::blended;
pub use ink::misworn;
pub use mark::{Mark, Side, carried, is_block};
