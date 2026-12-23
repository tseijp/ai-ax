#![no_std]

extern crate alloc;

use ai_ax_hono_share::{Code, Host, Json, Op, Step, name_of};
use alloc::vec::Vec;

#[derive(Default)]
pub struct Gate;

impl Host<Op> for Gate {
        fn step(&mut self, _: u32, code: Code, reply: Option<Json>) -> Step<Op> {
                match (code.op, reply) {
                        (_, Some(reply)) => Step::Keep(code.to, reply),
                        (Op::When | Op::Jump, _) => Step::Hop(code),
                        (Op::Say, _) => Step::Keep(code.to, code.args),
                        (op, _) => {
                                let args = code.args.list().iter().cloned();
                                let ask = [name_of(&op).into()].into_iter().chain(args).collect::<Vec<Json>>();
                                Step::Ask(code, ask.into())
                        }
                }
        }
}
