#![no_std]

extern crate alloc;

mod deck;
mod habit;
mod parse;
mod plan;
mod turn;
mod view;
mod voice;

use ai_ax_client_share_patch::Json;

fn _compile(event: &Json, facts: &Json) -> Json {
        let chat = facts.part(view::AREA);
        parse::parse(event.clone(), chat).map_or([].into(), |event| plan::plan(&event, chat, facts.part("file")).into())
}

ai_ax_client_share_patch::area!(_compile, plan::READS, fresh view::fresh, seen view::view);
