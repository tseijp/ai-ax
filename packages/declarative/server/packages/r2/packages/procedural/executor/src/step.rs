use crate::ask::{ask, join};
use crate::settle::settle;
use ai_ax_server_r2_executor_tree::Shelf;
use ai_ax_server_r2_share::{Code, Host, Json, Op, Step};

#[derive(Default)]
pub struct Shelves {
        _shelf: Shelf,
}

impl Shelves {
        pub fn shelf(&mut self) -> &mut Shelf {
                &mut self._shelf
        }
        fn _worked(&mut self, code: Code, reply: Option<Json>) -> Step<Op> {
                let asked = if reply.is_none() { ask(code.op, &code.args, &self._shelf) } else { None };
                if let Some(asked) = asked {
                        return Step::Ask(code, asked);
                }
                Step::Keep(code.to, settle(code.op, code.args, &mut self._shelf, reply.unwrap_or_default()))
        }
}

impl Host<Op> for Shelves {
        fn step(&mut self, _: u32, code: Code, reply: Option<Json>) -> Step<Op> {
                match code.op {
                        Op::When | Op::Jump => Step::Hop(code),
                        Op::Hold => Step::Hold(code.args),
                        Op::Fail => Step::Fail(join(&code.args)),
                        Op::Replay => Step::Next(code.args),
                        _ => self._worked(code, reply),
                }
        }
}
