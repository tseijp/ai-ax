use crate::path::{item_path, keys_under, kid_path, ordered, page_path, section_path};
use ai_ax_share_engine_port::{Json, Text, Tree};
use alloc::collections::{BTreeMap, BTreeSet};
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

pub type List = Vec<Rc<Json>>;

pub struct Draft<'a> {
        _base: &'a Tree,
        _made: BTreeMap<String, Option<Rc<Json>>>,
        _moved: Vec<Json>,
}

pub fn bare(item: &Json, keys: &[&str]) -> Json {
        let Json::Map(parts) = item else { return Json::Map(Vec::new()) };
        Json::Map(parts.iter().filter(|it| !keys.contains(&&*it.0)).cloned().collect())
}

fn _within<'a, T>(tree: &'a BTreeMap<String, T>, head: &'a str) -> impl Iterator<Item = &'a String> {
        tree.range(String::from(head)..).map(|it| it.0).take_while(move |key| key.starts_with(head))
}

impl<'a> Draft<'a> {
        pub fn new(base: &'a Tree) -> Draft<'a> {
                Draft { _base: base, _made: BTreeMap::new(), _moved: Vec::new() }
        }
        pub fn get(&self, path: &str) -> Option<&Rc<Json>> {
                self._made.get(path).map_or_else(|| self._base.get(path), Option::as_ref)
        }
        pub fn was(&self, path: &str) -> Option<&Rc<Json>> {
                self.get(path).or_else(|| self._base.get(path))
        }
        pub fn put(&mut self, path: String, value: Json) {
                self._made.insert(path, Some(Rc::new(value)));
        }
        pub fn whole(&self, path: &str) -> BTreeSet<String> {
                let deep = format!("{path}/");
                let keys = _within(self._base, &deep).chain(_within(&self._made, &deep)).cloned();
                keys.chain([String::from(path)]).filter(|it| self.get(it).is_some()).collect()
        }
        pub fn cut(&mut self, path: &str) {
                self._made.extend(self.whole(path).into_iter().map(|it| (it, None)));
        }
        pub fn copy(&mut self, from: &str, to: &str) {
                for key in self.whole(from) {
                        let value = self.get(&key).cloned();
                        self._made.insert(format!("{to}{}", &key[from.len()..]), value);
                }
        }
        pub fn shift(&mut self, from: String, to: Option<String>) {
                self._moved.push([from.into(), to.map_or(Json::Null, Json::from)].into());
        }
        fn _under(&self, head: &str) -> List {
                let keys: BTreeSet<String> =
                        keys_under(self._base, head).into_iter().chain(keys_under(&self._made, head)).collect();
                ordered(keys.iter().filter_map(|it| self.get(it).cloned()).collect())
        }
        pub fn pages(&self, parent: &str) -> List {
                self._under("pages/").into_iter().filter(|it| it.str("parent") == parent).collect()
        }
        pub fn names(&self) -> Vec<String> {
                self._under("pages/").into_iter().map(|it| it.str("id").into()).collect()
        }
        pub fn sections(&self, page: &str) -> List {
                self._under(&section_path(page, ""))
        }
        pub fn items(&self, page: &str, sid: &str) -> List {
                self._under(&item_path(page, sid, ""))
        }
        pub fn kids(&self, page: &str, sid: &str, id: &str) -> List {
                self._under(&kid_path(page, sid, id, ""))
        }
        // @NOTE id の番号は page ごとに増えるだけで、削除した item の番号を再利用しない。undo log が古い id を参照していても、後から置いた別の item に一致しない
        pub fn next_id(&mut self, page: &str, kind: &str) -> String {
                let own = page_path(page);
                let number = |it: &String| it.rsplit('/').next().and_then(|id| id.strip_prefix(kind)?.parse().ok());
                let used: u32 = self.whole(&own).iter().filter_map(number).max().unwrap_or(0);
                let entry = self.get(&own).map(|it| Json::clone(it)).unwrap_or_default();
                let seq = entry.part("seq").clone();
                let next = used.max(seq.part(kind).num().unwrap_or(0.0) as u32) + 1;
                let head =
                        (entry != Json::Null).then(|| entry.with("seq", seq.with(String::from(kind), f64::from(next))));
                self._made.extend(head.map(|it| (own, Some(Rc::new(it)))));
                format!("{kind}{next}")
        }
        fn _log(&self, changed: &[(String, Option<Rc<Json>>)], head: &str) -> Option<Json> {
                let seen = |it: Option<&Rc<Json>>| match it.map(|it| &**it) {
                        Some(it @ Json::Map(_)) => bare(it, &["open", "seq"]),
                        it => it.cloned().unwrap_or_default(),
                };
                let own = changed.iter().filter(|it| it.0.starts_with(head));
                let pair = |it: &(String, Option<Rc<Json>>)| {
                        let sides = [seen(self._base.get(&it.0)), seen(it.1.as_ref())];
                        (sides[0] != sides[1]).then(|| sides.map(|side| (Text::from(it.0.clone()), side)))
                };
                let (from, to): (Vec<_>, Vec<_>) = own.filter_map(pair).map(|[from, to]| (from, to)).unzip();
                (!to.is_empty()).then(|| [5u8.into(), [Json::Map(from), Json::Map(to)].into()].into())
        }
        pub fn steps(mut self, say: Json, head: &str) -> Vec<Json> {
                let base = self._base;
                let is_new = |it: &(String, Option<Rc<Json>>)| base.get(&it.0) != it.1.as_ref();
                let changed: Vec<_> = core::mem::take(&mut self._made).into_iter().filter(is_new).collect();
                let log = self._log(&changed, head);
                let moved = core::mem::take(&mut self._moved);
                let shift = (!moved.is_empty()).then(|| [2u8.into(), moved.into()].into());
                let (sets, dels): (Vec<_>, Vec<_>) = changed.into_iter().partition(|it| it.1.is_some());
                let dels = dels.into_iter().map(|it| [1u8.into(), it.0.into()].into());
                let set = |(key, value): (String, Option<Rc<Json>>)| {
                        [0u8.into(), [key.into(), value.map(Rc::unwrap_or_clone).unwrap_or_default()].into()].into()
                };
                shift.into_iter()
                        .chain(dels)
                        .chain(sets.into_iter().map(set))
                        .chain(log)
                        .chain([[3u8.into(), say].into()])
                        .collect()
        }
}
