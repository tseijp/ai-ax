#![no_std]

extern crate alloc;

mod diff;
mod note;
mod spot;
mod step;
mod undo;
mod view;

pub use undo::Undos;
pub use view::Views;
