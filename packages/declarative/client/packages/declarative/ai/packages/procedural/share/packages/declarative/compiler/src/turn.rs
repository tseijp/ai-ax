use crate::view::{AREA, Step, step};
use ai_ax_client_ai_share_compiler_text::{caption, lines_of, parts_of, reply_of, text_of, turns_of, user};
use ai_ax_client_share_patch::{Json, call, cut, emit};
use alloc::vec::Vec;

pub(crate) fn send(text: &Json, chat: &Json, path: &Json) -> Step {
        let talk = chat.part("talk").list();
        let size = talk.len() as f64;
        if chat.part("isBusy").is_true() {
                return step([], []);
        }
        let path = if path.is_true() { path.clone() } else { "".into() };
        let model = ("model", chat.part("model").clone());
        let post = Json::map([("prompt", text.clone()), ("messages", turns_of(talk).into()), model, ("path", path)]);
        let next = [
                ("asked", text.clone()),
                ("isBusy", true.into()),
                ("isOpen", true.into()),
                ("isListening", false.into()),
                ("mark", (size + 1.0).into()),
                ("wait", "".into()),
                ("list", Json::Null),
                ("pick", 0.0.into()),
                ("spoken", 0.0.into()),
        ];
        let rows = [emit("hush", Json::Null), emit("listen", false.into()), emit("post", post)];
        let sent = step(next, [cut(AREA, "talk", size, [user(text)].into())].into_iter().chain(rows));
        let is_typed = chat.str("draft").trim() == text.text().unwrap_or("").trim();
        if is_typed { sent.and(step([("draft", "".into())], [])) } else { sent }
}

fn _keep(chat: &Json, items: &[Json]) -> (f64, Option<Json>) {
        let (reply, tools) = reply_of(items);
        let seq = chat.part("seq").num().unwrap_or(0.0);
        let is_marked = chat.part("mark").is_true();
        let prompt = if is_marked { chat.str("asked") } else { "" };
        if reply.is_empty() {
                return (seq, None);
        }
        let next = seq + 1.0 + tools.len() as f64;
        let input = Json::map([
                ("chat", chat.part("id").clone()),
                ("title", caption(prompt).into()),
                ("seq", (seq + 1.0).into()),
                ("prompt", Json::word(prompt)),
                ("reply", reply.into()),
                ("model", chat.part("model").clone()),
                ("tools", tools.into()),
        ]);
        (next, call(chat.part("store").part("keep"), input, [AREA.into(), "kept".into()].into()))
}

pub(crate) fn stream(event: &Json, chat: &Json) -> Step {
        let items = event.part("items").list();
        let [is_done, is_voice] = [event.part("isDone"), chat.part("isVoice")].map(Json::is_true);
        let lines = if is_voice { lines_of(&text_of(items), is_done) } else { Vec::new() };
        let spoken = chat.part("spoken").num().unwrap_or(0.0) as usize;
        let (seq, keep) = if is_done { _keep(chat, items) } else { (chat.part("seq").num().unwrap_or(0.0), None) };
        let is_said = lines.len() > spoken;
        let speak = is_said.then(|| [emit("listen", false.into()), emit("speak", parts_of(&lines[spoken..]).into())]);
        let rest = (is_done && is_voice).then(|| emit("rest", Json::Null));
        let mark = chat.part("mark").num().unwrap_or(0.0);
        let next = [("isBusy", (!is_done).into()), ("spoken", (lines.len() as f64).into()), ("seq", seq.into())];
        let cut = cut(AREA, "talk", mark, event.part("items").clone());
        let made = step(next, [cut].into_iter().chain(speak.into_iter().flatten()).chain(keep).chain(rest));
        if is_said { made.and(step([("isListening", false.into())], [])) } else { made }
}
