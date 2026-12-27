pub const PACKAGES: &str = "packages";

pub const KINDS: [&str; 2] = ["declarative", "procedural"];

pub const SHARE: [&str; 3] = [PACKAGES, KINDS[1], "share"];

const _TOOLS: &str = "chore";

const _MAIN: &str = "core";

pub struct Part {
        pub at: String,
        pub name: String,
        pub is_rust: bool,
        pub key: String,
        pub files: Vec<(String, String)>,
}

#[derive(Default)]
pub struct Root {
        pub scope: String,
        pub main: String,
        pub types: Vec<String>,
        pub paths: Vec<(String, String)>,
        pub base: Option<String>,
}

pub struct Tree {
        pub parts: Vec<Part>,
        pub root: Root,
}

fn _split(path: &str) -> (Vec<&str>, String) {
        let names: Vec<&str> = path.split('/').collect();
        let mut at = 0;
        while names.get(at) == Some(&PACKAGES) && names.len() > at + 1 {
                at += if KINDS.contains(&names[at + 1]) { SHARE.len() } else { SHARE.len() - 1 };
        }
        let at = at.min(names.len());
        (names[..at].to_vec(), names[at..].join("/"))
}

fn _is_source(rest: &str, is_rust: bool) -> bool {
        let is_script = rest.ends_with(".ts") || rest.ends_with(".tsx");
        rest.starts_with("src/") && if is_rust { rest.ends_with(".rs") } else { is_script }
}

fn _key(at: &[&str], dirs: &[Vec<&str>]) -> String {
        let is_clash = |end: usize| {
                let twin = [&at[..end], &[KINDS[0], at[end + 1]]].concat();
                at[end] == KINDS[1] && dirs.iter().any(|it| it.starts_with(&twin))
        };
        let is_kept = |end: &usize| match at[*end] {
                PACKAGES => false,
                name if KINDS.contains(&name) => *end + 1 < at.len() && is_clash(*end),
                _ => true,
        };
        (0..at.len()).filter(is_kept).map(|end| at[end]).collect::<Vec<&str>>().join("-")
}

impl Tree {
        pub fn new(root: Root, paths: &[(String, String)]) -> Tree {
                let places: Vec<(Vec<&str>, String, &str)> = paths
                        .iter()
                        .map(|(path, text)| (_split(path), text))
                        .map(|((at, rest), text)| (at, rest, text.as_str()))
                        .filter(|it| it.0.last().is_some_and(|name| !name.is_empty()))
                        .collect();
                let mut dirs: Vec<Vec<&str>> = places.iter().map(|it| it.0.clone()).collect();
                dirs.sort();
                dirs.dedup();
                let part = |at: &Vec<&str>, is_rust: bool| {
                        let own = places.iter().filter(|it| it.0 == *at);
                        let files: Vec<(String, String)> = own.map(|it| (it.1.clone(), it.2.into())).collect();
                        let is_there = files.iter().any(|it| _is_source(&it.0, is_rust));
                        let is_empty = !files.iter().any(|it| it.0.starts_with("src/"));
                        let key = _key(at, &dirs);
                        let name = match is_rust {
                                true => format!("{}-{key}", root.scope.trim_start_matches('@')),
                                false if key == _MAIN && !root.main.is_empty() => root.main.clone(),
                                false => format!("{}/{key}", root.scope),
                        };
                        let part = Part { at: at.join("/"), name, is_rust, key, files };
                        (is_there || is_empty && !is_rust).then_some(part)
                };
                let parts = dirs.iter().flat_map(|at| [part(at, false), part(at, true)]).flatten().collect();
                Tree { parts, root }
        }
        pub fn is_strict(&self) -> bool {
                !self.root.main.is_empty()
        }
        pub fn part(&self, name: &str, is_rust: bool) -> Option<&Part> {
                self.parts.iter().find(|it| it.is_rust == is_rust && it.name == name)
        }
}

impl Part {
        pub fn sources(&self) -> impl Iterator<Item = &(String, String)> {
                self.files.iter().filter(|it| _is_source(&it.0, self.is_rust))
        }
        pub fn file(&self, name: &str) -> &str {
                self.files.iter().find(|it| it.0 == name).map_or("", |it| &it.1)
        }
        pub fn steps(&self) -> Vec<&str> {
                self.at.split('/').collect()
        }
        pub fn is_tool(&self) -> bool {
                self.steps().get(SHARE.len() - 1) == Some(&_TOOLS)
        }
        pub fn is_child_of(&self, it: &Part) -> bool {
                let rest = self.at.strip_prefix(&it.at).and_then(|rest| rest.strip_prefix('/'));
                rest.is_some_and(|rest| _split(rest).1.is_empty() && !rest.contains("/packages/"))
        }
        pub fn entry(&self) -> String {
                let is_declarative = self.at.split('/').rev().nth(1) == Some(KINDS[0]);
                let end = if is_declarative { "src/index.tsx" } else { "src/index.ts" };
                if self.is_rust { self.at.clone() } else { format!("{}/{end}", self.at) }
        }
        pub fn is_wasm(&self) -> bool {
                let is_called = |line: &str| line.starts_with("ai_ax_") && line.contains("!(");
                self.is_rust && self.sources().any(|it| it.1.lines().any(is_called))
        }
}
