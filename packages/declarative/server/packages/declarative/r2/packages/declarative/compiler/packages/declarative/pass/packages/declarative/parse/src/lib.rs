#![no_std]

extern crate alloc;

mod field;
mod form;
mod glob;
mod mime;

use ai_ax_server_r2_share::{Json, TRASH};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub use form::{Sample, samples, types};

const _MOST: usize = 2000;

fn _one(op: &Json) -> Result<Json, String> {
        let kind = op.str("type");
        let form = form::form(kind).ok_or_else(|| format!("unknown op: {kind}"))?;
        let mut out = Vec::from([("type".into(), Json::word(kind))]);
        for (key, from, field) in form {
                let made = field.read(op.part(from)).ok_or_else(|| format!("invalid {kind}.{key}"))?;
                out.push(((*key).into(), made));
        }
        Ok(Json::Map(out))
}

fn _in_turn<'a>(kind: &str, ids: &'a [Json]) -> Vec<&'a Json> {
        let is_late = |id: &&Json| kind == "remove" && !id.text().is_some_and(|it| it.starts_with(TRASH));
        let mut out: Vec<&Json> = ids.iter().collect();
        out.sort_by_key(is_late);
        out
}

fn _spread(op: &Json) -> Option<Vec<Json>> {
        let given = |it: &Json| {
                ["into", "isFresh"].into_iter().fold(it.clone(), |it, key| it.with(key, op.part(key).clone()))
        };
        match (op.part("ops"), op.part("id")) {
                (Json::List(ops), _) => Some(ops.iter().map(given).collect()),
                (_, Json::List(ids)) => Some(_in_turn(op.str("type"), ids)
                        .into_iter()
                        .map(|id| op.clone().with("id", id.clone()))
                        .collect()),
                _ => None,
        }
}

pub fn parse(op: &Json) -> Result<Json, String> {
        let Some(ops) = _spread(op) else { return _one(op) };
        let mut made: Vec<Json> = Vec::with_capacity(ops.len());
        for it in &ops {
                let it = _one(it)?;
                made.extend((!made.contains(&it)).then_some(it));
        }
        if !(1..=_MOST).contains(&made.len()) {
                return Err(format!("invalid {}.id: 1 to {_MOST} ids", op.str("type")));
        }
        Ok(Json::map([("type", "many".into()), ("ops", made.into())]))
}
