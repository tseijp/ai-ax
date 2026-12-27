use ai_ax_server_r2_share::{Json, MANY, Many};
use alloc::vec::Vec;

fn _token(rest: &str) -> Option<(&'static str, Many)> {
        MANY.into_iter().find(|it| rest.starts_with(it.0))
}

pub(crate) fn tokens(pattern: &str) -> Json {
        let mut out: Vec<Json> = Vec::new();
        let (mut rest, mut plain) = (if pattern.is_empty() { "**" } else { pattern }, 0);
        while plain < rest.len() {
                let found = _token(&rest[plain..]);
                let Some((mark, many)) = found else {
                        plain += rest[plain..].chars().next().map_or(1, char::len_utf8);
                        continue;
                };
                if plain > 0 {
                        out.push(Json::word(&rest[..plain]));
                }
                out.push((many as u8).into());
                (rest, plain) = (&rest[plain + mark.len()..], 0);
        }
        if plain > 0 {
                out.push(Json::word(rest));
        }
        out.into()
}
