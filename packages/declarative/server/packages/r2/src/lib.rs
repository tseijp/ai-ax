#![no_std]

extern crate alloc;

mod list;

use ai_ax_server_r2_compiler::compile;
use ai_ax_server_r2_executor::{Shelves, fitting};
use ai_ax_server_r2_share::{Code, Json, MUTE, Machine, Op, compiled, encode, normalize, read};
use alloc::string::String;
use alloc::vec::Vec;
use list::{explain, facts, listing};

type Drive = Machine<Op, Shelves>;

fn _program(op: &Json) -> Vec<u8> {
        let fail = |text: String| encode(&[Code { op: Op::Fail, at: 0, to: MUTE, args: text.into() }]);
        compile(op).unwrap_or_else(fail)
}

fn _after(it: &mut Drive, at: u32, ask: Json) -> Json {
        let [Json::Text(kind), next] = ask.list() else { return ask };
        let [op, into] = next.list() else { return ask };
        if kind != "next" {
                return ask;
        }
        let ask = it.start(at, &_program(&op.clone().with("into", into.clone()).with("isFresh", false)));
        _after(it, at, ask)
}

fn _stepped(it: &mut Drive, kind: usize, given: Json) -> Option<Json> {
        let [at, value] = <[Json; 2]>::try_from(given.items()).ok()?;
        let at = at.num()? as u32;
        let ask = match (kind, value) {
                (1, Json::Bytes(bytes)) => it.start(at, &bytes),
                (2, value) => it.answer(at, Ok(Some(value))),
                (3, error) => it.answer(at, Err(error.text()?.into())),
                _ => return None,
        };
        Some(_after(it, at, ask))
}

fn _turned(it: &mut Drive, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        match kind {
                0 => Some(compiled(compile(&given))),
                1..=3 => _stepped(it, kind, given),
                4 => {
                        it.host().shelf().sync(&given);
                        Some(Json::Null)
                }
                5 => Some(it.host().shelf().take()),
                6 => if let Json::Bytes(bytes) = given { explain(&bytes) } else { None },
                7 => Some(normalize(given.text().unwrap_or("")).into()),
                8 => Some(facts()),
                9 => Some(listing()),
                _ => Some(fitting(given.part("0"), given.str("1"))),
        }
}

ai_ax_server_r2_share::port!(Drive, _turned);
