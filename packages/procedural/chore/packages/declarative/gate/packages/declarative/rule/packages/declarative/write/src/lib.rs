mod cargo;
mod node;
mod path;
mod text;

pub use cargo::members;
pub use node::linked;

use ai_ax_chore_gate_rule_share::{Part, Tree};

pub fn files(tree: &Tree, it: &Part) -> Vec<(String, String)> {
        if it.is_rust { cargo::cargo(tree, it) } else { node::node(tree, it) }
}
