use ai_ax_chore_gate_rule::{check, entries, errors, files, members, read};
use std::env::args;
use std::fs;
use std::path::Path;
use std::process::{Command, exit};

const _HAND: [&str; 2] = ["ai-ax", "package.json"];

const _TARGET: &str = "wasm32-unknown-unknown";

const _FLAGS: [&str; 7] = ["rustc", "--release", "--lib", "--crate-type", "cdylib", "--target", _TARGET];

const _SMALL: [&str; 2] = ["--config", "profile.release.opt-level=\"z\""];

fn _written(path: &Path, body: &[u8]) {
        if fs::read(path).is_ok_and(|old| old == body) {
                return;
        }
        fs::write(path, body).unwrap();
        println!("{}", path.display());
}

fn _refused(texts: &[String]) {
        texts.iter().for_each(|text| eprintln!("error: {text}"));
        if !texts.is_empty() {
                exit(1);
        }
}

fn _pkg(root: &Path) {
        let tree = read(root);
        for it in &tree.parts {
                files(&tree, it)
                        .iter()
                        .filter(|file| [&*it.name, &*file.0] != _HAND)
                        .for_each(|file| _written(&root.join(&it.at).join(&file.0), file.1.as_bytes()));
        }
        let own = root.join("Cargo.toml");
        _written(&own, members(&tree, &fs::read_to_string(&own).unwrap()).as_bytes());
        _refused(&errors(&tree));
}

fn _made(root: &Path, name: &str, to: &str) {
        let small = if name.starts_with("ai-ax-client") { &_SMALL[..] } else { &[] };
        let made = Command::new(env!("CARGO")).current_dir(root).args(_FLAGS).args(small).args(["-p", name]).status();
        if !made.is_ok_and(|it| it.success()) {
                exit(1);
        }
        let from = format!("target/{_TARGET}/release/{}.wasm", name.replace('-', "_"));
        _written(&root.join(to), &fs::read(root.join(from)).unwrap());
}

fn main() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(9).unwrap();
        let names: Vec<String> = args().skip(1).collect();
        if names == ["pkg"] {
                return _pkg(root);
        }
        _refused(&check(root));
        let is_named = |name: &String| names.is_empty() || names.contains(name);
        entries(&read(root)).iter().filter(|it| is_named(&it.0)).for_each(|(name, to)| _made(root, name, to));
}
