use crate::view::{dumps, window};
use crate::world::{Node, World};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::vec::Vec;

impl<N: Node> World<N> {
        fn _shown(&self, name: &str) -> Vec<Json> {
                (0..).map_while(|at| self.seen.get(&format!("{name}/{at}")).cloned()).collect()
        }
        pub(crate) fn look(&mut self) {
                let book = &self.book;
                self.windows.retain(|it| window(book, it).is_some());
                for op in self.windows.clone() {
                        for (name, mut want) in window(&self.book, &op).unwrap_or_default() {
                                let mut found = self._shown(&format!("{}/{name}", op.str("id")));
                                if name == "marks" {
                                        found.sort_by_key(|it| format!("{it:?}"));
                                        want.sort_by_key(|it| format!("{it:?}"));
                                }
                                let last = self.report.ops.last().cloned().unwrap_or_default();
                                self.report.is("view", found == want, || {
                                        format!("{op:?} {name}\n want {want:?}\n seen {found:?}\n after {last}")
                                });
                        }
                }
                let pages: Vec<Json> = self.book.pages.iter().map(|it| [Json::word(&it.name)].into()).collect();
                let found = self._shown("pages");
                self.report.is("view", found == pages, || format!("pages want {pages:?} seen {found:?}"));
        }
        pub(crate) fn dump(&mut self, axis: &'static str) -> bool {
                let mut is_ok = true;
                for (op, mut want) in dumps(&self.book) {
                        let mut found = self.run(&[op.clone()]).map_or(Vec::new(), |it| it.list().to_vec());
                        if want != found {
                                want.sort_by_key(|it| format!("{it:?}"));
                                found.sort_by_key(|it| format!("{it:?}"));
                        }
                        let gap = want.iter().zip(&found).find(|it| it.0 != it.1).map(|it| format!("{it:?}"));
                        let sizes = (want.len(), found.len());
                        is_ok &= self.report.is(axis, want == found, || format!("{op:?} {sizes:?} {gap:?}"));
                }
                is_ok
        }
}
