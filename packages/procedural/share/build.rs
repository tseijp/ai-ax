#![allow(clippy::disallowed_macros)]

use std::path::Path;

fn main() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../..");
        for path in ai_ax_chore::places(&root) {
                println!("cargo::rerun-if-changed={}", path.display());
        }
        for text in ai_ax_chore::check(&root) {
                println!("cargo::error={text}");
        }
}
