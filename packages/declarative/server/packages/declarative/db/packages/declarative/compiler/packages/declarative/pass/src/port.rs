use crate::link::{compile, link, lowered};
use ai_ax_server_db_compiler_pass_parse::{Sample, samples};
use ai_ax_server_db_share::{Json, Op, compiled, explained, ops, read, shown};
use alloc::vec::Vec;

fn _listing() -> Json {
        let one = |it: Sample| {
                let made = it.schemas.iter().find_map(|schema| lowered(schema, core::slice::from_ref(&it.op)).ok());
                (it.name.into(), shown::<Op>(made, &it.inputs))
        };
        Json::Map(samples().into_iter().map(one).collect())
}

fn _turned(_: &mut (), kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        drop(input);
        match (kind, &given) {
                (0, Json::Bytes(request)) => Some(compiled(compile(request))),
                (1, _) => explained::<Op>(&given),
                (2, _) => Some(ops()),
                (3, _) => Some(_listing()),
                (4, Json::Bytes(request)) => Some(Json::Bytes(link(request))),
                _ => None,
        }
}

ai_ax_server_db_share::port!((), _turned);
