use crate::book::{Book, Entry, Row, What};

impl Book {
        fn _entries(&mut self, page: u32) -> impl Iterator<Item = &mut Entry> {
                self.users.values_mut().flatten().flatten().chain(&mut self.held).filter(move |it| it.page == page)
        }
        pub(crate) fn shift(&mut self, page: usize, at: u32, step: i64) {
                let it = &mut self.pages[page];
                let moved = |num: u32| if num >= at { (i64::from(num) + step) as u32 } else { num };
                it.rows = core::mem::take(&mut it.rows).into_iter().map(|(num, row)| (moved(num), row)).collect();
                it.last = moved(it.last);
                it.ghosts.iter_mut().for_each(|it| it.0 = moved(it.0));
                let uid = it.uid;
                for entry in self._entries(uid) {
                        if let What::Row { num, .. } = &mut entry.what {
                                *num = moved(*num);
                        }
                }
        }
        pub(crate) fn bury(&mut self, page: usize, at: u32) {
                let it = &mut self.pages[page];
                let Some(row) = it.rows.remove(&at) else { return };
                let spot = it.ghosts.partition_point(|it| it.0 <= at);
                it.ghosts.insert(spot, (at, row.uid));
                it.last -= u32::from(it.last == at);
                self.shift(page, at + 1, -1);
        }
        pub(crate) fn raise(&mut self, page: usize, row: &Row) -> Option<()> {
                let spot = self.pages[page].ghosts.iter().position(|it| it.1 == row.uid)?;
                let at = self.pages[page].ghosts[spot].0;
                self.shift(page, at, 1);
                let it = &mut self.pages[page];
                it.ghosts.remove(spot);
                it.ghosts[..spot].iter_mut().for_each(|it| it.0 = it.0.min(at));
                it.rows.insert(at, row.fit(it));
                it.last = it.last.max(at);
                let page = it.uid;
                for entry in self._entries(page) {
                        if let What::Row { uid, num, .. } = &mut entry.what
                                && *uid == row.uid
                        {
                                *num = at;
                        }
                }
                Some(())
        }
        pub(crate) fn forget(&mut self, page: u32, gone: Option<u32>) {
                let is_on = |it: &Entry| match &it.what {
                        What::Cell { col, .. } | What::Style { col, .. } => gone.is_none_or(|it| it == *col),
                        _ => gone.is_none(),
                };
                let lists = self.users.values_mut().flatten();
                lists.for_each(|list| list.retain(|it| it.page != page || !is_on(it)));
        }
}
