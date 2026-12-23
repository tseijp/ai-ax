use crate::edit::edit;
use crate::scene;
use crate::story;
use crate::view::window;
use crate::world::{Node, World};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::vec::Vec;

impl<N: Node> World<N> {
        pub(crate) fn edit(&mut self) {
                let count = if self.rand.is_one_in(4) { 2 + self.rand.below(3) } else { 1 };
                let mut next = self.book.clone();
                next.nth += 1;
                let mut ops = Vec::new();
                let mut want = Some(Json::Null);
                for _ in 0..count {
                        let op = story::edit(&mut self.rand, &self.region, &next);
                        want = want.and_then(|_| edit(&mut next, &op));
                        ops.push(op);
                }
                if count > 1 && self.rand.is_one_in(12) {
                        let user = story::user(&mut self.rand, &self.region);
                        ops.insert(self.rand.below(count), Json::map([("type", "undo".into()), ("id", user.into())]));
                        want = None;
                }
                let found = self.run(&ops);
                if found.as_ref().is_err_and(|it| it.contains("disk is full")) {
                        self.report.is("full", next.weight() > 8_000_000, || format!("{}", next.weight()));
                        return;
                }
                let is_like = |it: &Json| found.as_ref() == Ok(it);
                let is_same = want.is_some() == found.is_ok() && (count > 1 || want.as_ref().is_none_or(is_like));
                self.report.is("result", is_same, || format!("want {want:?} found {found:?} {ops:?}"));
                if want.is_some() {
                        self.is_edited |= self.book != next;
                        self.book = next;
                        let user = ops[0].str("id");
                        if self.rand.is_one_in(8) && !user.is_empty() && self.undone(user, false) {
                                self.undone(user, true);
                        }
                }
        }
        pub(crate) fn window(&mut self) {
                if self.windows.len() > 3 {
                        let gone = self.windows.remove(0);
                        _ = self.run(&[Json::map([("type", "leave".into()), ("id", Json::word(gone.str("id")))])]);
                        let is_left = self.seen.keys().any(|it| it.starts_with(&format!("{}/", gone.str("id"))));
                        self.report.is("view", !is_left, || format!("left {gone:?}"));
                }
                let op = scene::window(&mut self.rand, &self.book, self.report.steps);
                let found = self.run(&[op.clone()]);
                let is_open = window(&self.book, &op).is_some();
                self.report.is("result", found.is_ok() == is_open, || format!("{op:?} {found:?}"));
                self.windows.extend(is_open.then_some(op));
        }
}
