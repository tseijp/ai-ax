#![no_std]

extern crate alloc;

use ai_ax_hono_compiler::{KINDS, compile};
use ai_ax_hono_executor::Gate;
use ai_ax_hono_share::{AUTH_PATH, Json, Machine, Op, decode, ops, read, rows};
use alloc::vec::Vec;

fn _explain(bytes: &[u8]) -> Option<Json> {
        Some(rows(&decode::<Op>(bytes)?, &[]))
}

fn _sample(kind: &str) -> Json {
        let path = match kind {
                "auth" => "/api/auth/session",
                "mcp" => "/mcp",
                "hook.open" => "/open",
                "hook" => "/hook",
                "party" => "/parties/main/room",
                _ => "/",
        };
        let hooks = [["/open".into(), true.into()].into(), ["/hook".into(), false.into()].into()];
        let flags = [("isUpgrade", (kind == "party").into()), ("isOpen", true.into()), ("isOwned", true.into())];
        let words = [("method", "GET"), ("path", path), ("raw", path), ("endpoint", "/mcp"), ("binding", "main")];
        let words = words.map(|it| (it.0, Json::word(it.1)));
        let rows = words.into_iter().chain(flags).chain([("hooks", hooks.into())]);
        Json::Map(rows.map(|it| (it.0.into(), it.1)).collect())
}

fn _facts() -> Json {
        let one = |kind: &'static str| (kind.into(), _explain(&compile(&_sample(kind))).unwrap_or_default());
        Json::map([
                ("OPS", ops()),
                ("AUTH_PATH", AUTH_PATH.into()),
                ("listing", Json::Map(KINDS.into_iter().map(one).collect())),
        ])
}

fn _turned(it: &mut Machine<Op, Gate>, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        let part = |at: usize| given.list().get(at);
        let at = || part(0)?.num().map(|it| it as u32);
        match kind {
                0 => Some(Json::Bytes(compile(&given))),
                1 => Some(it.start(at()?, &compile(part(1)?))),
                2 => Some(it.answer(at()?, Ok(part(1).cloned()))),
                3 => Some(it.answer(at()?, Err(part(1)?.text()?.into()))),
                4 => if let Json::Bytes(bytes) = given { _explain(&bytes) } else { None },
                _ => Some(_facts()),
        }
}

ai_ax_hono_share::port!(Machine<Op, Gate>, _turned);
