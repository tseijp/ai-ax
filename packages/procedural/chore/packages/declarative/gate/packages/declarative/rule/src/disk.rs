use ai_ax_chore_gate_rule_judge::{errors, served};
use ai_ax_chore_gate_rule_share::{Part, Root, Tree, wasm_of};
use ai_ax_chore_gate_rule_write::{files, members};
use std::fs;
use std::path::{Path, PathBuf};

const _SKIPPED: [&str; 4] = ["node_modules", "target", "dist", "projects"];

const _KEPT: [&str; 5] = [".rs", ".ts", ".tsx", ".toml", ".json"];

const _HAND: [&str; 2] = ["ai-ax", "package.json"];

const _APPS: [&str; 2] = ["src", "projects"];

fn _walk(root: &Path, at: &str, out: &mut Vec<(String, String)>) {
        let found = fs::read_dir(root.join(at)).into_iter().flatten().flatten();
        let mut names: Vec<String> = found.map(|it| it.file_name().to_string_lossy().into_owned()).collect();
        names.sort();
        for name in names.iter().filter(|name| !name.starts_with('.') && !_SKIPPED.contains(&name.as_str())) {
                let path = format!("{at}/{name}");
                if root.join(&path).is_dir() {
                        _walk(root, &path, out);
                        continue;
                }
                let is_kept = _KEPT.iter().any(|end| name.ends_with(end));
                let text =
                        if is_kept { fs::read_to_string(root.join(&path)).unwrap_or_default() } else { String::new() };
                out.push((path, text));
        }
}

fn _types(text: &str) -> Vec<String> {
        let list = text.split_once("\"types\": [").and_then(|it| it.1.split_once(']')).map_or("", |it| it.0);
        list.split('"').skip(1).step_by(2).map(Into::into).collect()
}

pub fn read(root: &Path) -> Tree {
        let mut out = vec![];
        _walk(root, "packages", &mut out);
        let types = _types(&fs::read_to_string(root.join("tsconfig.json")).unwrap_or_default());
        Tree::new(Root { scope: "@ai-ax".into(), main: "ai-ax".into(), types, ..Root::default() }, &out)
}

pub fn places(root: &Path) -> Vec<PathBuf> {
        let parts = read(root).parts.into_iter().filter(|it| it.is_rust);
        parts.flat_map(|it| ["Cargo.toml", "src"].map(|name| root.join(&it.at).join(name))).collect()
}

pub fn check(root: &Path) -> Vec<String> {
        let (tree, mut apps) = (read(root), vec![]);
        let mut out = errors(&tree);
        _APPS.iter().for_each(|at| _walk(root, at, &mut apps));
        out.extend(served(&tree, &apps));
        for it in &tree.parts {
                let stale = files(&tree, it)
                        .into_iter()
                        .filter(|file| it.file(&file.0) != file.1 && [&*it.name, &*file.0] != _HAND);
                out.extend(stale.map(|file| format!("{}: {} is not what pkg writes", it.name, file.0)));
        }
        let own = fs::read_to_string(root.join("Cargo.toml")).unwrap_or_default();
        if members(&tree, &own) != own {
                out.push("Cargo.toml: members are not what pkg writes".into());
        }
        out
}

pub fn entries(tree: &Tree) -> Vec<(String, String)> {
        let entry = |it: &&Part| it.is_wasm();
        let to = |at: &str| at.rsplitn(4, '/').last().unwrap_or("").to_string();
        let row = |it: &Part| (it.name.clone(), format!("{}/src/{}", to(&it.at), wasm_of(it)));
        tree.parts.iter().filter(entry).map(row).collect()
}
