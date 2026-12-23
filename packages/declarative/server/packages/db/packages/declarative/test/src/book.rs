use alloc::collections::{BTreeMap, BTreeSet};
use alloc::string::String;
use alloc::vec::Vec;

const _DEEP: usize = 1000;

pub(crate) type Mark = (u32, u32, String, String);

#[derive(Clone, Debug, PartialEq, Default)]
pub(crate) struct Row {
        pub(crate) uid: u32,
        pub(crate) cells: BTreeMap<u32, String>,
        pub(crate) marks: BTreeMap<u32, Vec<Mark>>,
        pub(crate) styles: BTreeMap<(u32, String), String>,
}

#[derive(Clone, Debug, PartialEq, Default)]
pub(crate) struct Page {
        pub(crate) uid: u32,
        pub(crate) name: String,
        pub(crate) cols: Vec<(u32, String)>,
        pub(crate) order: Vec<u32>,
        pub(crate) heads: BTreeMap<(u32, String), String>,
        pub(crate) rows: BTreeMap<u32, Row>,
        pub(crate) last: u32,
        pub(crate) ranked: BTreeSet<u32>,
        pub(crate) ghosts: Vec<(u32, u32)>,
}

#[derive(Clone, Debug, PartialEq)]
pub(crate) enum What {
        Cell { row: u32, col: u32, from: (Option<String>, Vec<Mark>), to: (Option<String>, Vec<Mark>) },
        Style { row: u32, col: u32, name: String, from: Option<String>, to: Option<String> },
        Row { uid: u32, num: u32, from: Option<Row>, to: Option<Row> },
        Gap { row: Row },
        Page { names: Vec<String>, rows: Vec<Vec<Option<String>>>, kept: Option<Page> },
}

#[derive(Clone, Debug, PartialEq)]
pub(crate) struct Entry {
        pub(crate) nth: u32,
        pub(crate) page: u32,
        pub(crate) what: What,
}

#[derive(Clone, Debug, PartialEq, Default)]
pub(crate) struct Book {
        pub(crate) pages: Vec<Page>,
        pub(crate) meta: BTreeMap<String, String>,
        pub(crate) users: BTreeMap<String, [Vec<Entry>; 2]>,
        pub(crate) held: Vec<Entry>,
        pub(crate) nth: u32,
        pub(crate) uid: u32,
}

impl Row {
        pub(crate) fn fit(&self, page: &Page) -> Row {
                let is_on = |col: &u32| page.cols.iter().any(|it| it.0 == *col);
                let mut out = self.clone();
                out.cells.retain(|col, _| is_on(col));
                out.marks.retain(|col, _| is_on(col));
                out.styles.retain(|key, _| is_on(&key.0));
                out
        }
}

impl Page {
        pub(crate) fn col(&self, name: &str) -> Option<u32> {
                self.cols.iter().find(|it| it.1.eq_ignore_ascii_case(name)).map(|it| it.0)
        }
        pub(crate) fn stamped(&self, kinds: &[&str]) -> Vec<u32> {
                let kind = |col: &u32| self.heads.get(&(*col, "kind".into())).map_or("", |it| it.as_str());
                self.cols.iter().map(|it| it.0).filter(|it| kinds.contains(&kind(it))).collect()
        }
        pub(crate) fn name_of(&self, col: u32) -> &str {
                self.cols.iter().find(|it| it.0 == col).map_or("", |it| &it.1)
        }
        pub(crate) fn num_of(&self, row: u32) -> Option<u32> {
                self.rows.iter().find(|it| it.1.uid == row).map(|it| *it.0)
        }
        pub(crate) fn add(&mut self, row: Row) -> u32 {
                self.last += 1;
                self.rows.insert(self.last, row);
                self.last
        }
}

impl Book {
        pub(crate) fn id(&mut self) -> u32 {
                self.uid += 1;
                self.uid
        }
        pub(crate) fn weight(&self) -> usize {
                let row = |it: &Row| 8 + it.cells.values().map(|it| 2 + it.len()).sum::<usize>();
                self.pages.iter().flat_map(|it| it.rows.values()).map(row).sum()
        }
        pub(crate) fn at(&self, name: &str) -> Option<usize> {
                self.pages.iter().position(|it| it.name.eq_ignore_ascii_case(name))
        }
        pub(crate) fn log(&mut self, user: &str, page: u32, what: What) {
                let is_same = match &what {
                        What::Cell { from, to, .. } => from == to,
                        What::Style { from, to, .. } => from == to,
                        What::Row { from, to, .. } => from == to,
                        _ => false,
                };
                if user.is_empty() || is_same {
                        return;
                }
                let stacks = self.users.entry(user.into()).or_default();
                stacks[1].clear();
                stacks[0].push(Entry { nth: self.nth, page, what });
                let first = stacks[0][0].nth;
                if stacks[0].len() > _DEEP && first != self.nth {
                        stacks[0].retain(|it| it.nth != first);
                }
        }
}
