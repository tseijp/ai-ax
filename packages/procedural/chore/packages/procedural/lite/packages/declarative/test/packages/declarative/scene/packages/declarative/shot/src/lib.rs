#![no_std]

extern crate alloc;

mod ask;
mod fact;
mod kept;
mod rank;
mod shot;
mod told;
mod whole;

pub use ask::{is_said, named, near, sorted};
pub use fact::{Facts, copied, dates, inked, inks, lasting, merged, moved, renamed, stamped, undated};
pub use kept::is_kept;
pub use rank::ranked;
pub use shot::{Page, Shot, asks, heads, lined, quoted, read, shot};
pub use whole::is_aimed;
