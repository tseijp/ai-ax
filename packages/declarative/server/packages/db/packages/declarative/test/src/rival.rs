use crate::edit::edit;
use crate::scene;
use crate::view::dumps;
use crate::world::{Node, World, drive, plain};
use ai_ax_server_db_share::Json;
use alloc::format;

impl<N: Node> World<N> {
        fn _late(&mut self) {
                for (op, want) in dumps(&self.book).into_iter().take(1) {
                        let found = self.run(&[op]);
                        let is_same = |it: &Json| it.list().len() == want.len();
                        let is_told = found.as_ref().map_or_else(|it| it.contains("stale"), is_same);
                        self.report.is("writer", is_told, || format!("late {:?}", found.map(|it| it.list().len())));
                }
        }
        pub(crate) fn rival(&mut self) {
                if !self.save() {
                        return;
                }
                if self.rand.is_one_in(2) {
                        self.reopen();
                        self.book.users.clear();
                }
                let mut other = N::default();
                let mut book = self.book.clone();
                let meta = |patch: Json| Json::map([("type", "meta".into()), ("patch", patch)]);
                let op = meta(Json::map([("rival", format!("{}", self.report.steps).into())]));
                let is_whole = self.region.bulk == 2 && self.rand.is_one_in(2) && self.book.weight() < 8_000_000;
                let more = is_whole.then(|| scene::boot(&mut self.rand, &self.region, 2));
                let more = more.filter(|it| edit(&mut book, it).is_some());
                edit(&mut book, &op);
                let more = more.into_iter().flat_map(|it| [it, plain("save")]);
                for ops in [plain("open")].into_iter().chain(more).chain([op, plain("save")]) {
                        let found = drive::<N>(&mut other, &mut self.store, &[ops]);
                        self.report.is("writer", found.is_ok(), || format!("rival {found:?}"));
                }
                self._late();
                _ = self.run(&[meta(Json::map([("mine", "1".into())]))]);
                let found = self.run(&[plain("save")]);
                let is_told = found.as_ref().is_err_and(|it| it.contains("conflict"));
                self.report.is("writer", is_told, || format!("loser {found:?}"));
                self.book = book.clone();
                self.acked = book;
                self.maybe = None;
                self.crash();
        }
}
