use crate::read::Crate;
use crate::text;

const _EDGES: usize = 3;

const _LINES: usize = 130;

const _KINDS: [&str; 3] = ["packages", "declarative", "procedural"];

const _SHARED: [&str; 2] = ["packages", "procedural"];

const _HOSTS: [&str; 2] = ["ai-ax-chore", "ai-ax-lite"];

const _PORT: [&str; 2] = ["ai-ax-share-engine", "src/port.rs"];

fn _said(it: &Crate, text: &str) -> String {
        format!("{}: {text}", it.name)
}

fn _is_host(name: &str) -> bool {
        _HOSTS.contains(&name)
}

fn _join(at: &[String], path: &str) -> Vec<String> {
        let mut out = at.to_vec();
        for part in path.split('/') {
                if part == ".." {
                        out.pop();
                        continue;
                }
                out.push(part.to_string());
        }
        out
}

fn _name_of(at: &[String]) -> String {
        let names: Vec<&str> = at.iter().map(String::as_str).filter(|it| !_KINDS.contains(it)).collect();
        format!("ai-ax-{}", names.join("-"))
}

fn _is_child(it: &Crate, to: &[String]) -> bool {
        let rest = to.strip_prefix(it.at.as_slice());
        rest.is_some_and(|rest| rest.iter().filter(|part| !_KINDS.contains(&part.as_str())).count() == 1)
}

fn _is_share(it: &Crate, to: &[String]) -> bool {
        let [owner @ .., packages, kind, name] = to else { return false };
        packages == "packages" && kind == "procedural" && name == "share" && it.at.starts_with(owner)
}

pub(crate) fn place(it: &Crate) -> Vec<String> {
        let mut out = vec![];
        if it.name != _name_of(&it.at) {
                out.push(_said(it, &format!("name must be {}", _name_of(&it.at))));
        }
        let is_shared = |at: usize| it.at[..at].ends_with(&_SHARED.map(String::from));
        if (0..it.at.len()).any(|at| it.at[at] == "share" && !is_shared(at)) {
                out.push(_said(it, "share must be packages/procedural/share"));
        }
        if !it.is_linted && !_is_host(&it.name) {
                out.push(_said(it, "lints must be workspace"));
        }
        out
}

pub(crate) fn edges(it: &Crate) -> Vec<String> {
        let mut out = vec![];
        let ends: Vec<(&str, Vec<String>)> = it.deps.iter().map(|dep| (&*dep.0, _join(&it.at, &dep.1))).collect();
        if ends.len() > _EDGES {
                out.push(_said(it, &format!("{} edges", ends.len())));
        }
        if _is_host(&it.name) {
                return out;
        }
        for (dep, (name, to)) in it.deps.iter().zip(&ends) {
                if dep.1.is_empty() {
                        out.push(_said(it, &format!("{name} is outside the tree")));
                }
                if !_is_child(it, to) && !_is_share(it, to) && *name != "ai-ax-chore" {
                        out.push(_said(it, &format!("{name} is neither a child nor share")));
                }
        }
        let steps: Vec<&Vec<String>> = ends.iter().map(|end| &end.1).filter(|to| _is_child(it, to)).collect();
        if !steps.is_sorted() {
                out.push(_said(it, "children must be in order of path"));
        }
        out
}

pub(crate) fn files(it: &Crate) -> Vec<String> {
        let long = it.files.iter().filter(|file| file.1.lines().count() > _LINES);
        let mut out: Vec<String> = long.map(|file| _said(it, &format!("{} is over {_LINES} lines", file.0))).collect();
        for (path, body) in &it.files {
                out.extend(text::plain(body).iter().map(|text| _said(it, &format!("{path} has {text}"))));
        }
        if _is_host(&it.name) {
                return out;
        }
        if !it.files.iter().any(|file| file.0 == "src/lib.rs" && file.1.starts_with("#![no_std]")) {
                out.push(_said(it, "src/lib.rs must start with #![no_std]"));
        }
        for (path, body) in it.files.iter().filter(|file| [&it.name, &file.0] != _PORT) {
                out.extend(text::banned(body).iter().map(|word| _said(it, &format!("{path} has {word}"))));
        }
        out
}
