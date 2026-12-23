use crate::code::{Code, MUTE, name_of};
use crate::json::{Json, Text};
use alloc::vec::Vec;
use core::cmp::Ordering;
use core::fmt::Debug;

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

pub fn resolve(value: &Json, regs: &[(u8, Json)]) -> Json {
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

pub fn is_so(args: &Json) -> bool {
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

fn _slot(name: &str) -> Json {
        Json::map([("$", Json::word(name))])
}

fn _shown(value: &Json) -> Json {
        match value {
                Json::Ref(path) if path.starts_with('$') => _slot(&path[1..]),
                Json::Ref(path) => Json::map([("$reg", Json::word(path))]),
                Json::List(items) => Json::List(items.iter().map(_shown).collect()),
                Json::Map(items) => Json::Map(items.iter().map(|it| (it.0.clone(), _shown(&it.1))).collect()),
                value => value.clone(),
        }
}

pub const SLOT: f64 = 1e9;

pub fn masked(value: &Json, inputs: &[&str]) -> Json {
        match value {
                Json::Text(text) if text.strip_prefix('$').is_some_and(|it| inputs.contains(&it)) => _slot(&text[1..]),
                Json::Num(at) if *at >= SLOT => inputs.get((*at - SLOT) as usize).map_or(value.clone(), |it| _slot(it)),
                Json::List(items) => Json::List(items.iter().map(|it| masked(it, inputs)).collect()),
                Json::Map(items) => Json::Map(items.iter().map(|it| (it.0.clone(), masked(&it.1, inputs))).collect()),
                value => value.clone(),
        }
}

pub fn rows<O: Debug>(codes: &[Code<O>], inputs: &[&str]) -> Json {
        let row = |(pc, it): (usize, &Code<O>)| {
                let to = if it.to == MUTE { 0 } else { it.to };
                let head: Vec<Json> = if pc == 0 { inputs.iter().map(|it| _slot(it)).collect() } else { Vec::new() };
                let [pc, at] = [pc as f64, it.at.into()].map(Json::Num);
                [pc, name_of(&it.op).into(), 0u8.into(), at, to.into(), _shown(&it.args), head.into()].into()
        };
        codes.iter().enumerate().map(row).collect::<Vec<Json>>().into()
}
