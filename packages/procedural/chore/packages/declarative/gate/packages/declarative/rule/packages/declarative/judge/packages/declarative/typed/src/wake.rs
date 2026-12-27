use crate::seen::unseen;
use ai_ax_chore_gate_rule_share::{Part, Tree, imports};

const _STORES: [&str; 5] = ["ctx.storage", "ctx?.storage", "ctx['storage']", "ctx[\"storage\"]", "setAlarm("];

const _TIMERS: [&str; 3] = ["setTimeout", "setInterval", "scheduler.wait"];

const _HOSTS: [&str; 4] = ["partyserver", "ai-ax/server", "cloudflare:workers", "@cloudflare/containers"];

const _BROWSER: [&str; 2] = ["client", "test"];

const _ENDS: [&str; 5] = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

const _STORED: &str = "Durable Object storage must not be used";

const _TIMED: &str = "a timer must not run on the Durable Object side";

const _LENT: &str = "browser code must not be imported on the Durable Object side";

type File<'a> = (String, &'a str);

fn _is_typed(path: &str) -> bool {
        [".ts", ".tsx"].iter().any(|it| path.ends_with(it)) && !path.ends_with(".d.ts")
}

fn _is_browser(path: &str) -> bool {
        let is_cut = |rest: &str| rest.is_empty() || rest.starts_with(['-', '.']);
        path.split('/').any(|it| _BROWSER.iter().any(|side| it.strip_prefix(side).is_some_and(is_cut)))
}

fn _home(path: &str) -> Option<&str> {
        let at = format!("/{path}").find("/src/")?;
        Some(&path[..at + 3])
}

fn _said(path: &str, body: &str, words: &[&str], why: &str) -> Vec<String> {
        let code = |line: &&str| !line.trim_start().starts_with("//");
        let is_in = |word: &&&str| body.lines().filter(code).any(|line| line.contains(**word));
        words.iter().filter(is_in).map(|word| format!("{path} has {word}: {why}")).collect()
}

fn _timed(path: &str, body: &str) -> Vec<String> {
        let lent = imports(body, false).into_iter().filter(|it| _is_browser(it));
        let told = lent.map(|it| format!("{path} imports {it}: {_LENT}")).collect();
        if _is_browser(path) || !_is_typed(path) {
                vec![]
        } else {
                [_said(path, body, &_TIMERS, _TIMED), told].concat()
        }
}

fn _stem(tree: &Tree, from: &str, to: &str) -> Option<String> {
        let name = to.split('/').take(2).collect::<Vec<&str>>().join("/");
        let rest = to.split('/').skip(2).collect::<Vec<&str>>().join("/");
        if !to.starts_with('.') {
                let part = tree.part(&name, false)?;
                return Some(format!("{}/src/{}", part.at, if rest.is_empty() { "index" } else { &rest }));
        }
        let mut out: Vec<&str> = from.split('/').collect();
        out.pop();
        for step in to.split('/').filter(|it| *it != ".") {
                if step == ".." {
                        out.pop();
                } else {
                        out.push(step);
                }
        }
        Some(out.join("/"))
}

fn _reached<'a>(tree: &Tree, all: &'a [File<'a>], roots: Vec<&'a File<'a>>) -> Vec<&'a File<'a>> {
        let mut out = roots;
        let mut at = 0;
        while let Some(it) = out.get(at).copied() {
                at += 1;
                let stems = imports(it.1, false).into_iter().filter_map(|to| _stem(tree, &it.0, &to));
                let file = |stem: String| {
                        _ENDS.iter().find_map(|end| all.iter().find(|it| it.0 == format!("{stem}{end}")))
                };
                for found in stems.filter_map(file).filter(|it| !_is_browser(&it.0)) {
                        if !out.iter().any(|it| it.0 == found.0) {
                                out.push(found);
                        }
                }
        }
        out
}

fn _inner(it: &Part) -> Vec<File<'_>> {
        it.sources().map(|file| (format!("{}/{}", it.at, file.0), file.1.as_str())).collect()
}

pub(crate) fn timed(it: &Part) -> Vec<String> {
        _inner(it).iter().flat_map(|file| _timed(&file.0, file.1)).collect()
}

pub fn served(tree: &Tree, files: &[(String, String)]) -> Vec<String> {
        let apps = files.iter().filter(|it| _is_typed(&it.0)).map(|it| (it.0.clone(), it.1.as_str()));
        let count = apps.clone().count();
        let all: Vec<File> = apps.chain(tree.parts.iter().filter(|it| !it.is_rust).flat_map(_inner)).collect();
        let is_host = |it: &&File| imports(it.1, false).iter().any(|to| _HOSTS.iter().any(|host| to.contains(host)));
        let homes: Vec<&str> = all[..count].iter().filter(is_host).filter_map(|it| _home(&it.0)).collect();
        let is_served = |it: &&File| !_is_browser(&it.0) && _home(&it.0).is_some_and(|home| homes.contains(&home));
        let reached = _reached(tree, &all, all[..count].iter().filter(is_served).collect());
        let stored = all.iter().flat_map(|it| _said(&it.0, it.1, &_STORES, _STORED));
        stored.chain(reached.into_iter().flat_map(|it| _timed(&it.0, it.1))).chain(unseen(files)).collect()
}
