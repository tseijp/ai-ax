use crate::diff::{changed, is_of, is_under, keyed, order, placed, strings};
use crate::step::{Ops, Rule, Step, View, held, undo};
use ai_ax_server_db_share::Json;
use alloc::collections::BTreeMap;
use alloc::string::String;
use alloc::vec::Vec;
use core::cmp::Ordering;

#[derive(Default)]
pub struct Views {
        _views: BTreeMap<String, View>,
        _ops: Ops,
        _out: Vec<Json>,
        _steps: Vec<Step>,
        _from: usize,
}

const _ALL: &str = "*";

impl Views {
        pub fn keep(&mut self, name: &str, args: &[Json]) {
                let [tags, head, query, on] = args else { return };
                let rule = Rule {
                        tags: strings(tags),
                        head: head.clone(),
                        query: [&["sql".into()], query.list()].concat().into(),
                        on: on.text().unwrap_or("").into(),
                        is_keyed: *on == true.into(),
                };
                self._ruled(name, rule);
        }
        fn _ruled(&mut self, name: &str, rule: Rule) {
                let old = self._views.get_mut(name).map(|it| core::mem::take(&mut it.rule));
                self._steps.push(Step::Rule(name.into(), old));
                self._views.entry(name.into()).or_default().rule = rule;
        }
        pub fn settle(&mut self) {
                self._steps.clear();
                self._from = self._out.len();
        }
        pub fn back(&mut self) {
                while let Some(step) = self._steps.pop() {
                        undo(&mut self._views, &mut self._ops, step);
                }
                self._out.truncate(self._from);
        }
        pub fn query(&self, name: &str) -> Json {
                let Some(rule) = self._views.get(name).map(|it| &it.rule) else { return Json::Null };
                self._views.get(&rule.on).map_or_else(|| rule.query.clone(), |it| held(&rule.query, &it.rows))
        }
        pub fn show(&mut self, name: &str, rows: Vec<Json>) {
                if !self._views.contains_key(name) {
                        self._ruled(name, Rule::default());
                }
                let view = self._views.entry(name.into()).or_default();
                let head = Some(view.rule.head.clone()).filter(|it| *it != Json::Null);
                let rows: Vec<Json> = head.into_iter().chain(rows).collect();
                let diff = if view.rule.is_keyed { keyed } else { placed };
                self._out.extend(diff(name, &view.rows, &rows));
                self._steps.push(Step::Rows(name.into(), core::mem::replace(&mut view.rows, rows)));
        }
        fn _tagged(&self, tag: &Json) -> Vec<String> {
                let is_hit = |it: &View| it.rule.tags.iter().any(|it| Some(it.as_str()) == tag.text());
                self._views.iter().filter(|it| is_hit(it.1)).map(|it| it.0.clone()).collect()
        }
        pub fn set(&mut self, args: &Json) {
                let [tag, id, col, value] = args.list() else { return };
                for name in self._tagged(tag) {
                        let view = self._views.entry(name.clone()).or_default();
                        let spot = view.rule.head.list().iter().position(|it| it == col);
                        let at = view.rows.iter().position(|it| is_of(it, Some(id)));
                        let (Some(spot), Some(at)) = (spot, at) else { continue };
                        let Some(cell) = view.rows[at].at(spot).filter(|it| *it != value) else { continue };
                        let old = core::mem::replace(cell, value.clone());
                        self._out.push(changed(&name, at, view.rows.get(at)));
                        self._steps.push(Step::Cell(name, [at, spot], old));
                }
        }
        pub fn splice(&mut self, args: &Json) {
                let [tag, key, rows] = args.list() else { return };
                for name in self._tagged(tag) {
                        let view = &self._views[&name];
                        let is_on = |it: &View| it.rows.iter().any(|row| is_of(row, key.list().first()));
                        if !self._views.get(&view.rule.on).is_some_and(is_on) {
                                continue;
                        }
                        let from = view.rows.partition_point(|it| order(it, key) == Ordering::Less);
                        let size = view.rows[from..].partition_point(|it| order(it, key) == Ordering::Equal);
                        if view.rows[from..from + size] == *rows.list() {
                                continue;
                        }
                        self.show(&name, [&view.rows[..from], rows.list(), &view.rows[from + size..]].concat());
                }
        }
        pub fn touched(&self, tags: &Json) -> Vec<String> {
                let tags = strings(tags);
                let is_all = tags.iter().any(|it| it == _ALL);
                let is_hit =
                        |it: &Rule| it.query != Json::Null && (is_all || it.tags.iter().any(|tag| tags.contains(tag)));
                let mut names: Vec<&String> =
                        self._views.iter().filter(|it| is_hit(&it.1.rule)).map(|it| it.0).collect();
                names.sort_by_key(|it| self._views[*it].rule.on.is_empty());
                names.into_iter().cloned().collect()
        }
        pub fn track(&mut self, id: &str, op: Option<Json>) {
                let old = self._ops.remove(id);
                self._steps.push(Step::Op(id.into(), old));
                op.into_iter().for_each(|it| _ = self._ops.insert(id.into(), it));
        }
        pub(crate) fn tell(&mut self, row: Json) {
                self._out.push(row);
        }
        pub fn tracked(&self) -> &Ops {
                &self._ops
        }
        pub fn drop(&mut self, id: &str) {
                self.track(id, None);
                let gone: Vec<String> = self._views.keys().filter(|it| is_under(it, id)).cloned().collect();
                for name in gone {
                        let is_keyed = self._views[&name].rule.is_keyed;
                        self._ruled(&name, Rule { is_keyed, ..Rule::default() });
                        self.show(&name, Vec::new());
                        self._views.remove(&name);
                }
        }
        pub fn take(&mut self) -> Json {
                Json::List(core::mem::take(&mut self._out))
        }
}
