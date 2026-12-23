#![no_std]

extern crate alloc;

use ai_ax_hono_compiler::KINDS;
use ai_ax_hono_executor::Gate;
use ai_ax_hono_share::{AUTH_PATH, Json, Machine, Op, decode, ops, rows};
use alloc::string::String;

pub use ai_ax_hono_compiler::compile;

#[derive(Default)]
pub struct Door {
        _machine: Machine<Op, Gate>,
}

impl Door {
        pub fn start(&mut self, at: u32, facts: &Json) -> Json {
                self._machine.start(at, &compile(facts))
        }
        pub fn answer(&mut self, at: u32, reply: Result<Option<Json>, String>) -> Json {
                self._machine.answer(at, reply)
        }
}

pub fn explain(bytes: &[u8]) -> Option<Json> {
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

pub fn facts() -> Json {
        let one = |kind: &'static str| (kind.into(), explain(&compile(&_sample(kind))).unwrap_or_default());
        Json::map([
                ("OPS", ops()),
                ("AUTH_PATH", AUTH_PATH.into()),
                ("listing", Json::Map(KINDS.into_iter().map(one).collect())),
        ])
}
