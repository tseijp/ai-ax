use crate::edit::edit;
use crate::story::made;
use crate::view::query;
use crate::world::{Node, World};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::vec::Vec;

const _HALF: usize = 500;

const _IDLE: usize = 1100;

impl<N: Node> World<N> {
        fn _filled(&mut self, ops: &[Json]) {
                self.book.nth += 1;
                let is_made = ops.iter().all(|it| edit(&mut self.book, it).is_some());
                let found = self.run(ops);
                self.report.is("result", is_made && found.is_ok(), || format!("filled {} {found:?}", ops.len()));
                self.is_edited = true;
        }
        pub(crate) fn heap(&mut self) {
                let user = "ann";
                let row = |it: usize| {
                        let cells = Json::map([("name", format!("h{it}").into())]);
                        made("row.add", [("id", user.into()), ("page", "Sheet".into()), ("cells", cells)].into())
                };
                for size in [_HALF, _HALF + self.rand.below(2)] {
                        let ops: Vec<Json> = (0..size).map(row).collect();
                        self._filled(&ops);
                }
                let idle = if self.rand.is_one_in(2) { _IDLE } else { 0 };
                (0..idle).for_each(|_| _ = self.run(&[query("select 1")]));
                (0..3).for_each(|_| _ = self.undone(user, false));
                (0..2).for_each(|_| _ = self.undone(user, true));
        }
}
