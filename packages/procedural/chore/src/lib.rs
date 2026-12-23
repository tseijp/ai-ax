mod read;
mod rule;
mod text;

use std::path::{Path, PathBuf};

const _ENTRIES: [&str; 2] = ["packages/declarative/core/src/client", "packages/declarative/core/src/server"];

pub fn check(root: &Path) -> Vec<String> {
        let crates = read::crates(root);
        let each = |it: &read::Crate| [rule::place(it), rule::edges(it), rule::files(it)].concat();
        let is_entry = |it: &PathBuf| _ENTRIES.iter().any(|end| it.ends_with(end));
        let dirs = read::nested(&root.join("packages")).into_iter().filter(|it| !is_entry(it));
        let texts = dirs.map(|it| format!("{} is a directory under src", it.display()));
        crates.iter().flat_map(each).chain(texts).collect()
}

pub fn places(root: &Path) -> Vec<PathBuf> {
        let each = |it: read::Crate| {
                let dir = root.join(it.at.join("/"));
                [dir.join("Cargo.toml"), dir.join("src")]
        };
        read::crates(root).into_iter().flat_map(each).collect()
}

pub fn entries(root: &Path) -> Vec<(String, String)> {
        read::crates(root).into_iter().filter(|it| !it.wasm.is_empty()).map(|it| (it.name, it.wasm)).collect()
}
