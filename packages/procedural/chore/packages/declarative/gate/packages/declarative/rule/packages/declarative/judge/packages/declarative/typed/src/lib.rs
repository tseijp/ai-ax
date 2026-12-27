mod closure;
mod line;
mod seen;
mod wake;

pub use wake::served;

use crate::closure::{bare, only_returned};
use crate::line::name;
use crate::wake::timed;
use ai_ax_chore_gate_rule_share::Part;

const _BANNED: [&str; 7] = ["console.log", "try {", "switch (", "enum ", "class ", "function ", "while (true)"];

pub fn text(it: &Part) -> Vec<String> {
        let mut out = vec![];
        for (path, body) in it.sources() {
                let names = body.lines().filter_map(name).filter(|name| !name.starts_with(['_', '{', '[']));
                let listed =
                        |name: &&str| body.lines().any(|line| line.starts_with("export {") && line.contains(*name));
                out.extend(names
                        .filter(|name| !listed(name))
                        .map(|name| format!("{path} has private without _: {name}")));
                let lines: Vec<&str> = body.lines().collect();
                let lone = (0..lines.len()).filter_map(|at| only_returned(&lines, at));
                out.extend(lone.map(|name| format!("{path} has {name} outside of return but only returns it")));
                let lost = (0..lines.len()).flat_map(|at| bare(&lines, at));
                out.extend(lost.map(|name| {
                        format!("{path} has {name} in a closure: a private name starts with _, a public one does not")
                }));
                let code = |line: &&str| !line.trim_start().starts_with("//");
                let is_in = |word: &&&str| body.lines().filter(code).any(|line| line.trim_start().starts_with(**word));
                out.extend(_BANNED.iter().filter(is_in).map(|word| format!("{path} has {}", word.trim())));
        }
        out.extend(timed(it));
        out
}
