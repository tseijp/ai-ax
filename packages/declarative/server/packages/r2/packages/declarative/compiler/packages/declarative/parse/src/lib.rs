#![no_std]

extern crate alloc;

mod field;
mod form;
mod glob;
mod mime;

use ai_ax_server_r2_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub use form::{Sample, samples, types};

pub fn parse(op: &Json) -> Result<Json, String> {
        let kind = op.str("type");
        let form = form::form(kind).ok_or_else(|| format!("unknown op: {kind}"))?;
        let mut out = Vec::from([("type".into(), Json::word(kind))]);
        for (key, from, field) in form {
                let made = field.read(op.part(from)).ok_or_else(|| format!("invalid {kind}.{key}"))?;
                out.push(((*key).into(), made));
        }
        Ok(Json::Map(out))
}
