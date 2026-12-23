#![no_std]

extern crate alloc;

mod deck;
mod habit;
mod items;
mod parse;
mod plan;
mod speech;
mod talk;
mod turn;
mod view;

use ai_ax_client_share::Json;

fn _compile(event: &Json, facts: &Json) -> Json {
        let chat = facts.part(view::AREA);
        parse::parse(event.clone(), chat).map_or([].into(), |event| plan::plan(&event, chat, facts.part("file")).into())
}

ai_ax_client_share::area!(_compile, plan::READS, fresh view::fresh, seen view::view);
