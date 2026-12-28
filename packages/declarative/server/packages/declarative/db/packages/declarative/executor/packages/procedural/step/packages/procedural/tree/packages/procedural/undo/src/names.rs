use crate::image::is_lost;
use crate::note::Note;
use ai_ax_server_db_share::Json;
use alloc::vec::Vec;

const _TREE: &str = "tree";

const _MOST: usize = 1000;

// @NOTE layout の undo log は、どの値が列名かを区別しない。記録した後の rename を最新の 1000 件まで保持し、戻す時に layout の compiler が適用する
#[derive(Default)]
pub(crate) struct Names {
        pub(crate) all: Vec<Json>,
}

fn _at(key: &Json) -> usize {
        key.part("1").num().unwrap_or(0.0) as usize
}

fn _back(args: &Json) -> Json {
        let mut all = args.list().to_vec();
        let end = all.len();
        all.swap(end - 2, end - 1);
        all.into()
}

pub(crate) fn is_tree(key: &Json) -> bool {
        key.str("0") == _TREE
}

impl Names {
        pub(crate) fn marked(&self, key: Json) -> Json {
                if is_tree(&key) { [_TREE.into(), (self.all.len() as f64).into()].into() } else { key }
        }
        pub(crate) fn told(&self, note: Json) -> Json {
                let key = note.part("key");
                if !is_tree(key) {
                        return note;
                }
                let since = self.all.get(_at(key)..).unwrap_or(&[]).to_vec();
                note.with("key", [_TREE.into(), since.into()])
        }
        pub(crate) fn push(&mut self, args: &Json, notes: Vec<&mut Note>) {
                if args.list().iter().any(is_lost) {
                        return;
                }
                let trees: Vec<&mut Note> = notes.into_iter().filter(|it| is_tree(&it.key)).collect();
                let first = trees.iter().map(|it| _at(&it.key)).min().unwrap_or(self.all.len());
                let low = first.max(self.all.len().saturating_sub(_MOST));
                let mut top = 0;
                self.all.drain(..low);
                for note in trees {
                        let at = _at(&note.key).saturating_sub(low);
                        top = top.max(at);
                        note.key = [_TREE.into(), (at as f64).into()].into();
                }
                if self.all.len() > top && self.all.last() == Some(&_back(args)) {
                        self.all.pop();
                } else {
                        self.all.push(args.clone());
                }
        }
}
