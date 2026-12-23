use ai_ax_server_db_compiler::{Sample, compile, samples};
use ai_ax_server_db_share::{Code, Json, Op, decode, join, masked, rows};
use alloc::vec::Vec;

pub(crate) fn explain(bytes: &[u8]) -> Option<Json> {
        Some(rows(&decode::<Op>(bytes)?, &[]))
}

pub(crate) fn listing() -> Json {
        let one = |it: Sample| {
                let made = it.schemas.iter().find_map(|schema| compile(&join(&[schema, &it.op])).ok());
                let codes: Option<Vec<Code>> = made.and_then(|bytes| decode(&bytes));
                let shown = codes.map(|codes| rows(&codes, &it.inputs)).unwrap_or_default();
                (it.name.into(), masked(&shown, &it.inputs))
        };
        Json::Map(samples().into_iter().map(one).collect())
}
