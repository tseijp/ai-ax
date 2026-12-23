#![no_std]

extern crate alloc;

mod add;
mod csv;
mod laid;
mod mark;
mod name;
mod parse;
mod reads;
mod roll;
mod row;
mod sent;
mod shift;
mod snap;
mod view;
mod want;
mod write;

use ai_ax_client_share::Json;

fn _compile(event: &Json, facts: &Json) -> Json {
        let snap = snap::Snap::of(facts);
        let Some(event) = parse::parse(event.clone(), &snap) else { return [].into() };
        view::view(&event, &snap).or_else(|| write::write(&event, &snap)).unwrap_or_default().into()
}

fn _seen(name: &str, facts: &Json, args: &Json) -> Option<Json> {
        match name {
                "laid" => Some(laid::laid(facts)),
                "marked" => Some(mark::marked(args)),
                "shifted" => Some(shift::shifted(args.part("marks").list(), args.str("text"), args.str("next")).into()),
                _ => None,
        }
}

ai_ax_client_share::area!(_compile, reads::READS, seen _seen);
