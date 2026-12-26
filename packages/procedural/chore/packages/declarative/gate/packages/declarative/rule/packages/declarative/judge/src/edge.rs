use ai_ax_chore_gate_rule_share::{Part, SHARE, Tree, allowed, children, imports, used};

const _EDGES: usize = 3;

const _CHILDREN: usize = 2;

const _USERS: usize = 2;

pub(crate) fn strays(tree: &Tree, it: &Part) -> Vec<String> {
        let ends = allowed(tree, it);
        let is_out = |name: &String| !ends.iter().any(|to| to.name == *name) && !(it.is_rust && it.is_tool());
        let outside = used(tree, it).into_iter().filter(is_out).map(|name| format!("must not import {name}"));
        let up = it.sources().flat_map(|file| imports(&file.1, true)).filter(|name| name.starts_with("../"));
        let leaves =
                up.filter(|_| !it.is_rust && tree.is_strict()).map(|name| format!("must not leave src for {name}"));
        outside.chain(leaves).collect()
}

pub(crate) fn counts(tree: &Tree, it: &Part) -> Vec<String> {
        let mut out = vec![];
        let names = used(tree, it);
        let is_kid = |to: &&Part| names.contains(&to.name) && !to.name.ends_with("share");
        let kids = children(tree, it).into_iter().filter(is_kid).count();
        if names.len() > _EDGES {
                out.push(format!("{} edges over {_EDGES}: {}", names.len(), names.join(" ")));
        }
        if kids > _CHILDREN {
                out.push(format!("{kids} children over {_CHILDREN}"));
        }
        out
}

pub(crate) fn users(tree: &Tree, it: &Part) -> Vec<String> {
        if !it.steps().ends_with(&SHARE) || it.name == format!("{}/share", tree.root.scope) {
                return vec![];
        }
        let users =
                tree.parts.iter().filter(|to| to.is_rust == it.is_rust && used(tree, to).contains(&it.name)).count();
        if users < _USERS { vec![format!("share has {users} user")] } else { vec![] }
}
