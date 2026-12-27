#![no_std]

extern crate alloc;

use ai_ax_server_ui_compiler_pass_parse::{check, types};
use ai_ax_server_ui_compiler_pass_plan::plan;
use ai_ax_share_engine_port::{Json, Tree, compiled, read, write};
use alloc::string::String;
use alloc::vec::Vec;

const _OPS: [&str; 6] = ["set", "del", "move", "say", "fail", "log"];

fn _filled(tree: &mut Tree, changes: Vec<Json>) {
        for change in changes {
                let Ok([Json::Text(key), value]) = <[Json; 2]>::try_from(change.items()) else { continue };
                match value {
                        Json::Null => tree.remove(&*key),
                        value => tree.insert(String::from(&*key), value.into()),
                };
        }
}

fn _compile(own: &Tree, op: &Json, given: Json) -> Result<Vec<u8>, String> {
        check(op)?;
        let mut other = Tree::new();
        let is_own = given == Json::Null;
        _filled(&mut other, given.items());
        let mut out = Vec::new();
        write(&mut out, &plan(op, if is_own { own } else { &other }).into());
        Ok(out)
}

fn _explain(bytes: &[u8]) -> Option<Json> {
        let codes = read(&mut &*bytes)?;
        let name = |it: &Json| it.part("0").num().and_then(|at| _OPS.get(at as usize)).copied().unwrap_or("");
        let zero = || Json::from(0u8);
        let row = |(pc, it): (usize, &Json)| {
                [(pc as f64).into(), name(it).into(), zero(), zero(), zero(), it.part("1").clone(), zero()].into()
        };
        Some(codes.list().iter().enumerate().map(row).collect::<Vec<Json>>().into())
}

fn _turned(it: &mut Tree, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        drop(input);
        match kind {
                0 => {
                        let [op, tree] = <[Json; 2]>::try_from(given.items()).ok()?;
                        Some(compiled(_compile(it, &op, tree)))
                }
                1 => {
                        _filled(it, given.items());
                        Some(Json::Null)
                }
                2 => {
                        if let Json::Bytes(bytes) = given {
                                _explain(&bytes)
                        } else {
                                None
                        }
                }
                _ => Some([_OPS.map(Json::from).into(), types().into()].into()),
        }
}

ai_ax_share_engine_port::port!(Tree, _turned);
