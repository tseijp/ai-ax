use crate::view::{cands, listed, picked};
use ai_ax_client_ai_share_compiler_text::{fail_of, items_of};
use ai_ax_client_share_patch::Json;
use alloc::format;

fn _event<const N: usize>(kind: &'static str, items: [(&'static str, Json); N]) -> Option<Json> {
        Some(Json::map(items).with("type", kind))
}

fn _named(chat: &Json, text: &str) -> Option<Json> {
        let name = text.get(1..)?.trim().to_lowercase();
        let deck = chat.part("deck").list();
        let same = deck.iter().find(|it| it.str("name").to_lowercase() == name);
        let near = || {
                cands(&Json::map([("draft", Json::word(text)), ("deck", chat.part("deck").clone())]))
                        .first()
                        .map(|at| &deck[*at])
        };
        same.or_else(near).map(|it| it.part("name").clone())
}

fn _key(event: &Json, chat: &Json) -> Option<Json> {
        let found = cands(chat);
        let size = found.len();
        let [is_composing, is_shift] = ["composing", "shift"].map(|it| event.part(it).is_true());
        if is_composing {
                return None;
        }
        match (event.str("key"), size) {
                ("ArrowDown", 1..) => _event("pick", [("by", 1.0.into())]),
                ("ArrowUp", 1..) => _event("pick", [("by", (size as f64 - 1.0).into())]),
                ("Escape", 1..) => _event("draft", [("text", "".into()), ("isClosed", true.into())]),
                ("Enter", 1..) => {
                        let at = found.get(picked(chat, size) as usize)?;
                        _event("command", [("name", listed(chat)[*at].part("name").clone())])
                }
                ("Enter", _) if !is_shift => _event("submit", [("text", chat.part("draft").clone())]),
                _ => None,
        }
}

fn _submit(event: &Json, chat: &Json) -> Option<Json> {
        let text = event.part("text").text().unwrap_or(chat.str("draft")).trim();
        if text.is_empty() || chat.part("isBusy").is_true() {
                return None;
        }
        match _named(chat, text).filter(|_| text.starts_with('/')) {
                Some(name) => _event("command", [("name", name)]),
                None => _event("send", [("text", Json::word(text))]),
        }
}

fn _heard(event: &Json, chat: &Json) -> Option<Json> {
        if chat.part("isVoice").is_true() {
                return _event("submit", [("text", event.part("text").clone())]);
        }
        _event("draft", [("text", format!("{}{}", chat.str("draft"), event.str("text")).into())])
}

fn _stream(event: &Json) -> Option<Json> {
        let raw = event.str("raw");
        let items = if event.part("isError").is_true() { fail_of(raw) } else { items_of(raw) };
        _event("stream", [("items", items.into()), ("isDone", event.part("isDone").is_true().into())])
}

pub(crate) fn parse(event: Json, chat: &Json) -> Option<Json> {
        let made = match event.str("type") {
                "key" => _key(&event, chat)?,
                "submit" => _submit(&event, chat)?,
                "heard" => _heard(&event, chat)?,
                "stream" => return _stream(&event),
                _ => return Some(event),
        };
        let clocked = ["now", "hour"].into_iter().fold(made, |made, it| made.with(it, event.part(it).clone()));
        parse(clocked, chat)
}
