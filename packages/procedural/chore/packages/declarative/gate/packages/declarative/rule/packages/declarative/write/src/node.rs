use crate::path::dotted;
use crate::text::{Text, print};
use ai_ax_chore_gate_rule_share::{Part, Tree, allowed, doors, hosted, wasm_of};

const _SERVED: [&str; 3] = ["server", "hono", "chore"];

fn _entry(it: &Part) -> Text {
        Text::Word(dotted(&it.at, &it.entry()))
}

pub fn linked(tree: &Tree, it: &Part) -> Vec<(String, String)> {
        let outer = doors(tree, it).into_iter().filter_map(|name| tree.part(&name, false));
        allowed(tree, it).into_iter().chain(outer).map(|to| (to.name.clone(), to.entry())).collect()
}

fn _is_served(it: &Part) -> bool {
        _SERVED.contains(&it.key.split('-').next().unwrap_or(""))
}

fn _imports(it: &Part, name: &str) -> Text {
        let word = |key: &str, path: &str| (key.into(), Text::Word(path.into()));
        let web = [word("browser", "./src/web.ts")].into_iter().filter(|_| !_is_served(it));
        let rows = [word("workerd", &format!("./src/{name}"))]
                .into_iter()
                .chain(web)
                .chain([word("default", "./src/node.ts")]);
        Text::Map([(format!("#{}.wasm", it.key), Text::Map(rows.collect()))].into())
}

fn _package(tree: &Tree, it: &Part) -> String {
        let deps = linked(tree, it).into_iter().map(|to| (to.0, Text::Word("workspace:*".into())));
        let name = hosted(tree, it).first().map(|to| wasm_of(to));
        let head =
                [("name", Text::Word(it.name.clone())), ("type", Text::Word("module".into())), ("exports", _entry(it))];
        let imports = name.iter().map(|name| ("imports", _imports(it, name)));
        print(head.into_iter().chain(imports).chain([("devDependencies", Text::Map(deps.collect()))]).collect())
}

fn _seen(tree: &Tree, it: &Part) -> Vec<(String, String)> {
        let mut out = linked(tree, it);
        let mut at = 0;
        while at < out.len() && !tree.is_strict() {
                let next = tree.part(&out[at].0, false).map_or(vec![], |to| linked(tree, to));
                out.extend(next.into_iter().filter(|to| !out.contains(to)).collect::<Vec<(String, String)>>());
                at += 1;
        }
        let is_new = |row: &&(String, String)| !out.iter().any(|to| to.0 == row.0);
        tree.root
                .paths
                .iter()
                .filter(is_new)
                .cloned()
                .collect::<Vec<(String, String)>>()
                .into_iter()
                .chain(out)
                .collect()
}

fn _config(tree: &Tree, it: &Part) -> String {
        let base = tree.root.base.as_deref().unwrap_or(&it.at);
        let row = |(name, path): (String, String)| (name, Text::List([dotted(base, &path)].into()));
        let types = tree.root.types.iter().map(|to| if to.starts_with('.') { dotted(&it.at, to) } else { to.clone() });
        let paths = Text::Map(_seen(tree, it).into_iter().map(row).collect());
        let options = [("types".into(), Text::List(types.collect())), ("paths".into(), paths)];
        print([
                ("extends", Text::Word(dotted(&it.at, "tsconfig.json"))),
                ("compilerOptions", Text::Map(options.into())),
                ("include", Text::List(["src".into()].into())),
        ]
        .into())
}

pub(crate) fn node(tree: &Tree, it: &Part) -> Vec<(String, String)> {
        let mut out = vec![("package.json".into(), _package(tree, it)), ("tsconfig.json".into(), _config(tree, it))];
        let Some(name) = hosted(tree, it).first().map(|to| wasm_of(to)) else { return out };
        let url = format!("new URL('./{name}', import.meta.url)");
        let node = format!("export default new WebAssembly.Module(readFileSync({url}))\n");
        out.push(("src/node.ts".into(), format!("import {{ readFileSync }} from 'node:fs'\n\n{node}")));
        if !_is_served(it) {
                let web = format!("export default await WebAssembly.compileStreaming(fetch({url}))\n");
                out.push(("src/web.ts".into(), web));
        }
        out
}
