use ai_ax_chore_gate_rule_share::{Part, SHARE, Tree, imports};

const _LINES: usize = 130;

const _SHARED: usize = 300;

const _INNER: [&str; 3] = [".", "#", "node:"];

fn _is_shared(it: &Part) -> bool {
        let steps = it.steps();
        steps.contains(&SHARE[SHARE.len() - 1])
                && steps.chunks(SHARE.len()).last().is_some_and(|step| step[1] == SHARE[1])
}

fn _forks(text: &str, is_rust: bool) -> usize {
        let is_word = |it: &&str| ["if", "match"].contains(it);
        let words = text.split(|it: char| !it.is_alphanumeric() && it != '_');
        if is_rust { words.filter(is_word).count() } else { text.matches("if (").count() + text.matches(" ? ").count() }
}

pub(crate) fn lines(it: &Part) -> usize {
        it.sources().map(|file| file.1.lines().count()).sum()
}

pub(crate) fn forks(it: &Part) -> usize {
        it.sources().map(|file| _forks(&file.1, it.is_rust)).sum()
}

pub fn outer(tree: &Tree, it: &Part) -> Vec<String> {
        let own = format!("{}/", tree.root.scope);
        let is_out = |name: &String| !_INNER.iter().any(|head| name.starts_with(head)) && !name.starts_with(&own);
        let head = |name: String| {
                name.split('/').take(1 + usize::from(name.starts_with('@'))).collect::<Vec<&str>>().join("/")
        };
        let said = it.sources().filter(|_| !it.is_rust).flat_map(|file| imports(&file.1, true));
        let mut out: Vec<String> = said.filter(is_out).map(head).collect();
        out.sort();
        out.dedup();
        out
}

pub(crate) fn one(it: &Part) -> Vec<String> {
        let long = it.sources().filter(|file| file.1.lines().count() > _LINES);
        let mut out: Vec<String> = long.map(|file| format!("{} is over {_LINES} lines", file.0)).collect();
        if lines(it) > _SHARED && _is_shared(it) {
                out.push(format!("share has {} lines over {_SHARED}", lines(it)));
        }
        out
}
