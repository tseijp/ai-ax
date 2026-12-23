use crate::book::{Book, Page, Row};
use crate::dated::Dated;
use crate::story;
use crate::undo::turn;
use crate::world::{Node, World};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _shown(book: &Book, dated: &Dated) -> String {
        let mut pages: Vec<&Page> = book.pages.iter().collect();
        pages.sort_by_key(|it| it.uid);
        let row = |on: &Page, it: &Row| {
                let mut it = it.clone();
                it.uid = 0;
                it.cells.retain(|col, _| !dated.contains(&(on.uid, *col)));
                it
        };
        let rows = |it: &Page| it.rows.iter().map(|on| (*on.0, row(it, on.1))).collect::<Vec<(u32, Row)>>();
        let page = |it: &Page| format!("{} {:?} {:?} {:?} {:?}", it.name, it.cols, it.order, it.heads, rows(it));
        pages.into_iter().map(page).collect::<Vec<String>>().join(" ")
}

fn _near(left: &str, right: &str) -> String {
        let at = left.chars().zip(right.chars()).take_while(|it| it.0 == it.1).count();
        let part = |it: &str| it.chars().skip(at.saturating_sub(200)).take(400).collect::<String>();
        format!("{}\n{}", part(left), part(right))
}

impl<N: Node> World<N> {
        pub(crate) fn undone(&mut self, user: &str, is_redo: bool) -> bool {
                let want = turn(&mut self.book, user, is_redo);
                let op = [("type", if is_redo { "redo" } else { "undo" }.into()), ("id", Json::word(user))];
                let found = self.run(&[Json::map(op)]);
                self.is_edited |= want == Some(true);
                let is_same = match want {
                        Some(false) => found.as_ref().is_err_and(|it| it.contains("changed since")),
                        _ => found == Ok(want.map_or(Json::Null, Json::Bool)),
                };
                self.report.is("undo", is_same, || format!("{user} {is_redo} want {want:?} found {found:?}"));
                want == Some(true)
        }
        pub(crate) fn turn(&mut self) {
                let user = story::user(&mut self.rand, &self.region);
                if !self.rand.is_one_in(3) {
                        let is_redo = self.rand.is_one_in(3);
                        self.undone(user, is_redo);
                        return;
                }
                let deep = |book: &Book| book.users.get(user).map_or([0, 0], |it| [it[0].len(), it[1].len()]);
                let (before, count) = (self.book.clone(), 1 + self.rand.below(8));
                let mut dated = before.dated();
                let mut step = |it: &mut Self, is_redo| {
                        let is_done = it.undone(user, is_redo);
                        dated.extend(it.book.dated());
                        is_done
                };
                let done = (0..count).filter(|_| step(self, false)).count();
                let more = if self.rand.is_one_in(3) { self.rand.below(done + 1) } else { done };
                let again = (0..more).filter(|_| step(self, true)).count();
                let is_whole = again == done && deep(&before) == deep(&self.book);
                let (left, right) = (_shown(&before, &dated), _shown(&self.book, &dated));
                let note = || format!("{user} {done}\n{}", _near(&left, &right));
                self.report.is("round", !is_whole || left == right, note);
        }
}
