use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::{String, ToString};
use alloc::vec::Vec;
use core::cmp::Ordering;

#[derive(Clone, Debug)]
pub(crate) struct Col {
        pub(crate) name: String,
        pub(crate) width: Json,
        pub(crate) kind: Json,
        pub(crate) order: Option<f64>,
}

#[derive(Clone, Debug)]
pub(crate) struct Page {
        pub(crate) name: String,
        pub(crate) cols: Vec<Col>,
}

pub(crate) type Scope = Vec<Page>;

pub(crate) fn scope(rows: &Json) -> Scope {
        let mut out: Scope = Vec::new();
        for row in rows.list() {
                let [name, col, width, kind, order] = row.list() else { continue };
                let name = name.text().unwrap_or("");
                if out.last().is_none_or(|it| it.name != name) {
                        out.push(Page { name: name.to_string(), cols: Vec::new() });
                }
                let order = order.text().and_then(|it| it.parse().ok());
                let found = col.text().map(|it| Col {
                        name: it.to_string(),
                        width: width.clone(),
                        kind: kind.clone(),
                        order,
                });
                out.last_mut().into_iter().for_each(|it| it.cols.extend(found.clone()));
        }
        out
}

pub(crate) fn is_same(left: &str, right: &str) -> bool {
        left.eq_ignore_ascii_case(right)
}

pub(crate) fn page<'a>(scope: &'a Scope, name: &str) -> Result<&'a Page, String> {
        scope.iter().find(|it| is_same(&it.name, name)).ok_or_else(|| format!("no page: {name}"))
}

pub(crate) fn free(scope: &Scope, name: &str) -> Result<String, String> {
        page(scope, name).map_or(Ok(name.to_string()), |it| Err(format!("page exists: {}", it.name)))
}

pub(crate) fn typed(scope: &mut Scope, page: &str, col: &str, kind: Json) {
        let cols = scope.iter_mut().filter(|it| it.name == page).flat_map(|it| &mut it.cols);
        cols.filter(|it| it.name == col).for_each(|it| it.kind = kind.clone());
}

impl Col {
        pub(crate) fn plain(name: &str) -> Col {
                Col { name: name.into(), width: Json::Null, kind: Json::Null, order: None }
        }
}

impl Page {
        pub(crate) fn col(&self, name: &str) -> Result<&Col, String> {
                self.cols.iter().find(|it| is_same(&it.name, name)).ok_or_else(|| format!("no col: {name}"))
        }
        pub(crate) fn free(&self, name: &str) -> Result<String, String> {
                self.col(name).map_or(Ok(name.to_string()), |it| Err(format!("col exists: {}", it.name)))
        }
        pub(crate) fn names(&self) -> Vec<String> {
                self.cols.iter().map(|it| it.name.clone()).collect()
        }
        pub(crate) fn place(&self, at: usize) -> f64 {
                self.cols[at].order.unwrap_or(at as f64 + 1.0)
        }
        pub(crate) fn sorted(&self) -> Vec<&Col> {
                let mut found: Vec<usize> = (0..self.cols.len()).collect();
                let by = |left: &usize, right: &usize| self.place(*left).partial_cmp(&self.place(*right));
                found.sort_by(|left, right| by(left, right).unwrap_or(Ordering::Equal));
                found.into_iter().map(|at| &self.cols[at]).collect()
        }
}
