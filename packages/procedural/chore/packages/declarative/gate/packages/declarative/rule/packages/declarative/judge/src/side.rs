use ai_ax_chore_gate_rule_share::{Part, SHARE, Tree, hosted, used, wasm_of};

const _SIDES: [&str; 2] = ["compiler", "executor"];

fn _reached<'a>(tree: &'a Tree, it: &'a Part) -> Vec<&'a Part> {
        let mut out = vec![it];
        let mut at = 0;
        while at < out.len() {
                for next in used(tree, out[at]).iter().filter_map(|name| tree.part(name, it.is_rust)) {
                        if !out.iter().any(|to| to.at == next.at) {
                                out.push(next);
                        }
                }
                at += 1;
        }
        out
}

fn _areas(all: &[&Part], side: &str) -> Vec<String> {
        let split = |to: &&Part| to.at.split_once(&format!("/{side}")).map(|it| it.0.into());
        all.iter().filter_map(split).collect()
}

fn _met(tree: &Tree, it: &Part) -> bool {
        let own = _SIDES.iter().any(|side| it.steps().contains(side));
        if it.is_tool() || !it.is_rust && !own {
                return false;
        }
        let [one, two] = _SIDES.map(|side| _areas(&_reached(tree, it), side));
        one.iter().any(|area| two.contains(area))
}

fn _crate(tree: &Tree, it: &Part) -> Vec<String> {
        let mut out = vec![];
        let hosts = tree.parts.iter().filter(|to| !to.is_rust && it.is_child_of(to)).count();
        let is_inner = it.is_tool() || it.steps().contains(&SHARE[SHARE.len() - 1]);
        if it.is_wasm() && hosts == 0 {
                out.push("a wasm entry must be the child of a typescript package".into());
        }
        if !it.is_wasm() && hosts > 0 && !is_inner {
                out.push("joins typescript by no wasm".into());
        }
        out
}

fn _script(tree: &Tree, it: &Part) -> Vec<String> {
        let mut out = vec![];
        let entries = hosted(tree, it);
        let names: Vec<String> = entries.iter().map(|to| format!("src/{}", wasm_of(to))).collect();
        if names.len() > 1 {
                out.push(format!("{} wasm entries over 1", names.len()));
        }
        if tree.parts.iter().any(|to| to.is_rust && it.is_child_of(to)) {
                out.push("typescript is under rust".into());
        }
        let made = it.files.iter().filter(|file| file.0.ends_with(".wasm") && !names.contains(&file.0));
        out.into_iter().chain(made.map(|file| format!("{} has no crate", file.0))).collect()
}

pub(crate) fn one(tree: &Tree, it: &Part) -> Vec<String> {
        let mut out = if it.is_rust { _crate(tree, it) } else { _script(tree, it) };
        if _met(tree, it) {
                out.push("compiler and executor are in one memory".into());
        }
        out
}
