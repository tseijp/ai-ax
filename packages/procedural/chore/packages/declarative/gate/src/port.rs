use ai_ax_chore_gate_rule::{Part, Root, Tree, errors, files, linked, measured, members, outer, served, used};
use ai_ax_share_engine_port::{Json, read};
use alloc::string::String;
use alloc::vec::Vec;

fn _words(given: &Json) -> Vec<String> {
        given.list().iter().filter_map(|it| it.text().map(Into::into)).collect()
}

fn _pairs(given: &Json) -> Vec<(String, String)> {
        given.list().iter().map(|it| (it.str("0").into(), it.str("1").into())).collect()
}

fn _root(given: &Json) -> Root {
        Root {
                scope: given.str("scope").into(),
                main: given.str("main").into(),
                types: _words(given.part("types")),
                paths: _pairs(given.part("paths")),
                base: given.part("base").text().map(Into::into),
        }
}

fn _part(tree: &Tree, it: &Part) -> Json {
        let made = files(tree, it).into_iter().map(|file| Json::from([file.0.into(), file.1.into()]));
        let named = |it: Vec<String>| Json::from(it.into_iter().map(Json::from).collect::<Vec<Json>>());
        let counts = measured(tree, it).map(|(name, count)| (name, Json::from(count as u32)));
        Json::map([
                ("at", it.at.clone().into()),
                ("name", it.name.clone().into()),
                ("entry", it.entry().into()),
                ("isRust", it.is_rust.into()),
                ("deps", named(linked(tree, it).into_iter().map(|to| to.0).collect())),
                ("uses", named(used(tree, it))),
                ("outer", named(outer(tree, it))),
                ("counts", Json::map(counts)),
                ("files", made.collect::<Vec<Json>>().into()),
        ])
}

fn _turned(_: &mut (), _: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        let tree = Tree::new(_root(&given), &_pairs(given.part("files")));
        let parts: Vec<Json> = tree.parts.iter().map(|it| _part(&tree, it)).collect();
        let own = served(&tree, &_pairs(given.part("apps")));
        let texts: Vec<Json> = errors(&tree).into_iter().chain(own).map(Json::from).collect();
        Some([parts.into(), texts.into(), members(&tree, given.str("own")).into()].into())
}

ai_ax_share_engine_port::port!((), _turned);
