use ai_ax_client_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

const _TITLE: usize = 40;

pub(crate) fn user(text: &Json) -> Json {
        Json::map([("role", "user".into()), ("text", text.clone()), ("tools", [].into())])
}

pub(crate) fn text_of(items: &[Json]) -> String {
        let one = |it: &Json| [it.str("text"), if it.part("tools").list().is_empty() { "" } else { "\n" }].concat();
        items.iter().map(one).collect::<Vec<String>>().join("\n")
}

pub(crate) fn turns_of(talk: &[Json]) -> Vec<Json> {
        let mut out: Vec<Json> = Vec::new();
        for it in talk.iter().filter(|it| !it.str("text").is_empty() && !it.part("isError").is_true()) {
                let role = if it.str("role") == "user" { "user" } else { "assistant" };
                match out.last_mut().filter(|last| role == "assistant" && last.str("role") == role) {
                        Some(last) => {
                                last.grow("content", "\n\n");
                                last.grow("content", it.str("text"));
                        }
                        None => out.push(Json::map([("role", role.into()), ("content", it.part("text").clone())])),
                }
        }
        out
}

pub(crate) fn reply_of(items: &[Json]) -> (String, Vec<Json>) {
        let is_said = |it: &&Json| !it.part("isError").is_true() && !it.str("text").is_empty();
        let fine: Vec<&str> = items.iter().filter(is_said).map(|it| it.str("text")).collect();
        let tools = items.iter().flat_map(|it| it.part("tools").list()).map(|it| it.part("name").clone());
        (fine.join("\n\n"), tools.collect())
}

pub(crate) fn caption(text: &str) -> String {
        let words: Vec<&str> = text.split_whitespace().collect();
        let units: Vec<u16> = words.join(" ").encode_utf16().take(_TITLE).collect();
        String::from_utf16_lossy(&units).trim_end_matches('\u{fffd}').into()
}
