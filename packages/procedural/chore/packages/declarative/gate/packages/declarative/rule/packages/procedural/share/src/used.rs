use crate::tree::{Part, Tree};

fn _quoted(text: &str) -> Option<&str> {
        let mark = text.chars().next().filter(|it| *it == '\'' || *it == '"')?;
        text[1..].split(mark).next()
}

pub fn imports(text: &str, is_typed: bool) -> Vec<String> {
        let is_said = |line: &&str| ["import", "export", "}"].iter().any(|head| line.starts_with(head));
        let is_kept = |line: &&str| is_typed || !line.starts_with("import type") && !line.starts_with("export type");
        let plain = text.lines().filter(is_said).filter(is_kept).filter_map(|line| {
                let rest = line.split_once(" from ").map(|it| it.1).or_else(|| line.strip_prefix("import "));
                rest.and_then(|rest| _quoted(rest.trim_start()))
        });
        let called = text.split("import(").skip(1).filter_map(_quoted);
        plain.chain(called).map(Into::into).collect()
}

fn _crates(text: &str) -> Vec<String> {
        let words = text.split(|it: char| !it.is_alphanumeric() && it != '_');
        words.filter(|it| it.starts_with("ai_ax_")).map(|it| it.replace('_', "-")).collect()
}

pub fn is_door(text: &str) -> bool {
        text.lines().filter(|it| !it.is_empty()).all(|it| it.starts_with("export * from "))
}

pub fn doors(tree: &Tree, it: &Part) -> Vec<String> {
        let files = it.sources().filter(|file| it.name == tree.root.main && is_door(&file.1));
        files.flat_map(|file| imports(&file.1, true)).collect()
}

pub fn used(tree: &Tree, it: &Part) -> Vec<String> {
        let mut out: Vec<String> = match it.is_rust {
                true => it.sources().flat_map(|file| _crates(&file.1)).collect(),
                false => it
                        .sources()
                        .filter(|file| it.name != tree.root.main || !is_door(&file.1))
                        .flat_map(|file| imports(&file.1, tree.is_strict()))
                        .filter(|name| name.starts_with(&format!("{}/", tree.root.scope)))
                        .map(|name| name.split('/').take(2).collect::<Vec<&str>>().join("/"))
                        .collect(),
        };
        out.retain(|name| *name != it.name);
        out.sort();
        out.dedup();
        out
}
