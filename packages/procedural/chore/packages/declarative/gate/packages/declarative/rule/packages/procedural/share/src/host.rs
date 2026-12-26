use crate::tree::{Part, Tree};

pub fn hosted<'a>(tree: &'a Tree, it: &Part) -> Vec<&'a Part> {
        tree.parts.iter().filter(|to| to.is_child_of(it) && to.is_wasm()).collect()
}

pub fn wasm_of(it: &Part) -> String {
        format!("{}.wasm", it.steps().last().unwrap_or(&""))
}
