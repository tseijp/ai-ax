use std::fs;
use std::path::Path;

pub(crate) struct Crate {
        pub(crate) at: Vec<String>,
        pub(crate) name: String,
        pub(crate) is_linted: bool,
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

fn _files(dir: &Path, at: &str) -> Vec<(String, String)> {
        let each = |name: String| {
                let path = dir.join(&name);
                let next = format!("{at}/{name}");
                if path.is_dir() {
                        return _files(&path, &next);
                }
                if !name.ends_with(".rs") {
                        return vec![];
                }
                vec![(next, fs::read_to_string(&path).unwrap_or_default())]
        };
        _names(dir).into_iter().flat_map(each).collect()
}

fn _crate(dir: &Path, at: &[String]) -> Option<Crate> {
        let toml = fs::read_to_string(dir.join("Cargo.toml")).ok()?;
        let name = toml.lines().find(|it| it.starts_with("name")).map_or(String::new(), |it| _quoted(it, "name"));
        let is_linted = toml.contains("[lints]\nworkspace = true");
        Some(Crate { at: at.to_vec(), name, is_linted, deps: _deps(&toml), files: _files(&dir.join("src"), "src") })
}

fn _walk(dir: &Path, at: &[String], out: &mut Vec<Crate>) {
        out.extend(_crate(dir, at).filter(|_| !at.is_empty()));
        for name in _names(dir) {
                let is_skipped = matches!(name.as_str(), "node_modules" | "target" | "src" | "projects")
                        || name.starts_with('.');
                let next = dir.join(&name);
                if !is_skipped && next.is_dir() {
                        _walk(&next, &[at, &[name]].concat(), out);
                }
        }
}

pub(crate) fn crates(root: &Path) -> Vec<Crate> {
        let mut out = vec![];
        _walk(root, &[], &mut out);
        out
}
