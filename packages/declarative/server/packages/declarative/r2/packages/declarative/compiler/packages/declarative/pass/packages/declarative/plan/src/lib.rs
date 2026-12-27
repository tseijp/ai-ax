#![no_std]

extern crate alloc;

mod file;
mod item;
mod past;
mod scan;
mod shift;
mod text;

use ai_ax_server_r2_share::{Json, assemble, encode};
use alloc::vec::Vec;
use item::Items;

fn _items(given: &Json) -> Items {
        match given.str("type") {
                "sync" => file::sync(),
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
                "turn" => past::turned(given),
                "read" => text::read(given),
                "write" => text::write(given),
                "edit" => text::edit(given),
                "glob" => scan::glob(given),
                _ => scan::grep(given),
        }
}

pub fn plan(given: &Json) -> Vec<u8> {
        let many = |ops: &[Json]| item::many(ops.iter().map(_items));
        encode(&assemble(if given.str("type") == "many" { many(given.part("ops").list()) } else { _items(given) }))
}
