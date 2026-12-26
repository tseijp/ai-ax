use ai_ax_share_engine_port_code_record::{Json, Text};
use core::cmp::Ordering;

fn _seek(found: &Json, path: &str) -> Option<Json> {
        let (name, rest) = path.split_once('.').unwrap_or((path, ""));
        let one = |it: &Json| _seek(it, rest).unwrap_or_default();
        match (name, found) {
                ("", found) => Some(found.clone()),
                ("*", found) => Some(Json::List(found.list().iter().map(one).collect())),
                ("length", Json::List(items)) => Some(Json::Num(items.len() as f64)),
                (name, found) => _seek(found.get(name)?, rest),
        }
}

fn _pick(regs: &[(u8, Json)], path: &str) -> Option<Json> {
        let (name, rest) = path.split_once('.').unwrap_or((path, ""));
        let name = name.parse::<u8>().ok()?;
        _seek(&regs.iter().find(|it| it.0 == name)?.1, rest)
}

fn _entry((key, value): &(Text, Json), regs: &[(u8, Json)]) -> Option<(Text, Json)> {
        let value = if let Json::Ref(path) = value { _pick(regs, path)? } else { resolve(value, regs) };
        Some((key.clone(), value))
}

pub(crate) fn resolve(value: &Json, regs: &[(u8, Json)]) -> Json {
        match value {
                Json::Ref(path) => _pick(regs, path).unwrap_or_default(),
                Json::List(items) => Json::List(items.iter().map(|it| resolve(it, regs)).collect()),
                Json::Map(items) => Json::Map(items.iter().filter_map(|it| _entry(it, regs)).collect()),
                _ => value.clone(),
        }
}

fn _num(value: &Json) -> Option<f64> {
        value.num().or_else(|| value.text()?.trim().parse().ok())
}

pub(crate) fn is_so(args: &Json) -> bool {
        let [left, Json::Text(cmp), right] = args.list() else { return false };
        let order = || match (left, right) {
                (Json::Text(left), Json::Text(right)) => Some(left.cmp(right)),
                _ => _num(left)?.partial_cmp(&_num(right)?),
        };
        match &**cmp {
                "=" => left == right,
                "!=" => left != right,
                ">" => order() == Some(Ordering::Greater),
                "<" => order() == Some(Ordering::Less),
                ">=" => order().is_some_and(Ordering::is_ge),
                "<=" => order().is_some_and(Ordering::is_le),
                "?" => left.is_true(),
                _ => false,
        }
}
