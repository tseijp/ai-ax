#![no_std]

extern crate alloc;

mod list;

use ai_ax_server_r2_executor::Shelves;
use ai_ax_server_r2_share::{Code, Json, MUTE, Machine, Op, encode};
use alloc::string::String;
use alloc::vec::Vec;

pub use ai_ax_server_r2_compiler::compile;
pub use ai_ax_server_r2_executor::fitting;
pub use ai_ax_server_r2_share::normalize;
pub use list::{explain, facts, listing};

#[derive(Default)]
pub struct Drive {
        _machine: Machine<Op, Shelves>,
}

fn _program(op: &Json) -> Vec<u8> {
        let fail = |text: String| encode(&[Code { op: Op::Fail, at: 0, to: MUTE, args: text.into() }]);
        compile(op).unwrap_or_else(fail)
}

impl Drive {
        fn _after(&mut self, at: u32, ask: Json) -> Json {
                let [Json::Text(kind), next] = ask.list() else { return ask };
                let [op, into] = next.list() else { return ask };
                if kind != "next" {
                        return ask;
                }
                let op = op.clone().with("into", into.clone()).with("isFresh", false);
                self.start(at, &_program(&op))
        }
        pub fn start(&mut self, at: u32, bytes: &[u8]) -> Json {
                let ask = self._machine.start(at, bytes);
                self._after(at, ask)
        }
        pub fn answer(&mut self, at: u32, reply: Result<Json, String>) -> Json {
                let ask = self._machine.answer(at, reply.map(Some));
                self._after(at, ask)
        }
        pub fn sync(&mut self, changes: &Json) {
                self._machine.host().shelf().sync(changes);
        }
        pub fn changes(&mut self) -> Json {
                self._machine.host().shelf().take()
        }
}
