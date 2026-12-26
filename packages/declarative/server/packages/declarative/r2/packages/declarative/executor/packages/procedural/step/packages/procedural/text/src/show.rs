use ai_ax_server_r2_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _NEAR: usize = 3;

fn _cut(text: &str, max: usize) -> &str {
        let mut room = max;
        for (at, it) in text.char_indices() {
                if room < it.len_utf16() {
                        return &text[..at];
                }
                room -= it.len_utf16();
        }
        text
}

fn _numbered(text: &str, from: usize, size: usize) -> String {
        let lines = text.split('\n').enumerate().skip(from).take(size);
        lines.map(|(at, line)| format!("{}→{line}", at + 1)).collect::<Vec<_>>().join("\n")
}

pub fn show(text: &str, max: usize, is_raw: bool) -> Json {
        let kept = _cut(text, max);
        let content = if is_raw { kept.into() } else { _numbered(kept, 0, usize::MAX) };
        Json::map([("content", content.into()), ("truncated", (kept.len() < text.len()).into())])
}

pub fn splice(text: &str, old: &str, new: &str) -> Json {
        let count = text.matches(old).count();
        let (made, diff) = match text.split_once(old) {
                Some((head, tail)) if count == 1 => {
                        let made = [head, new, tail].concat();
                        let line = head.matches('\n').count();
                        let from = line.saturating_sub(_NEAR);
                        let diff = _numbered(&made, from, line + new.matches('\n').count() + _NEAR + 1 - from);
                        (made, diff)
                }
                _ => (text.into(), String::new()),
        };
        Json::map([("count", (count as f64).into()), ("text", made.into()), ("diff", diff.into())])
}
