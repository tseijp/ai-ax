use ai_ax_server_r2_share::{Json, MANY, Many};
use alloc::vec;
use alloc::vec::Vec;

fn _plain(at: &[bool], path: &[char], text: &str) -> Vec<bool> {
        let text: Vec<char> = text.chars().collect();
        let is_end = |to: usize| to >= text.len() && at[to - text.len()] && path[to - text.len()..to] == text;
        (0..at.len()).map(is_end).collect()
}

fn _many(at: &[bool], path: &[char], many: Many) -> Vec<bool> {
        let mut out = vec![at[0] && many != Many::One; at.len()];
        let mut is_seen = at[0];
        for to in 1..at.len() {
                let is_slash = path[to - 1] == '/';
                out[to] = match many {
                        Many::One => at[to - 1] && !is_slash,
                        Many::Some => at[to] || (out[to - 1] && !is_slash),
                        Many::All => at[to] || out[to - 1],
                        Many::Dirs => at[to] || (is_seen && is_slash),
                };
                is_seen = is_seen || at[to];
        }
        out
}

fn _is_near(tokens: &[Json], path: &str) -> bool {
        let is_head = tokens.first().and_then(Json::text).is_none_or(|it| path.starts_with(it));
        is_head && tokens.last().and_then(Json::text).is_none_or(|it| path.ends_with(it))
}

fn _is_match(tokens: &[Json], path: &str) -> bool {
        let path: Vec<char> = path.chars().collect();
        let mut at = vec![false; path.len() + 1];
        at[0] = true;
        for token in tokens {
                at = match token {
                        Json::Num(many) => _many(&at, &path, MANY[*many as usize % MANY.len()].1),
                        token => _plain(&at, &path, token.text().unwrap_or("")),
                };
        }
        at[path.len()]
}

pub fn fitting(tokens: &Json, names: &str) -> Json {
        let is_file = |path: &str| !path.is_empty() && !path.starts_with('.') && !path.ends_with('/');
        let paths = names
                .split('\n')
                .enumerate()
                .filter(|it| is_file(it.1) && _is_near(tokens.list(), it.1) && _is_match(tokens.list(), it.1));
        paths.map(|it| (it.0 as f64).into()).collect::<Vec<Json>>().into()
}
