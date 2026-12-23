use std::env::args;
use std::fs;
use std::path::Path;
use std::process::{Command, exit};

const _TARGET: &str = "wasm32-unknown-unknown";

const _FLAGS: [&str; 7] = ["rustc", "--release", "--lib", "--crate-type", "cdylib", "--target", _TARGET];

fn main() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../..");
        let names: Vec<String> = args().skip(1).collect();
        for (name, to) in ai_ax_chore::entries(&root) {
                if !names.is_empty() && !names.contains(&name) {
                        continue;
                }
                let made = Command::new(env!("CARGO")).current_dir(&root).args(_FLAGS).args(["-p", &name]).status();
                if !made.is_ok_and(|it| it.success()) {
                        exit(1);
                }
                let from = format!("target/{_TARGET}/release/{}.wasm", name.replace('-', "_"));
                fs::copy(root.join(from), root.join(&to)).unwrap();
                println!("{name} {to}");
        }
}
