use crate::code::{Code, MUTE, decode, name_of};
use ai_ax_share_engine_port_code_record::Json;
use alloc::vec::Vec;
use core::fmt::Debug;

pub const SLOT: f64 = 1e9;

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

fn _masked(value: &Json, inputs: &[&str]) -> Json {
        match value {
                Json::Text(text) if text.strip_prefix('$').is_some_and(|it| inputs.contains(&it)) => _slot(&text[1..]),
                Json::Num(at) if *at >= SLOT => inputs.get((*at - SLOT) as usize).map_or(value.clone(), |it| _slot(it)),
                Json::List(items) => Json::List(items.iter().map(|it| _masked(it, inputs)).collect()),
                Json::Map(items) => Json::Map(items.iter().map(|it| (it.0.clone(), _masked(&it.1, inputs))).collect()),
                value => value.clone(),
        }
}

fn _rows<O: Debug>(codes: &[Code<O>], inputs: &[&str]) -> Json {
        let row = |(pc, it): (usize, &Code<O>)| {
                let to = if it.to == MUTE { 0 } else { it.to };
                let head: Vec<Json> = if pc == 0 { inputs.iter().map(|it| _slot(it)).collect() } else { Vec::new() };
                let [pc, at] = [pc as f64, it.at.into()].map(Json::Num);
                [pc, name_of(&it.op).into(), 0u8.into(), at, to.into(), _shown(&it.args), head.into()].into()
        };
        codes.iter().enumerate().map(row).collect::<Vec<Json>>().into()
}

pub fn explained<O: Debug + TryFrom<u8>>(given: &Json) -> Option<Json> {
        let Json::Bytes(bytes) = given else { return None };
        Some(_rows(&decode::<O>(bytes)?, &[]))
}

pub fn shown<O: Debug + TryFrom<u8>>(made: Option<Vec<u8>>, inputs: &[&str]) -> Json {
        let codes: Option<Vec<Code<O>>> = made.and_then(|bytes| decode(&bytes));
        _masked(&codes.map(|codes| _rows(&codes, inputs)).unwrap_or_default(), inputs)
}
