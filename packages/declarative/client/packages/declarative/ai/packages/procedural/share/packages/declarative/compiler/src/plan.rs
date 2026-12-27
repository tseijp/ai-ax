use crate::deck::{boot, chats, command, found, habits, kept, kind_of, restored};
use crate::turn::{send, stream};
use crate::view::{Step, cands, picked, step};
use crate::voice::{close, hear, open, voice};
use ai_ax_client_share_patch::{Json, emit};
use alloc::vec::Vec;

const _CHAT: &[&str] = &["chat", "file"];

const _LIST: &[&str] = &["chat.draft", "chat.list", "chat.deck", "chat.pick"];

const _DECK: &[&str] = &["chat.deck", "chat.last"];

const _STREAM: &[&str] =
        &["chat.mark", "chat.seq", "chat.isVoice", "chat.spoken", "chat.id", "chat.model", "chat.store", "chat.asked"];

pub(crate) const READS: [(&str, &[&str]); 23] = [
        ("send", _CHAT),
        ("stream", _STREAM),
        ("command", _CHAT),
        ("chats", &[]),
        ("habits", _DECK),
        ("restored", &["chat.wait"]),
        ("kept", &["chat.store"]),
        ("boot", &[]),
        ("open", &[]),
        ("close", &[]),
        ("toggle", &["chat.isOpen"]),
        ("draft", &["chat.list"]),
        ("pick", _LIST),
        ("model", &[]),
        ("move", &[]),
        ("stop", &[]),
        ("voice", &["chat.isVoice", "chat.isBusy"]),
        ("listen", &["chat.isListening"]),
        ("quiet", &[]),
        ("spoken", &["chat.isVoice", "chat.isBusy"]),
        ("key", _CHAT),
        ("submit", _CHAT),
        ("heard", _CHAT),
];

fn _pick(event: &Json, chat: &Json) -> Step {
        let size = cands(chat).len();
        let by = event.part("by").num().unwrap_or(0.0);
        step([("pick", ((picked(chat, size) + by) % size.max(1) as f64).into())], [])
}

fn _draft(event: &Json, chat: &Json) -> Step {
        let list = if event.part("isClosed").is_true() { Json::Null } else { chat.part("list").clone() };
        step([("draft", event.part("text").clone()), ("pick", 0.0.into()), ("list", list)], [])
}

fn _move(event: &Json) -> Step {
        let at = |key: &str, at: usize| event.part(key).list().get(at).and_then(Json::num).unwrap_or(0.0);
        let one = |axis: usize| {
                let low = -at("base", axis);
                at("offset", axis).min(at("view", axis) - at("base", axis + 2) + low).max(low).into()
        };
        step([("place", [one(0), one(1)].into())], [])
}

fn _command(event: &Json, chat: &Json, path: &Json) -> Step {
        let found = found(chat, event.part("name")).unwrap_or(&Json::Null);
        if chat.part("isBusy").is_true() && kind_of(found) != "call" {
                return step([], []);
        }
        let prompt = found.part("prompt");
        let run = command(event, chat);
        if prompt.is_true() { run.and(send(prompt, chat, path)) } else { run }
}

fn _step(event: &Json, chat: &Json, path: &Json) -> Step {
        let is = |key: &str| chat.part(key).is_true();
        match event.str("type") {
                "send" => send(event.part("text"), chat, path),
                "stream" => stream(event, chat),
                "command" => _command(event, chat, path),
                "chats" => chats(event),
                "habits" => habits(event, chat),
                "restored" => restored(event, chat),
                "kept" => kept(chat),
                "boot" => boot(event),
                "close" => close(),
                "toggle" if is("isOpen") => close(),
                "open" | "toggle" => open(),
                "draft" => _draft(event, chat),
                "pick" => _pick(event, chat),
                "model" => step([("model", event.part("model").clone())], []),
                "move" => _move(event),
                "stop" => step([], [emit("stop", Json::Null)]),
                "voice" => voice(chat),
                "listen" => hear(!is("isListening")),
                "quiet" => step([("isListening", false.into())], []),
                "spoken" if is("isVoice") && !is("isBusy") => hear(true),
                _ => step([], []),
        }
}

pub(crate) fn plan(event: &Json, chat: &Json, path: &Json) -> Vec<Json> {
        _step(event, chat, path).rows()
}
