use ai_ax_server_r2_compiler::{Sample, compile, samples, types};
use ai_ax_server_r2_share::{
        Code, FILES, Json, MAX_HITS, MAX_PATH, MAX_READ, MAX_SCAN, MAX_WRITE, Op, decode, masked, ops, rows,
};
use alloc::vec::Vec;

pub(crate) fn explain(bytes: &[u8]) -> Option<Json> {
        Some(rows(&decode::<Op>(bytes)?, &[]))
}

pub(crate) fn listing() -> Json {
        let one = |it: Sample| {
                let codes: Option<Vec<Code>> = compile(&it.op).ok().and_then(|bytes| decode(&bytes));
                let shown = codes.map(|codes| rows(&codes, &it.inputs)).unwrap_or_default();
                (it.name.into(), masked(&shown, &it.inputs))
        };
        Json::Map(samples().into_iter().map(one).collect())
}

pub(crate) fn facts() -> Json {
        Json::map([
                ("OPS", ops()),
                ("types", types().into()),
                ("FILES", FILES.into()),
                ("MAX_HITS", MAX_HITS.into()),
                ("MAX_PATH", (MAX_PATH as u32).into()),
                ("MAX_READ", MAX_READ.into()),
                ("MAX_SCAN", MAX_SCAN.into()),
                ("MAX_WRITE", MAX_WRITE.into()),
        ])
}
