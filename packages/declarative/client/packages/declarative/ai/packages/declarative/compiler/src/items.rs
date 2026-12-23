use ai_ax_client_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
struct Part {
        text: String,
        tools: Vec<Json>,
        is_error: bool,
}

fn _tool(line: &str) -> Option<Json> {
        let (server, name) = line.strip_prefix("[tool] ").map(|it| it.split_once(' ').unwrap_or(("", it)))?;
        let is_so = !name.is_empty() && !name.contains(char::is_whitespace) && !server.contains(char::is_whitespace);
        let is_bare = server.is_empty() && line.len() > 7 + name.len();
        (is_so && !is_bare).then(|| Json::map([("server", Json::word(server)), ("name", Json::word(name))]))
}

fn _spoken(parts: &mut Vec<Part>, line: &str) {
        let is_open = parts.last().is_some_and(|it| !it.is_error && it.tools.is_empty());
        if !is_open && line.trim().is_empty() {
                return;
        }
        if !is_open {
                return parts.push(Part { text: line.into(), ..Part::default() });
        }
        let Some(last) = parts.last_mut() else { return };
        last.text.push('\n');
        last.text.push_str(line);
}

fn _used(parts: &mut Vec<Part>, tool: Json) {
        match parts.last_mut().filter(|it| !it.is_error) {
                Some(last) => last.tools.push(tool),
                None => parts.push(Part { tools: [tool].into(), ..Part::default() }),
        }
}

fn _item(part: Part) -> Json {
        let item = Json::map([("role", "agent".into()), ("text", part.text.into()), ("tools", part.tools.into())]);
        if part.is_error { item.with("isError", true) } else { item }
}

pub(crate) fn items_of(raw: &str) -> Vec<Json> {
        let mut parts: Vec<Part> = Vec::new();
        for line in raw.split('\n').filter(|it| !it.starts_with("[usage]")) {
                if let Some(tool) = _tool(line) {
                        _used(&mut parts, tool);
                } else if let Some(text) = line.strip_prefix("[error]") {
                        parts.push(Part { text: text.into(), is_error: true, ..Part::default() });
                } else {
                        _spoken(&mut parts, line);
                }
        }
        let trimmed = |it: Part| Part { text: it.text.trim().into(), ..it };
        parts.into_iter().map(trimmed).filter(|it| !it.text.is_empty() || !it.tools.is_empty()).map(_item).collect()
}

pub(crate) fn fail_of(raw: &str) -> Vec<Json> {
        [_item(Part { text: raw.replace('\n', " "), is_error: true, ..Part::default() })].into()
}
