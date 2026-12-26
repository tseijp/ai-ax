#![no_std]

extern crate alloc;

mod effect;
mod prune;
mod schema;
mod sweep;
mod touch;

use ai_ax_server_db_compiler_pass_plan_emit::emit;
use ai_ax_server_db_share::{Json, MUTE, Op};
use alloc::string::String;
use alloc::vec::Vec;

fn _bare(op: Op, args: Json) -> Json {
        ["do".into(), MUTE.into(), (op as u8).into(), args].into()
}

fn _filled(node: Json) -> Json {
        let kind = String::from(effect::kind(&node));
        let mut parts = node.items();
        if kind == "view" {
                parts[5] = effect::listed(effect::reads(&parts[4]));
        }
        if kind == "do" && Op::of(&parts[2]) == Some(Op::Schema) {
                parts[3] = [schema::SCHEMA.into(), Json::Null].into();
        }
        parts.into()
}

fn _wrapped(mut nodes: Vec<Json>) -> Vec<Json> {
        let Some(first) = nodes.iter().position(effect::is_write) else { return nodes };
        let last = nodes.iter().rposition(effect::is_write).unwrap_or(first);
        let is_edge = |it: &Json| ["when", "jump", "label"].contains(&effect::kind(it));
        let end = nodes[last..].iter().position(is_edge).map_or(nodes.len(), |it| last + it);
        nodes.insert(end, _bare(Op::Jot, Json::Null));
        nodes.insert(end, _bare(Op::Commit, ["commit".into(), Json::Null].into()));
        nodes.insert(first, _bare(Op::Begin, ["begin".into(), Json::Null].into()));
        nodes
}

fn _blocks(nodes: Vec<Json>) -> Vec<Vec<Json>> {
        let mut out = Vec::from([Vec::new()]);
        for node in nodes {
                let kind = String::from(effect::kind(&node));
                if kind == "label" {
                        out.push(Vec::new());
                }
                if let Some(it) = out.last_mut() {
                        it.push(node);
                }
                if kind == "when" || kind == "jump" {
                        out.push(Vec::new());
                }
        }
        out
}

fn _touched(mut block: Vec<Json>) -> Vec<Json> {
        let is_left = block.last().is_some_and(|it| ["when", "jump"].contains(&effect::kind(it)));
        let last = if is_left { block.pop() } else { None };
        let end = touch::touches(&block).into_iter().map(|it| _bare(it.0, it.1));
        block.extend(end.chain(last).collect::<Vec<Json>>());
        block
}

pub fn plan(parts: Json) -> Result<Vec<u8>, String> {
        let is_split = |part: &Json| part.list().iter().any(|it| effect::kind(it) == "label");
        if parts.list().len() > 1 && parts.list().iter().any(is_split) {
                return Err("op is not for batch".into());
        }
        let nodes = parts.items().into_iter().flat_map(|part| prune::prune(part.items()));
        let blocks = _blocks(nodes.flat_map(sweep::swept).collect()).into_iter();
        Ok(emit(Json::List(_wrapped(blocks.flat_map(_touched).collect()).into_iter().map(_filled).collect())))
}
