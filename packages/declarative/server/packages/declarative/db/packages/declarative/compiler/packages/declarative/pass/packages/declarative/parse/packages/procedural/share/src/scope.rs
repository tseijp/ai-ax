use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::{String, ToString};
use alloc::vec::Vec;
use core::cmp::Ordering;

const _SHOWN: usize = 20;

#[derive(Clone, Debug)]
pub struct Col {
        pub name: String,
        pub width: Json,
        pub kind: Json,
        pub order: Option<f64>,
}

#[derive(Clone, Debug)]
pub struct Page {
        pub name: String,
        pub cols: Vec<Col>,
}

pub type Scope = Vec<Page>;

pub fn scope(rows: &Json) -> Scope {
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

pub fn is_same(left: &str, right: &str) -> bool {
        left.eq_ignore_ascii_case(right)
}

fn _known<'a>(kind: &str, names: impl Iterator<Item = &'a String>) -> String {
        let names: Vec<&str> = names.map(String::as_str).collect();
        let more = if names.len() > _SHOWN { format!(", … +{}", names.len() - _SHOWN) } else { String::new() };
        format!(" ({kind}: {}{more})", names[..names.len().min(_SHOWN)].join(", "))
}

pub fn page<'a>(scope: &'a Scope, name: &str) -> Result<&'a Page, String> {
        let lost = || format!("no page: {name}{}", _known("pages", scope.iter().map(|it| &it.name)));
        scope.iter().find(|it| is_same(&it.name, name)).ok_or_else(lost)
}

pub fn free(scope: &Scope, name: &str) -> Result<String, String> {
        page(scope, name).map_or(Ok(name.to_string()), |it| Err(format!("page exists: {}", it.name)))
}

fn _spare<'a>([name, own]: [&str; 2], used: impl Iterator<Item = &'a String> + Clone) -> String {
        let made = |at: usize| if at < 2 { name.into() } else { format!("{name} {at}") };
        let is_free = |it: &String| !used.clone().any(|name| is_same(name, it) && !is_same(name, own));
        (1..).map(made).find(is_free).unwrap_or_default()
}

pub fn spare(scope: &Scope, name: &str, own: &str) -> String {
        _spare([name, own], scope.iter().map(|it| &it.name))
}

pub fn typed(scope: &mut Scope, page: &str, [col, name]: [&str; 2], value: &Json) {
        let cols = scope.iter_mut().filter(|it| it.name == page).flat_map(|it| &mut it.cols);
        for it in cols.filter(|it| it.name == col) {
                match name {
                        "kind" => it.kind.clone_from(value),
                        "order" => it.order = value.text().and_then(|it| it.parse().ok()).or(value.num()),
                        _ => {}
                }
        }
}

impl Col {
        pub fn plain(name: &str) -> Col {
                Col { name: name.into(), width: Json::Null, kind: Json::Null, order: None }
        }
}

impl Page {
        pub fn col(&self, name: &str) -> Result<&Col, String> {
                let lost = || format!("no col: {name}{}", _known("cols", self.cols.iter().map(|it| &it.name)));
                self.cols.iter().find(|it| is_same(&it.name, name)).ok_or_else(lost)
        }
        pub fn free(&self, name: &str) -> Result<String, String> {
                self.col(name).map_or(Ok(name.to_string()), |it| Err(format!("col exists: {}", it.name)))
        }
        pub fn spare(&self, name: &str, own: &str) -> String {
                _spare([name, own], self.cols.iter().map(|it| &it.name))
        }
        pub fn names(&self) -> Vec<String> {
                self.cols.iter().map(|it| it.name.clone()).collect()
        }
        pub fn place(&self, at: usize) -> f64 {
                self.cols[at].order.unwrap_or(at as f64 + 1.0)
        }
        pub fn sorted(&self) -> Vec<&Col> {
                let mut found: Vec<usize> = (0..self.cols.len()).collect();
                let by = |left: &usize, right: &usize| self.place(*left).partial_cmp(&self.place(*right));
                found.sort_by(|left, right| by(left, right).unwrap_or(Ordering::Equal));
                found.into_iter().map(|at| &self.cols[at]).collect()
        }
}
