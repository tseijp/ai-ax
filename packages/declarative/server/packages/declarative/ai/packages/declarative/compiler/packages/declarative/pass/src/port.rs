use crate::form::{Sample, parse, samples, types};
use crate::plan::plan;
use ai_ax_server_ai_share::{
        Json, MAX_TOKENS, MAX_TURNS, MODEL, Op, PRAGMA, TIMEOUT, compiled, explained, ops, read, shown,
};
use alloc::string::String;
use alloc::vec::Vec;

const _CLAUDE_URL: &str = "https://api.anthropic.com/v1/messages";

const _BETAS: &str = "mcp-client-2025-11-20,server-side-fallback-2026-07-01";

fn _compile(op: &Json) -> Result<Vec<u8>, String> {
        parse(op).map(|it| plan(&it))
}

fn _listing() -> Json {
        let one = |it: Sample| (it.name.into(), shown::<Op>(_compile(&it.op).ok(), &it.inputs));
        Json::Map(samples().into_iter().map(one).collect())
}

fn _facts() -> Json {
        Json::map([
                ("OPS", ops()),
                ("types", types().into()),
                ("BETAS", _BETAS.into()),
                ("CLAUDE_URL", _CLAUDE_URL.into()),
                ("MODEL", MODEL.into()),
                ("MAX_TOKENS", MAX_TOKENS.into()),
                ("MAX_TURNS", MAX_TURNS.into()),
                ("TIMEOUT", TIMEOUT.into()),
                ("PRAGMA", PRAGMA.into()),
        ])
}

fn _turned(_: &mut (), kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        match kind {
                0 => Some(compiled(_compile(&given))),
                1 => explained::<Op>(&given),
                2 => Some(_facts()),
                _ => Some(_listing()),
        }
}

ai_ax_server_ai_share::port!((), _turned);
