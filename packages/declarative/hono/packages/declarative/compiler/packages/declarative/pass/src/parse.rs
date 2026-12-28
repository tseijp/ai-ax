use crate::path::{decoded, is_under};
use ai_ax_hono_share::Json;
use alloc::string::String;

pub(crate) const AUTH_PATH: &str = "/api/auth/";

const _PARTY_PATH: &str = "/parties/";

const _STATIC: [&str; 17] = [
        "js", "mjs", "css", "map", "json", "wasm", "png", "jpg", "jpeg", "gif", "svg", "ico", "webp", "woff", "woff2",
        "ttf", "txt",
];

pub(crate) const KINDS: [&str; 8] = ["lost", "auth", "mcp", "hook.open", "hook", "party", "asset", "next"];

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

fn _is_page(facts: &Json) -> bool {
        let is_inner = ["/api/", _PARTY_PATH].iter().any(|it| facts.str("path").starts_with(it));
        facts.str("method") == "GET" && !facts.part("isUpgrade").is_true() && !is_inner
}

fn _is_static(path: &str) -> bool {
        let name = path.rsplit('/').next().unwrap_or("");
        name.rsplit_once('.').is_some_and(|(_, kind)| _STATIC.iter().any(|it| it.eq_ignore_ascii_case(kind)))
}

// @MEMO asset は build した file と library が browser に配信する .wasm。login 無しで開ける page (open) がある service では、認証の判定をせずに通す (判定すると公開 page が真っ白になる)
fn _kind(facts: &Json, hook: Option<&Json>) -> &'static str {
        let path = facts.str("path");
        let is_asked = facts.part("isUpgrade").is_true() || facts.str("method") == "GET";
        let found = [
                decoded(facts.str("raw")).is_none(),
                path.starts_with(AUTH_PATH),
                path == facts.str("endpoint"),
                hook.is_some_and(|it| it.part("1").is_true()),
                hook.is_some(),
                is_asked && path.starts_with(_PARTY_PATH),
                _is_page(facts) && facts.part("isOpen").is_true() && _is_static(path),
        ];
        KINDS[found.iter().position(|it| *it).unwrap_or(found.len())]
}

pub(crate) fn parse(facts: &Json) -> Route {
        let path = facts.str("path");
        let hooks = facts.part("hooks").list();
        let hook = hooks.iter().position(|it| is_under(path, it.str("0")));
        Route {
                kind: _kind(facts, hook.map(|at| &hooks[at])),
                hook: hook.unwrap_or(0),
                room: _room(facts),
                is_page: _is_page(facts),
                is_open: facts.part("isOpen").is_true(),
                is_owned: facts.part("isOwned").is_true(),
        }
}
