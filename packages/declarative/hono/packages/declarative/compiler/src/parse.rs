use crate::path::{decoded, is_under};
use ai_ax_hono_share::{AUTH_PATH, Json, PARTY_PATH};
use alloc::string::String;

pub const KINDS: [&str; 6] = ["auth", "mcp", "hook.open", "hook", "party", "next"];

pub(crate) struct Route {
        pub(crate) kind: &'static str,
        pub(crate) hook: usize,
        pub(crate) room: Option<String>,
        pub(crate) is_page: bool,
        pub(crate) is_open: bool,
        pub(crate) is_owned: bool,
}

fn _room(facts: &Json) -> Option<String> {
        let mut parts = facts.str("raw").split('/').skip(2);
        let is_bound = parts.next() == Some(facts.str("binding"));
        if is_bound { decoded(parts.next().unwrap_or("")) } else { None }
}

fn _kind(facts: &Json, hook: Option<&Json>) -> &'static str {
        let path = facts.str("path");
        let is_party = facts.part("isUpgrade").is_true() && path.starts_with(PARTY_PATH);
        let found = [
                path.starts_with(AUTH_PATH),
                path == facts.str("endpoint"),
                hook.is_some_and(|it| it.part("1").is_true()),
                hook.is_some(),
                is_party,
        ];
        KINDS[found.iter().position(|it| *it).unwrap_or(found.len())]
}

pub(crate) fn parse(facts: &Json) -> Route {
        let path = facts.str("path");
        let hooks = facts.part("hooks").list();
        let hook = hooks.iter().position(|it| is_under(path, it.str("0")));
        let is_inner = path.starts_with("/api/") || path.starts_with(PARTY_PATH);
        Route {
                kind: _kind(facts, hook.map(|at| &hooks[at])),
                hook: hook.unwrap_or(0),
                room: _room(facts),
                is_page: facts.str("method") == "GET" && !facts.part("isUpgrade").is_true() && !is_inner,
                is_open: facts.part("isOpen").is_true(),
                is_owned: facts.part("isOwned").is_true(),
        }
}
