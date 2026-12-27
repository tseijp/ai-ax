#![no_std]

extern crate alloc;

mod place;
mod row;
mod sent;
mod snap;

pub use ai_ax_client_db_share_compiler_share_text::{
        TOGGLES, from_cell, lines, made, marked, pasted, shifted, to_grid, to_looks, to_rows, to_sheet,
};
pub use ai_ax_client_share_patch::{Json, area, kept, merged, print, said};
pub use place::{FAR, MADE, NEW, WAIT, view_of};
pub use row::{asked, fresh, one, rested, send, shut, state, told};
pub use snap::{NONE, Snap, Target, WIDE, spot};
