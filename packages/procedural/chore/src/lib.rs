mod read;
mod rule;
mod text;

use std::path::{Path, PathBuf};

pub fn check(root: &Path) -> Vec<String> {
        let crates = read::crates(root);
        let each = |it: &read::Crate| [rule::place(it), rule::edges(it), rule::files(it)].concat();
        crates.iter().flat_map(each).collect()
}

pub fn places(root: &Path) -> Vec<PathBuf> {
        let each = |it: read::Crate| {
                let dir = root.join(it.at.join("/"));
                [dir.join("Cargo.toml"), dir.join("src")]
        };
        read::crates(root).into_iter().flat_map(each).collect()
}
