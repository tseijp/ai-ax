#![no_std]

extern crate alloc;

mod file;
mod item;
mod shift;
mod text;

use ai_ax_server_r2_share::{Json, assemble, encode};
use alloc::vec::Vec;

pub fn plan(given: &Json) -> Vec<u8> {
        let items = match given.str("type") {
                "sync" => file::sync(given),
                "mirror" => file::mirror(given),
                "create" => file::create(given),
                "empty" => file::empty(),
                "pin" => file::pin(given),
                "undo" => file::replay("undo", "redo"),
                "redo" => file::replay("redo", "undo"),
                "move" => shift::moved(given),
                "rename" => shift::renamed(given),
                "remove" => shift::removed(given),
                "restore" => shift::restored(given),
                "relocate" => shift::relocated(given),
                "read" => text::read(given),
                "write" => text::write(given),
                "edit" => text::edit(given),
                "glob" => text::glob(given),
                _ => text::grep(given),
        };
        encode(&assemble(items))
}
