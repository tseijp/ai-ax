use crate::size::{forks, lines};
use ai_ax_chore_gate_rule_share::{KINDS, PACKAGES, Part, Tree, imports, is_door, used};

const _FILES: usize = 7;

const _DEPTH: usize = 8;

const _ENTRIES: [&str; 2] = ["lib", "index"];

const _MADE: [&str; 2] = ["src/node.ts", "src/web.ts"];

type Links<'a> = Vec<(&'a str, Vec<&'a str>)>;

fn _stem(path: &str) -> &str {
        path.trim_start_matches("src/").split('.').next().unwrap_or("")
}

fn _said(text: &str, is_rust: bool) -> Vec<String> {
        if is_rust {
                let word = |it: &str| it.split(|on: char| !on.is_alphanumeric() && on != '_').next().map(Into::into);
                return text.split("crate::").skip(1).filter_map(word).collect();
        }
        imports(text, true).iter().filter_map(|it| it.strip_prefix("./")).map(|it| _stem(it).into()).collect()
}

fn _links<'a>(tree: &Tree, it: &'a Part) -> Links<'a> {
        let is_door = |file: &(String, String)| it.name == tree.root.main && is_door(&file.1);
        let own: Vec<&(String, String)> =
                it.sources().filter(|file| !is_door(file) && !_MADE.contains(&&*file.0)).collect();
        let next = |file: &(String, String)| {
                let said = _said(&file.1, it.is_rust);
                let names = own.iter().map(|to| _stem(&to.0)).filter(|name| *name != _stem(&file.0));
                names.filter(|name| said.iter().any(|it| it == name)).collect()
        };
        own.iter().map(|file| (_stem(&file.0), next(file))).collect()
}

fn _knots(mut links: Links) -> String {
        let mut size = links.len() + 1;
        while links.len() < size {
                size = links.len();
                let names: Vec<&str> = links.iter().map(|it| it.0).collect();
                links.iter_mut().for_each(|it| it.1.retain(|to| names.contains(to)));
                let said: Vec<&str> = links.iter().flat_map(|it| it.1.clone()).collect();
                links.retain(|it| !it.1.is_empty() && said.contains(&it.0));
        }
        links.iter().map(|it| it.0).collect::<Vec<&str>>().join(" ")
}

pub fn measured(tree: &Tree, it: &Part) -> [(&'static str, usize); 7] {
        let links: Links = _links(tree, it).into_iter().filter(|it| !_ENTRIES.contains(&it.0)).collect();
        let users = |name: &str| links.iter().filter(|it| it.1.contains(&name)).count();
        [
                ("lines", lines(it)),
                ("forks", forks(it)),
                ("files", links.len()),
                ("uses", links.iter().map(|it| it.1.len()).max().unwrap_or(0)),
                ("users", links.iter().map(|it| users(it.0)).max().unwrap_or(0)),
                ("depth", it.steps().iter().filter(|name| **name != PACKAGES && !KINDS.contains(name)).count()),
                ("edges", used(tree, it).len()),
        ]
}

pub(crate) fn one(tree: &Tree, it: &Part) -> Vec<String> {
        let [_, _, (_, files), _, _, (_, depth), _] = measured(tree, it);
        let knots = _knots(_links(tree, it));
        let rows = [
                (files > _FILES).then(|| format!("{files} files under src over {_FILES} beside the entry")),
                (depth > _DEPTH).then(|| format!("{depth} packages deep over {_DEPTH}")),
                (!knots.is_empty()).then(|| format!("files import each other: {knots}")),
        ];
        rows.into_iter().flatten().collect()
}
