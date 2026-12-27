use ai_ax_chore_gate_rule_share::{KINDS, Part, SHARE, Tree, fronts, is_door};

const _LINT: &str = "[lints]\nworkspace = true";

const _MAIN: &str = "index.tsx";

const _FORM: &str = "place must be packages/{declarative|procedural}/{name}";

pub(crate) fn one(tree: &Tree, it: &Part) -> Vec<String> {
        let mut out: Vec<String> = vec![];
        let steps = it.steps();
        let is_formed = |step: &[&str]| step.len() == SHARE.len() && step[0] == SHARE[0] && KINDS.contains(&step[1]);
        if !steps.chunks(SHARE.len()).all(is_formed) {
                out.push(_FORM.into());
        }
        if steps.chunks(SHARE.len()).any(|step| step.last() == SHARE.last() && step != SHARE) {
                out.push("share must be packages/procedural/share".into());
        }
        if it.is_rust && !it.is_tool() && !it.file("Cargo.toml").contains(_LINT) {
                out.push("lints must be workspace".into());
        }
        if steps.ends_with(&SHARE) && [true, false].iter().any(|is_rust| fronts(tree, &it.at, *is_rust).len() > 1) {
                out.push("share has two fronts".into());
        }
        let is_main = it.name == tree.root.main;
        let own = it
                .sources()
                .filter(|file| !is_main || !is_door(&file.1))
                .filter_map(|file| file.0.strip_prefix("src/"));
        for name in own {
                if name.contains('/') {
                        out.push(format!("src/{name} is in a directory under src"));
                }
                if is_main && name != _MAIN {
                        out.push(format!("src/{name} is not an entry: src holds {_MAIN} and `export * from` only"));
                }
        }
        out
}

pub(crate) fn all(tree: &Tree) -> Vec<String> {
        let is_kept = |name: &&str| *name != SHARE[0] && !KINDS.contains(name);
        let key = |it: &Part| it.steps().into_iter().filter(is_kept).collect::<Vec<&str>>().join("-");
        let mut keys: Vec<String> = tree.parts.iter().map(key).collect();
        keys.sort();
        let mut twice: Vec<String> = keys.windows(2).filter(|it| it[0] == it[1]).map(|it| it[0].clone()).collect();
        twice.dedup();
        twice.iter().map(|key| format!("{key}: two packages have this name or one package has two languages")).collect()
}
