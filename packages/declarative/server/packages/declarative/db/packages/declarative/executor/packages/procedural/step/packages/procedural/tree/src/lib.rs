#![no_std]

extern crate alloc;

mod rows;

use ai_ax_server_db_executor_step_tree_undo::Undos;
use ai_ax_server_db_executor_step_tree_view::Views;
use ai_ax_server_db_share::{Json, Op};
use alloc::vec::Vec;

pub use rows::{seat, spread, wear};

#[derive(Default)]
pub struct Tree {
        pub undos: Undos,
        pub views: Views,
        pub moves: Vec<Json>,
        _nth: u32,
}

const _OWN: [&str; 3] = ["tree", "forget", "copy"];

impl Tree {
        pub fn commit(&mut self, notes: Vec<(Op, Json)>) {
                let moves: Vec<Json> = notes.iter().filter(|it| it.0 == Op::Slide).map(|it| it.1.clone()).collect();
                self.undos.commit(notes);
                self.moves.extend(moves.iter().cloned());
                let open: Vec<Json> = moves.into_iter().filter(|it| !_OWN.contains(&it.str("0"))).collect();
                if !open.is_empty() {
                        self._nth += 1;
                        self.views.follow(self._nth, open);
                }
        }
}
