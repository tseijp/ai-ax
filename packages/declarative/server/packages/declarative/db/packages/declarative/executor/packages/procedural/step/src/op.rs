use crate::ask::{ask, at};
use crate::show::{drop, set, show, splice, touch, track, view};
use crate::state::{Machine, Wait};
use ai_ax_server_db_executor_step_tree::{seat, spread, wear};
use ai_ax_server_db_share::{Code, Json, Op};
use alloc::string::String;
use alloc::vec::Vec;

fn _same(it: &mut Machine, args: &Json) -> Option<Json> {
        let [now, from, next] = args.list() else { return None };
        if now != from {
                it.leave(next.clone());
        }
        None
}

fn _need(it: &mut Machine, args: &Json) -> Option<Json> {
        let [value, Json::Text(text)] = args.list() else { return None };
        if !value.is_true() {
                it.stop((**text).into());
        }
        None
}

fn _pack(it: &mut Machine, args: &Json) -> Option<Json> {
        let [kind, gen_at, base, target] = args.list() else { return None };
        let kind = [kind, gen_at].map(|it| it.num().unwrap_or(0.0) as u32);
        let aim = at(target.get("0")).map(|slot| (slot, target.part("1").clone()));
        let tail = if aim.is_some() { it.tree.undos.dump() } else { Vec::new() };
        Some(it.pages.pack(kind, base.text().unwrap_or(""), aim, &tail))
}

fn _adopt(it: &mut Machine, args: &Json) -> Option<Json> {
        it.pages.adopt(at(args.get("0"))?, args.part("1").clone());
        None
}

fn _value(it: &mut Machine, code: &mut Code) -> Option<Json> {
        if matches!(code.op, Op::When | Op::Jump) {
                it.lane.hop(code);
                return None;
        }
        let args = core::mem::take(&mut code.args);
        if matches!(code.op, Op::Log | Op::Slide | Op::Keep) {
                it.notes.push((code.op, args));
                return None;
        }
        let args = &args;
        match code.op {
                Op::Same => _same(it, args),
                Op::Need => _need(it, args),
                Op::View => view(it, args),
                Op::Show => show(it, args),
                Op::Touch => touch(it, args),
                Op::Drop => drop(it, args),
                Op::Track => track(it, args),
                Op::Set => set(it, args),
                Op::Splice => splice(it, args),
                Op::Pack => _pack(it, args),
                Op::Adopt => _adopt(it, args),
                Op::Spread => spread(args),
                Op::Wear => wear(args),
                Op::Seat => seat(args),
                Op::Say => Some(args.clone()),
                Op::Next => {
                        it.next.clone_from(args);
                        None
                }
                Op::Stat => Some(it.pages.stat()),
                Op::Undo => Some(it.tree.undos.turn(args)),
                Op::Load => {
                        Some(Json::Bool(it.pages.load(at(args.get("0")), args.get("1").is_some_and(Json::is_true))))
                }
                Op::Patch => at(Some(args)).map(|slot| Json::Bool(it.pages.patch(slot))),
                Op::Jot => None,
                Op::Lose => {
                        it.pages.lose();
                        None
                }
                _ => {
                        it.stop(args.text().map_or_else(String::new, String::from));
                        None
                }
        }
}

pub(crate) fn run(it: &mut Machine, mut code: Code) -> Option<Json> {
        if let Some(found) = ask(it, &mut code) {
                it.wait = Wait::Code(code);
                return Some(found);
        }
        if let Some(value) = _value(it, &mut code) {
                it.keep(&code, value);
        }
        None
}
