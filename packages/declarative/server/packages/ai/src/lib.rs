#![no_std]

extern crate alloc;

mod list;

use ai_ax_server_ai_executor::Talks;
use ai_ax_server_ai_share::{Json, Machine, Op};
use alloc::string::String;

pub use ai_ax_server_ai_compiler::compile;
pub use list::{explain, facts, listing};

#[derive(Default)]
pub struct Agent {
        _machine: Machine<Op, Talks>,
}

impl Agent {
        pub fn start(&mut self, at: u32, bytes: &[u8]) -> Json {
                self._machine.start(at, bytes)
        }
        pub fn answer(&mut self, at: u32, reply: Result<Json, String>) -> Json {
                self._machine.answer(at, reply.map(Some))
        }
        pub fn feed(&mut self, at: u32, bytes: &[u8]) -> Json {
                self._machine.host().feed(at, bytes)
        }
}
