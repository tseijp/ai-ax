use crate::book::Book;
use crate::edit::edit;
use crate::scene;
use crate::world::{Node, World, plain};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;

const _WHOLE: usize = 4;

fn _content(book: &Book) -> String {
        format!("{:?}{:?}", book.pages, book.meta)
}

impl<N: Node> World<N> {
        pub(crate) fn boot(&mut self) {
                let found = self.run(&[plain("open")]);
                self.report.is("open", found.is_ok(), || format!("{found:?}"));
                let ops = [scene::boot(&mut self.rand, &self.region, 1), scene::dated(&mut self.rand)];
                ops.iter().for_each(|op| _ = edit(&mut self.book, op));
                let found = self.run(&ops);
                self.report.is("result", found.is_ok(), || format!("{found:?}"));
                self.is_edited = true;
                if self.region.uses == "long" && self.region.bulk == 0 {
                        self.heap();
                }
                self.dump("model");
        }
        pub(crate) fn reopen(&mut self) {
                self.node = N::default();
                self.store.is_short = self.rand.is_one_in(2);
                self.store.is_worn = false;
                self.seen.clear();
                self.windows.clear();
                let gets = self.store.gets;
                let found = self.run(&[plain("open")]);
                let gets = self.store.gets - gets;
                self.report.is("open", found.is_ok(), || format!("{found:?}"));
                let is_part = self.store.is_short || self.store.is_worn;
                self.report.is("count", gets <= _WHOLE || is_part, || format!("open get {gets}"));
        }
        pub(crate) fn crash(&mut self) {
                let before = self.book.clone();
                self.reopen();
                self.book = self.acked.clone();
                self.book.users.clear();
                if let Some(maybe) = self.maybe.take() {
                        let fails = (self.report.fails.clone(), self.report.axes.clone());
                        let is_old = self.dump("durable");
                        if !is_old {
                                (self.report.fails, self.report.axes) = fails;
                                self.book = maybe;
                                self.book.users.clear();
                        }
                }
                self.book.uid = before.uid;
                if self.rand.is_one_in(2) {
                        self.dump("durable");
                }
                self.acked = self.book.clone();
                self.is_edited = false;
                (0..2 * self.rand.below(2)).for_each(|_| self.window());
        }
        pub(crate) fn event(&mut self) {
                match self.region.event {
                        "crash" => self.crash(),
                        "restart" => {
                                self.save();
                                self.crash();
                        }
                        "rival" => self.rival(),
                        "fault" => {
                                if self.save() && self.rand.is_one_in(2) {
                                        self.crash();
                                }
                        }
                        _ => {}
                }
        }
        pub(crate) fn finish(&mut self) {
                self.region.event = "none";
                self.dump("model");
                self.save();
                self.crash();
                let found = self.run(&[plain("verify")]);
                let is_whole = found == Ok([[Json::from("ok")].into()].into());
                self.report.is("intact", is_whole, || format!("{found:?}"));
                let same = _content(&self.book) == _content(&self.acked);
                self.report.is("durable", same, String::new);
        }
}
