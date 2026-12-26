use crate::tree::{Part, SHARE, Tree};

fn _is_above(it: &Part, to: &Part) -> bool {
        to.at.len() > it.at.len() && to.at.starts_with(&format!("{}/", it.at))
}

pub fn fronts<'a>(tree: &'a Tree, share: &str, is_rust: bool) -> Vec<&'a Part> {
        let is_under =
                |it: &&Part| it.is_rust == is_rust && (it.at == share || it.at.starts_with(&format!("{share}/")));
        let inside: Vec<&Part> = tree.parts.iter().filter(is_under).collect();
        inside.iter().filter(|it| !inside.iter().any(|up| _is_above(up, it))).copied().collect()
}

pub fn children<'a>(tree: &'a Tree, it: &Part) -> Vec<&'a Part> {
        tree.parts.iter().filter(|to| to.is_rust == it.is_rust && to.is_child_of(it)).collect()
}

pub fn allowed<'a>(tree: &'a Tree, it: &Part) -> Vec<&'a Part> {
        let steps = it.steps();
        let ends = (0..=steps.len()).filter(|end| steps.get(*end).is_none_or(|name| *name == SHARE[0]));
        let shares = ends.map(|end| [&steps[..end], &SHARE].concat().join("/"));
        let outer: Vec<String> =
                shares.filter(|path| it.at != *path && !it.at.starts_with(&format!("{path}/"))).collect();
        let own = children(tree, it).into_iter().filter(|to| !outer.contains(&to.at));
        outer.iter().flat_map(|path| fronts(tree, path, it.is_rust)).chain(own).collect()
}
