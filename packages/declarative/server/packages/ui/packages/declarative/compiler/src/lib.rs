#![no_std]

extern crate alloc;

use ai_ax_server_ui_compiler_parse::{check, types};
use ai_ax_server_ui_compiler_plan::plan;
use ai_ax_share::{Json, Tree, read, write};
use alloc::string::String;
use alloc::vec::Vec;

const _OPS: [&str; 6] = ["set", "del", "say", "fail", "undo", "redo"];

#[derive(Default)]
pub struct Board {
        _tree: Tree,
}

fn _filled(tree: &mut Tree, changes: Vec<Json>) {
        for change in changes {
                let [Json::Text(key), value] = change.list() else { continue };
                match value {
                        Json::Null => tree.remove(&**key),
                        value => tree.insert(String::from(&**key), value.clone().into()),
                };
        }
}

impl Board {
        pub fn sync(&mut self, changes: Json) {
                _filled(&mut self._tree, changes.items());
        }
        pub fn compile(&self, op: &Json, given: Json) -> Result<Vec<u8>, String> {
                check(op)?;
                let mut other = Tree::new();
                let is_own = given == Json::Null;
                _filled(&mut other, given.items());
                let mut out = Vec::new();
                write(&mut out, &plan(op, if is_own { &self._tree } else { &other }).into());
                Ok(out)
        }
}

pub fn explain(bytes: &[u8]) -> Option<Json> {
        let codes = read(&mut &*bytes)?;
        let name = |it: &Json| it.part("0").num().and_then(|at| _OPS.get(at as usize)).copied().unwrap_or("");
        let zero = || Json::from(0u8);
        let row = |(pc, it): (usize, &Json)| {
                [(pc as f64).into(), name(it).into(), zero(), zero(), zero(), it.part("1").clone(), zero()].into()
        };
        Some(codes.list().iter().enumerate().map(row).collect::<Vec<Json>>().into())
}

pub fn facts() -> Json {
        [_OPS.map(Json::from).into(), types().into()].into()
}
