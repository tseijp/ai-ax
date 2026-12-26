use crate::json::Json;
use ai_ax_share_engine_port_code_record_num::shown;
use alloc::format;
use alloc::string::String;

fn _quote(out: &mut String, text: &str) {
        out.push('"');
        for it in text.chars() {
                match it {
                        '"' => out.push_str("\\\""),
                        '\\' => out.push_str("\\\\"),
                        it if it < ' ' => out.push_str(&format!("\\u{:04x}", u32::from(it))),
                        it => out.push(it),
                }
        }
        out.push('"');
}

fn _all<T>(out: &mut String, [open, close]: [char; 2], items: &[T], each: impl Fn(&mut String, &T)) {
        out.push(open);
        for (at, it) in items.iter().enumerate() {
                out.push_str(if at > 0 { "," } else { "" });
                each(out, it);
        }
        out.push(close);
}

fn _put(out: &mut String, value: &Json) {
        match value {
                Json::Bool(it) => out.push_str(if *it { "true" } else { "false" }),
                Json::Num(it) if it.is_finite() => out.push_str(&shown(*it)),
                Json::Text(it) => _quote(out, it),
                Json::List(items) => _all(out, ['[', ']'], items, _put),
                Json::Map(items) => _all(out, ['{', '}'], items, |out, (key, it)| {
                        _quote(out, key);
                        out.push(':');
                        _put(out, it);
                }),
                _ => out.push_str("null"),
        }
}

pub fn print(value: &Json) -> String {
        let mut out = String::new();
        _put(&mut out, value);
        out
}
