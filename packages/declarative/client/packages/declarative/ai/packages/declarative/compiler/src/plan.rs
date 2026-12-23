use crate::deck::{boot, command, found, habits, kept, restored};
use crate::turn::{send, stream};
use crate::view::{Step, cands, picked, step};
use ai_ax_client_share::{Json, emit};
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
        ("restored", &[]),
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
        ("voice", &["chat.isVoice"]),
        ("listen", &["chat.isListening"]),
        ("quiet", &[]),
        ("spoken", &["chat.isVoice", "chat.isBusy"]),
        ("key", _CHAT),
        ("submit", _CHAT),
        ("heard", _CHAT),
];

fn _open() -> Step {
        step([("isOpen", true.into())], [])
}

fn _hushed() -> [Json; 2] {
        [emit("hush", Json::Null), emit("listen", false.into())]
}

fn _close() -> Step {
        let next = [
                ("isOpen", false.into()),
                ("isListening", false.into()),
                ("place", [0.0.into(), 0.0.into()].into()),
                ("list", Json::Null),
                ("pick", 0.0.into()),
        ];
        step(next, _hushed())
}

fn _hear(is_on: bool) -> Step {
        step([("isListening", is_on.into())], [emit("listen", is_on.into())])
}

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

fn _voice(chat: &Json) -> Step {
        if chat.part("isVoice").is_true() {
                return step([("isVoice", false.into()), ("isListening", false.into())], _hushed());
        }
        step([("isVoice", true.into())], []).and(_hear(true))
}

fn _command(event: &Json, chat: &Json, path: &Json) -> Step {
        let prompt = found(chat, event.part("name")).map_or(&Json::Null, |it| it.part("prompt"));
        let run = command(event, chat);
        if prompt.is_true() { run.and(send(prompt, chat, path)) } else { run }
}

fn _step(event: &Json, chat: &Json, path: &Json) -> Step {
        let is = |key: &str| chat.part(key).is_true();
        match event.str("type") {
                "send" => send(event.part("text"), chat, path),
                "stream" => stream(event, chat),
                "command" => _command(event, chat, path),
                "chats" => step([("chats", event.part("result").list().to_vec().into())], []),
                "habits" => habits(event, chat),
                "restored" => restored(event),
                "kept" => kept(chat),
                "boot" => boot(event),
                "open" => _open(),
                "close" => _close(),
                "toggle" => if is("isOpen") { _close() } else { _open() },
                "draft" => _draft(event, chat),
                "pick" => _pick(event, chat),
                "model" => step([("model", event.part("model").clone())], []),
                "move" => _move(event),
                "stop" => step([], [emit("stop", Json::Null)]),
                "voice" => _voice(chat),
                "listen" => _hear(!is("isListening")),
                "quiet" => step([("isListening", false.into())], []),
                "spoken" if is("isVoice") && !is("isBusy") => _hear(true),
                _ => step([], []),
        }
}

pub(crate) fn plan(event: &Json, chat: &Json, path: &Json) -> Vec<Json> {
        _step(event, chat, path).rows()
}
