use crate::habit::{list_of, noted, ordered, part_of};
use crate::view::{AREA, Step, cands, listed, step};
use ai_ax_client_ai_share_compiler_text::user;
use ai_ax_client_share_patch::{Json, call, cut, emit};
use alloc::vec::Vec;

fn _named(store: &Json, key: &str, input: Json, kind: &'static str) -> Option<Json> {
        call(store.part(key), input, if kind.is_empty() { Json::Null } else { [AREA.into(), kind.into()].into() })
}

fn _new() -> Step {
        let next = [("seq", 0.0.into()), ("mark", 0.0.into())];
        step(next, [cut(AREA, "talk", 0.0, [].into()), emit("hush", Json::Null), emit("fresh", Json::Null)])
}

fn _run(found: &Json, chat: &Json, now: &Json) -> Step {
        let is_busy = chat.part("isBusy").is_true();
        match found.part("kind").text().unwrap_or(if found.part("call").is_true() { "call" } else { "" }) {
                "new" if !is_busy => _new(),
                "resume" if !is_busy => step([("list", list_of(chat.part("chats").list(), now))], []),
                "chat" => {
                        let name = found.part("name");
                        let load = _named(chat.part("store"), "load", Json::map([("chat", name.clone())]), "restored");
                        step([("id", name.clone())], load)
                }
                "call" => step([], call(found.part("call"), Json::map([]), Json::Null)),
                _ => step([], []),
        }
}

pub(crate) fn found<'a>(chat: &'a Json, name: &Json) -> Option<&'a Json> {
        let near = cands(chat).into_iter().map(|at| &listed(chat)[at]);
        near.chain(chat.part("deck").list()).find(|it| it.part("name") == name)
}

pub(crate) fn command(event: &Json, chat: &Json) -> Step {
        let (name, part, last) = (event.part("name"), part_of(event), chat.part("last"));
        let Some(found) = found(chat, name) else { return step([], []) };
        let closed = step([("draft", "".into()), ("list", Json::Null), ("pick", 0.0.into())], []);
        let run = _run(found, chat, event.part("now"));
        if found.str("kind") == "chat" {
                return closed.and(run);
        }
        let habits = noted(chat.part("habits").list(), name, &part, last);
        let deck = ordered(chat.part("deck").list(), habits.list(), &part, name);
        let input = Json::map([("name", name.clone()), ("part", part), ("after", last.clone())]);
        let habit = _named(chat.part("store"), "habit", input, "");
        let learned = step([("last", name.clone()), ("habits", habits), ("deck", deck)], []);
        closed.and(learned).and(run).and(step([], habit))
}

pub(crate) fn boot(event: &Json) -> Step {
        let given = |key: &str, rest: Json| event.get(key).cloned().unwrap_or(rest);
        let (deck, store) = (given("deck", [].into()), given("store", Json::map([])));
        let kinds = [("habits", "habits"), ("list", "chats")];
        let calls = kinds.map(|(key, kind)| _named(&store, key, Json::map([]), kind)).into_iter().flatten();
        let rows: Vec<Json> = [emit("fresh", Json::Null)].into_iter().chain(calls).collect();
        step([("deck", deck), ("store", store)], rows)
}

pub(crate) fn habits(event: &Json, chat: &Json) -> Step {
        let list = event.part("result").list();
        let deck = ordered(chat.part("deck").list(), list, &part_of(event), chat.part("last"));
        step([("habits", list.to_vec().into()), ("deck", deck)], [])
}

fn _woven(row: &Json) -> [Json; 2] {
        let tool = |it: &Json| Json::map([("server", "".into()), ("name", it.clone())]);
        let tools: Vec<Json> = row.part("tools").list().iter().map(tool).collect();
        [
                user(row.part("prompt")),
                Json::map([("role", "agent".into()), ("text", row.part("reply").clone()), ("tools", tools.into())]),
        ]
}

pub(crate) fn restored(event: &Json) -> Step {
        let Json::List(rows) = event.part("result") else { return step([], []) };
        let seq: usize = rows.iter().map(|it| 1 + it.part("tools").list().len()).sum();
        let talk: Vec<Json> = rows.iter().flat_map(_woven).collect();
        step([("talk", talk.into()), ("seq", (seq as f64).into()), ("mark", 0.0.into())], [])
}

pub(crate) fn kept(chat: &Json) -> Step {
        step([], _named(chat.part("store"), "list", Json::map([]), "chats"))
}
