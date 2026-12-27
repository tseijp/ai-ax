use crate::list::{items, listed};
use crate::when::{dashed, dated, plain};
use ai_ax_server_db_compiler_pass_parse_share::{Json, filled};
use alloc::string::String;
use alloc::vec::Vec;

const _GAP: u32 = 0xfee0;

const _DATES: [&str; 3] = ["date", "datetime", "period"];

fn _narrow(text: &str) -> String {
        let plain = |it: char| u32::from(it).checked_sub(_GAP).and_then(char::from_u32).filter(char::is_ascii_graphic);
        text.chars().map(|it| plain(it).unwrap_or(it)).collect()
}

fn _thin(text: &str) -> Option<Json> {
        let made = _narrow(text).replace(['−', 'ー'], "-");
        let is_number = made.contains(|it: char| it.is_ascii_digit())
                && made.chars().all(|it| it.is_ascii_digit() || "+-,.%¥￥$円 ".contains(it));
        is_number.then(|| made.into())
}

fn _tight(text: &str) -> String {
        let (mut is_in, mut is_next) = (false, false);
        let is_kept = |it: &char| {
                let is_kept = is_in || !it.is_whitespace();
                is_in = if *it == '"' && !is_next { !is_in } else { is_in };
                is_next = is_in && *it == '\\' && !is_next;
                is_kept
        };
        text.chars().filter(is_kept).collect()
}

fn _split(text: &str) -> Json {
        let inner = text.strip_prefix('[').and_then(|it| it.strip_suffix(']'));
        let text = inner.filter(|it| it.contains(',') && !it.contains(['[', ']'])).unwrap_or(text);
        let flat = text.replace(char::is_control, " ");
        let by = |it: char| if flat.contains(',') { it == ',' } else { "、，،".contains(it) };
        let mut items: Vec<String> = Vec::new();
        for it in flat.split(by).map(str::trim).filter(|it| !it.is_empty()) {
                let it = it.replace('\\', "\\\\").replace('"', "\\\"");
                let is_new = !items.contains(&it);
                items.extend(is_new.then_some(it));
        }
        if items.is_empty() { Json::Null } else { listed(&items) }
}

pub fn picks(kind: &Json, value: &Json, now: &Json) -> Json {
        if value.text().is_some_and(|it| it.contains('\0')) {
                return picks(kind, &value.text().unwrap_or("").replace('\0', "").into(), now);
        }
        let (kind, text) = (kind.text().unwrap_or(""), value.text().unwrap_or(""));
        if kind == "number" && !text.is_ascii() {
                return _thin(text).unwrap_or_else(|| filled(value));
        }
        if _DATES.contains(&kind) && !text.is_empty() {
                let text = if kind == "date" { dashed(&_narrow(text)) } else { _narrow(text) };
                let text = dated(&text, now.text().unwrap_or(""));
                return plain(&text).filter(|_| kind == "date").unwrap_or(text).into();
        }
        if kind != "multi" || text.is_empty() {
                return filled(value);
        }
        let tight = _tight(text);
        match items(&tight) {
                Some(list) if list.is_empty() => Json::Null,
                Some(_) => tight.into(),
                None => _split(text),
        }
}
