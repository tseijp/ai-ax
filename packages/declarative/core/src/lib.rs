#![no_std]

extern crate alloc;

mod list;

use ai_ax_core_executor::{Node, entered, resumed};
use ai_ax_core_share::{Json, Machine, Op};
use alloc::string::String;
use alloc::vec::Vec;

pub use ai_ax_core_compiler::compile;
pub use ai_ax_core_executor::bound;
pub use ai_ax_core_share::ops;
pub use list::{cost, explain};

#[derive(Default)]
pub struct Core {
        _machine: Machine<Op, Node>,
}

impl Core {
        fn _told(&mut self, ask: Json) -> Json {
                let woken = self._machine.woken().into_iter().map(Json::from).collect::<Vec<Json>>();
                [ask, self._machine.host().writes(), woken.into()].into()
        }
        pub fn settle(&mut self, side: &str) {
                self._machine.host().settle(side);
        }
        pub fn start(&mut self, at: u32, bytes: &[u8], input: &Json) -> Json {
                let ask = self._machine.enter(at, entered(bytes, input));
                self._told(ask)
        }
        pub fn resume(&mut self, at: u32, bytes: &[u8], pc: usize, regs: &Json) -> Json {
                let ask = self._machine.enter(at, resumed(bytes, pc, regs));
                self._told(ask)
        }
        pub fn answer(&mut self, at: u32, reply: Result<Option<Json>, String>) -> Json {
                let ask = self._machine.answer(at, reply);
                self._told(ask)
        }
}
