use ai_ax_server_ai_compiler::{Sample, compile, samples, types};
use ai_ax_server_ai_share::{
        BETAS, CLAUDE_URL, Code, Json, MAX_TOKENS, MAX_TURNS, MODEL, Op, PRAGMA, TIMEOUT, decode, masked, ops, rows,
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
                ("BETAS", BETAS.into()),
                ("CLAUDE_URL", CLAUDE_URL.into()),
                ("MODEL", MODEL.into()),
                ("MAX_TOKENS", MAX_TOKENS.into()),
                ("MAX_TURNS", MAX_TURNS.into()),
                ("TIMEOUT", TIMEOUT.into()),
                ("PRAGMA", PRAGMA.into()),
        ])
}
