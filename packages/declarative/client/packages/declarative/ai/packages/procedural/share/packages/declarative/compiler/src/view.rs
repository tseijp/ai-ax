use ai_ax_client_share_patch::{Json, is_text, put, said};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) const AREA: &str = "chat";

const _MODEL: &str = "claude-fable-5-2";

pub(crate) struct Step {
        pub(crate) next: Json,
        pub(crate) rows: Vec<Json>,
}

pub(crate) fn step<const N: usize>(next: [(&'static str, Json); N], rows: impl IntoIterator<Item = Json>) -> Step {
        Step { next: Json::map(next), rows: rows.into_iter().collect() }
}

impl Step {
        pub(crate) fn and(self, other: Step) -> Step {
                let Json::Map(more) = other.next else { return self };
                let next = more.into_iter().fold(self.next, |next, it| next.with(it.0, it.1));
                Step { next, rows: [self.rows, other.rows].concat() }
        }
        pub(crate) fn rows(self) -> Vec<Json> {
                let is_same = matches!(&self.next, Json::Map(items) if items.is_empty());
                let head = if is_same { None } else { Some(put(AREA, self.next)) };
                head.into_iter().chain(self.rows).collect()
        }
}

pub(crate) fn fresh() -> Json {
        let lists = ["talk", "deck", "chats", "habits"].map(|it| (it, [].into()));
        let words = ["draft", "id", "last", "asked", "wait"].map(|it| (it, "".into()));
        let sizes = ["pick", "seq", "mark", "spoken"].map(|it| (it, 0.0.into()));
        let flags = ["isOpen", "isBusy", "isVoice", "isListening"].map(|it| (it, false.into()));
        let rest = [
                ("model", _MODEL.into()),
                ("list", Json::Null),
                ("place", [0.0.into(), 0.0.into()].into()),
                ("store", Json::map([])),
        ];
        let all = lists.into_iter().chain(words).chain(sizes).chain(flags).chain(rest);
        Json::Map(all.map(|it| (it.0.into(), it.1)).collect())
}

fn _low(value: &Json) -> String {
        said(value).to_lowercase()
}

pub(crate) fn listed(chat: &Json) -> &[Json] {
        let list = chat.part("list");
        if *list == Json::Null { chat.part("deck").list() } else { list.list() }
}

pub(crate) fn cands(chat: &Json) -> Vec<usize> {
        let draft = chat.str("draft");
        let is_list = *chat.part("list") != Json::Null;
        let Some(text) = (if is_list { Some(draft) } else { draft.strip_prefix('/') }) else { return Vec::new() };
        let text = text.trim().to_lowercase();
        let is_named = |it: &Json| !is_list && _low(it.part("name")).starts_with(&text);
        let is_near = |it: &Json| !is_named(it) && _low(it.part("label")).contains(&text);
        let all = || listed(chat).iter().enumerate();
        let near = all().filter(|it| is_near(it.1));
        all().filter(|it| is_named(it.1)).chain(near).map(|it| it.0).collect()
}

pub(crate) fn picked(chat: &Json, size: usize) -> f64 {
        if size == 0 { 0.0 } else { chat.part("pick").num().unwrap_or(0.0) % size as f64 }
}

fn _hints(chat: &Json) -> Vec<usize> {
        let size = chat.part("talk").list().len() as f64;
        let is_near = |it: &Json| it.part("hint").num().is_some_and(|hint| hint <= size);
        let is_busy = chat.part("isBusy").is_true();
        chat.part("deck").list().iter().enumerate().filter(|it| !is_busy && is_near(it.1)).map(|it| it.0).collect()
}

fn _starters(chat: &Json, skip: &Json, max: usize) -> Vec<usize> {
        let is_known = !chat.part("chats").list().is_empty();
        let is_last = |it: &Json| is_known && it.str("kind") == "resume";
        let is_so =
                |it: &Json| !is_last(it) && it.part("isStarter").is_true() && !skip.list().contains(it.part("name"));
        let all = || chat.part("deck").list().iter().enumerate();
        let rest = all().filter(|it| is_so(it.1));
        all().filter(|it| is_last(it.1)).chain(rest).map(|it| it.0).take(max).collect()
}

fn _state(chat: &Json) -> &'static str {
        let is = |key: &str| chat.part(key).is_true();
        match (is("isListening"), is("isBusy"), is_text(&chat.str("draft").trim().to_lowercase().into())) {
                (true, ..) => "listen",
                (_, true, _) => "busy",
                (.., true) => "send",
                _ => "mic",
        }
}

pub(crate) fn view(name: &str, chat: &Json, args: &Json) -> Option<Json> {
        let found = match name {
                "cands" => cands(chat),
                "hints" => _hints(chat),
                "starters" => _starters(chat, args.part("0"), args.part("1").num()? as usize),
                "pick" => return Some(picked(chat, cands(chat).len()).into()),
                "state" => return Some(_state(chat).into()),
                _ => return None,
        };
        Some(found.into_iter().map(|at| Json::from(at as f64)).collect::<Vec<Json>>().into())
}
