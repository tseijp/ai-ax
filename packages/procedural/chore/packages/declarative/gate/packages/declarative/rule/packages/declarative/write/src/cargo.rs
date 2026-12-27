use crate::path::between;
use ai_ax_chore_gate_rule_share::{Part, Tree, allowed, used};

const _HEAD: &str = "version.workspace = true\nedition.workspace = true\npublish.workspace = true\n";

const _LINTS: &str = "[lints]\nworkspace = true\n";

const _OPEN: &str = "members = [";

pub(crate) fn cargo(tree: &Tree, it: &Part) -> Vec<(String, String)> {
        let names = used(tree, it);
        let is_near = |to: &&Part| names.contains(&to.name);
        let near: Vec<&Part> = match it.is_tool() {
                true => tree.parts.iter().filter(|to| to.is_rust).filter(is_near).collect(),
                false => allowed(tree, it).into_iter().filter(is_near).collect(),
        };
        let dep = |to: &&Part| format!("{} = {{ path = \"{}\" }}\n", to.name, between(&it.at, &to.at));
        let deps = near.iter().map(dep).collect::<String>();
        let parts = [
                format!("[package]\nname = \"{}\"\n{_HEAD}", it.name),
                if deps.is_empty() { deps } else { format!("[dependencies]\n{deps}") },
                it.file("manifest.toml").into(),
                _LINTS.into(),
        ];
        let text = parts.into_iter().filter(|it| !it.is_empty()).collect::<Vec<String>>().join("\n");
        [("Cargo.toml".into(), text)].into()
}

pub fn members(tree: &Tree, text: &str) -> String {
        let Some((head, rest)) = text.split_once(_OPEN) else { return text.into() };
        let end = rest.split_once("\n]").map_or("", |it| it.1);
        let rows = tree.parts.iter().filter(|it| it.is_rust).map(|it| format!("\n        \"{}\",", it.at));
        format!("{head}{_OPEN}{}\n]{end}", rows.collect::<String>())
}
