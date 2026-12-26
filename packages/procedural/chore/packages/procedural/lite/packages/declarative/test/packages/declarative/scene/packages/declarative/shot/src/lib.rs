#![no_std]

extern crate alloc;

mod ask;
mod fact;
mod kept;
mod rank;
mod shot;
mod told;
mod whole;

pub use ask::{near, sorted};
pub use fact::{Facts, copied, dates, inked, inks, lasting, merged, moved, renamed, undated};
pub use kept::is_kept;
pub use rank::ranked;
pub use shot::{Page, Shot, asks, heads, quoted, read, shot};
pub use whole::is_aimed;
