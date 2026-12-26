use crate::view::Views;
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::vec::Vec;

const _MOVES: u32 = 32;

const _PAIRS: [&str; 2] = ["below", "equal"];

const _COLS: [&str; 5] = ["by", "cols", "scan", _PAIRS[0], _PAIRS[1]];

fn _renamed(value: Option<&mut Json>, old: &Json, new: &Json) {
        value.into_iter().filter(|it| *it == old).for_each(|it| it.clone_from(new));
}

fn _followed(op: Json, args: &Json) -> Json {
        let Json::Map(mut parts) = op else { return op };
        let page = parts.iter().find(|it| it.0 == "page").map(|it| it.1.clone()).unwrap_or_default();
        match (args.str("0"), args.list()) {
                ("page", [_, old, new]) => {
                        let on = parts.iter_mut().find(|it| it.0 == "page").map(|it| &mut it.1);
                        _renamed(on, old, new);
                }
                ("col", [_, on, old, new]) if *on == page => {
                        for (key, value) in parts.iter_mut().filter(|it| _COLS.contains(&&*it.0)) {
                                let size = if _PAIRS.contains(&&**key) { 1 } else { value.list().len() };
                                (0..size).for_each(|at| _renamed(value.at(at), old, new));
                                _renamed(Some(value), old, new);
                        }
                }
                _ => {}
        }
        Json::Map(parts)
}

impl Views {
        pub fn follow(&mut self, nth: u32, moves: Vec<Json>) {
                for (id, old) in self.tracked().clone() {
                        let op = moves.iter().fold(old.clone(), _followed);
                        if op != old {
                                self.track(&id, Some(op));
                        }
                }
                self.tell([format!("moved/{}", nth % _MOVES).into(), [nth.into(), moves.into()].into()].into());
        }
}
