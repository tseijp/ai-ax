use crate::book::{Book, Page, Row};
use alloc::collections::BTreeSet;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) type Dated = BTreeSet<(u32, u32)>;

impl Row {
        pub(crate) fn is_like(&self, other: &Row, page: &Page, dated: &Dated) -> bool {
                let is_dated = |col: u32| dated.contains(&(page.uid, col));
                let lasting = |it: &Row| {
                        it.cells.clone().into_iter().filter(|it| !is_dated(it.0)).collect::<Vec<(u32, String)>>()
                };
                let (left, right) = (self, &other.fit(page));
                lasting(left) == lasting(right) && (&left.marks, &left.styles) == (&right.marks, &right.styles)
        }
}

impl Book {
        pub(crate) fn dated(&self) -> Dated {
                let mine = |it: &Page| it.stamped(&["updated", "created"]).into_iter().map(|col| (it.uid, col)).collect();
                self.pages.iter().flat_map(|it| -> Vec<(u32, u32)> { mine(it) }).collect()
        }
}
