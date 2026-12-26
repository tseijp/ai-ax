use ai_ax_server_ai_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

const _DEPTH: usize = 128;

fn _skip(text: &mut &str) {
        *text = text.trim_start_matches([' ', '\n', '\r', '\t']);
}

fn _eat(text: &mut &str, mark: &str) -> bool {
        _skip(text);
        let rest = text.strip_prefix(mark);
        *text = rest.unwrap_or(text);
        rest.is_some()
}

fn _unit(text: &mut &str) -> Option<u32> {
        let (head, tail) = text.split_at_checked(4)?;
        *text = tail;
        head.bytes().all(|it| it.is_ascii_hexdigit()).then(|| u32::from_str_radix(head, 16).ok())?
}

fn _point(text: &mut &str) -> Option<char> {
        let high = _unit(text)?;
        if !(0xd800..0xdc00).contains(&high) || !text.starts_with("\\u") {
                return Some(char::from_u32(high).unwrap_or(char::REPLACEMENT_CHARACTER));
        }
        let mut rest = &text[2..];
        let low = _unit(&mut rest)?;
        if !(0xdc00..0xe000).contains(&low) {
                return Some(char::REPLACEMENT_CHARACTER);
        }
        *text = rest;
        char::from_u32(0x10000 + ((high - 0xd800) << 10) + low - 0xdc00)
}

fn _escaped(text: &mut &str) -> Option<char> {
        let mark = text.chars().next()?;
        *text = &text[mark.len_utf8()..];
        match mark {
                'n' => Some('\n'),
                't' => Some('\t'),
                'r' => Some('\r'),
                'b' => Some('\u{8}'),
                'f' => Some('\u{c}'),
                'u' => _point(text),
                '"' | '\\' | '/' => Some(mark),
                _ => None,
        }
}

fn _text(text: &mut &str) -> Option<String> {
        let mut out = String::new();
        loop {
                let at = text.find(['"', '\\'])?;
                out.push_str(&text[..at]);
                let is_end = text[at..].starts_with('"');
                *text = &text[at + 1..];
                if is_end {
                        return Some(out);
                }
                out.push(_escaped(text)?);
        }
}

fn _num(text: &mut &str) -> Option<Json> {
        let end = text.find(|it: char| !it.is_ascii_digit() && !"+-.eE".contains(it)).unwrap_or(text.len());
        let made = text[..end].parse::<f64>().ok().filter(|it| it.is_finite());
        *text = &text[end..];
        made.map(Json::Num)
}

fn _list(text: &mut &str, depth: usize) -> Option<Json> {
        let mut out = Vec::new();
        while !_eat(text, "]") {
                if !out.is_empty() && !_eat(text, ",") {
                        return None;
                }
                out.push(_value(text, depth + 1)?);
        }
        Some(Json::List(out))
}

fn _map(text: &mut &str, depth: usize) -> Option<Json> {
        let mut out = Vec::new();
        while !_eat(text, "}") {
                let is_next = (out.is_empty() || _eat(text, ",")) && _eat(text, "\"");
                let key = if is_next { _text(text)? } else { return None };
                if !_eat(text, ":") {
                        return None;
                }
                out.push((key.into(), _value(text, depth + 1)?));
        }
        Some(Json::Map(out))
}

fn _value(text: &mut &str, depth: usize) -> Option<Json> {
        if depth > _DEPTH {
                return None;
        }
        let words = [("null", Json::Null), ("true", Json::Bool(true)), ("false", Json::Bool(false))];
        if let Some(it) = words.into_iter().find(|it| _eat(text, it.0)) {
                return Some(it.1);
        }
        if _eat(text, "\"") {
                return _text(text).map(Json::from);
        }
        if _eat(text, "[") {
                return _list(text, depth);
        }
        if _eat(text, "{") { _map(text, depth) } else { _num(text) }
}

pub(crate) fn scan(mut text: &str) -> Option<Json> {
        let made = _value(&mut text, 0)?;
        _skip(&mut text);
        text.is_empty().then_some(made)
}
