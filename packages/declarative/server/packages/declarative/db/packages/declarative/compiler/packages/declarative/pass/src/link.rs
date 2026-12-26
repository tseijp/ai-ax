use ai_ax_server_db_compiler_pass_parse::{check, parse};
use ai_ax_server_db_compiler_pass_plan::plan;
use ai_ax_server_db_share::{Code, Json, MUTE, Op, encode, read};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn lowered(schema: &Json, ops: &[Json]) -> Result<Vec<u8>, String> {
        parse(schema, ops).and_then(plan)
}

fn _refresh(schema: &Json, windows: &Json) -> Vec<Json> {
        let is_open = |it: &Json| lowered(schema, core::slice::from_ref(it)).is_ok();
        let (kept, gone): (Vec<Json>, Vec<Json>) = windows.list().iter().cloned().partition(is_open);
        let hold = |it: Json| Json::map([("type", "hold".into()), ("op", it)]);
        let all = ["pages", "metas"].map(|it| Json::map([("type", it.into())])).into_iter();
        all.chain(gone.into_iter().map(hold)).chain(kept).collect()
}

fn _program(schema: &Json, ops: &[Json]) -> Vec<u8> {
        let fail = |text: String| encode(&[Code { op: Op::Fail, at: 0, to: MUTE, args: text.into() }]);
        lowered(schema, ops).unwrap_or_else(fail)
}

pub fn compile(request: &[u8]) -> Result<Vec<u8>, String> {
        let given = read(&mut &*request).unwrap_or_default();
        let [schema, ops @ ..] = given.list() else { return Err("invalid request".into()) };
        ops.iter().try_for_each(check)?;
        Ok(_program(schema, ops))
}

pub fn link(request: &[u8]) -> Vec<u8> {
        let given = read(&mut &*request).unwrap_or_default();
        match given.list() {
                [schema, op] if op.str("type") == "refresh" => _program(schema, &_refresh(schema, op.part("windows"))),
                [schema, ops @ ..] => _program(schema, ops),
                _ => _program(&Json::Null, &[]),
        }
}
