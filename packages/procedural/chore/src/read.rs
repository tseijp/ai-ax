use std::fs;
use std::path::{Path, PathBuf};

const _SKIPPED: [&str; 4] = ["node_modules", "target", "dist", "projects"];

pub(crate) struct Crate {
        pub(crate) at: Vec<String>,
        pub(crate) name: String,
        pub(crate) is_linted: bool,
        pub(crate) wasm: String,
        pub(crate) deps: Vec<(String, String)>,
        pub(crate) files: Vec<(String, String)>,
}

fn _names(dir: &Path) -> Vec<String> {
        let list = fs::read_dir(dir).into_iter().flatten().flatten();
        let mut names: Vec<String> = list.map(|it| it.file_name().to_string_lossy().into_owned()).collect();
        names.sort();
        names
}

fn _quoted(line: &str, key: &str) -> String {
        let rest = line.split_once(key).map_or("", |it| it.1);
        rest.split('"').nth(1).unwrap_or("").to_string()
}

fn _deps(toml: &str) -> Vec<(String, String)> {
        let mut found = vec![];
        let mut is_inside = false;
        for line in toml.lines() {
                if line.starts_with('[') {
                        is_inside = line.contains("dependencies");
                }
                if is_inside && line.contains('=') {
                        found.push((line.split('=').next().unwrap().trim().to_string(), _quoted(line, "path")));
                }
        }
        found
}

fn _dirs(dir: &Path) -> Vec<PathBuf> {
        let is_kept = |name: &String| !name.starts_with('.') && !_SKIPPED.contains(&name.as_str());
        let names = _names(dir).into_iter().filter(is_kept);
        names.map(|name| dir.join(name)).filter(|it| it.is_dir()).collect()
}

fn _files(dir: &Path) -> Vec<(String, String)> {
        let read = |name: String| (format!("src/{name}"), fs::read_to_string(dir.join(&name)).unwrap_or_default());
        _names(dir).into_iter().filter(|name| name.ends_with(".rs")).map(read).collect()
}

fn _crate(dir: &Path, at: &[String]) -> Option<Crate> {
        let toml = fs::read_to_string(dir.join("Cargo.toml")).ok()?;
        let word = |key: &str| toml.lines().find(|it| it.starts_with(key)).map_or(String::new(), |it| _quoted(it, key));
        let is_linted = toml.contains("[lints]\nworkspace = true");
        let (deps, files) = (_deps(&toml), _files(&dir.join("src")));
        Some(Crate { at: at.to_vec(), name: word("name"), wasm: word("wasm"), is_linted, deps, files })
}

fn _walk(dir: &Path, at: &[String], out: &mut Vec<Crate>) {
        out.extend(_crate(dir, at).filter(|_| !at.is_empty()));
        for next in _dirs(dir).iter().filter(|it| !it.ends_with("src")) {
                let name = next.file_name().unwrap().to_string_lossy().into_owned();
                _walk(next, &[at, &[name]].concat(), out);
        }
}

pub(crate) fn nested(dir: &Path) -> Vec<PathBuf> {
        let dirs = _dirs(dir);
        if dir.ends_with("src") {
                return dirs;
        }
        dirs.iter().flat_map(|it| nested(it)).collect()
}

pub(crate) fn crates(root: &Path) -> Vec<Crate> {
        let mut out = vec![];
        _walk(root, &[], &mut out);
        out
}
