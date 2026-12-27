use std::path::Path;

fn main() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).ancestors().nth(5).unwrap();
        for path in ai_ax_chore_gate_rule::places(root) {
                println!("cargo::rerun-if-changed={}", path.display());
        }
        for text in ai_ax_chore_gate_rule::check(root) {
                println!("cargo::error={text}");
        }
}
