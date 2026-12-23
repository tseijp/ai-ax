#![no_std]

extern crate alloc;

mod draft;
mod flow;
mod held;
mod item;
mod list;
mod page;
mod path;
mod place;
mod section;
mod shift;
mod wrap;

use ai_ax_share::{Json, Tree};
use alloc::string::String;
use alloc::vec::Vec;

fn _told(draft: &mut draft::Draft, op: &Json) -> Result<Json, String> {
        match op.str("type") {
                "page.add" => page::add(draft, op),
                "page.del" => page::del(draft, op),
                "page.name" => page::name(draft, op),
                "page.copy" => page::copy(draft, op),
                "page.move" => page::shift(draft, op),
                "page.patch" => page::patch(draft, op),
                "section.add" => section::add(draft, op),
                "section.copy" => section::copy(draft, op),
                "section.del" => section::del(draft, op),
                "section.move" => section::shift(draft, op),
                "section.patch" => section::patch(draft, op),
                "item.add" => item::add(draft, op),
                "item.copy" => item::copy(draft, op),
                "item.del" => item::del(draft, op),
                "item.patch" => item::patch(draft, op),
                "item.move" => shift::shift(draft, op),
                "item.wrap" => wrap::wrap(draft, op),
                "item.eject" => shift::eject(draft, op),
                _ => place::place(draft, op),
        }
}

pub fn plan(op: &Json, tree: &Tree) -> Vec<Json> {
        if op.str("type") == "undo" || op.str("type") == "redo" {
                return [[(4 + u8::from(op.str("type") == "redo")).into(), Json::Null].into()].into();
        }
        let mut draft = draft::Draft::new(tree);
        match _told(&mut draft, op) {
                Ok(told) => draft.steps(told),
                Err(text) => [[3u8.into(), text.into()].into()].into(),
        }
}
