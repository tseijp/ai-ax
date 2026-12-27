mod edge;
mod native;
mod place;
mod side;
mod size;
mod width;

pub use ai_ax_chore_gate_rule_judge_typed::served;
pub use size::outer;
pub use width::measured;

use ai_ax_chore_gate_rule_judge_typed::text as typed;
use ai_ax_chore_gate_rule_share::{Part, Tree};

pub fn errors(tree: &Tree) -> Vec<String> {
        let one = |it: &Part| {
                let edges = edge::strays(tree, it);
                if !tree.is_strict() {
                        return edges;
                }
                let text = if it.is_rust { native::text(it) } else { typed(it) };
                let edges = [edges, edge::counts(tree, it), edge::users(tree, it)].concat();
                [place::one(tree, it), edges, side::one(tree, it), size::one(it), width::one(tree, it), text].concat()
        };
        let said = |it: &Part| one(it).into_iter().map(|text| format!("{}: {text}", it.name)).collect::<Vec<String>>();
        let all = if tree.is_strict() { place::all(tree) } else { vec![] };
        tree.parts.iter().flat_map(said).chain(all).collect()
}
