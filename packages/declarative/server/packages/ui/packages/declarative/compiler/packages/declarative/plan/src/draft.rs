use crate::path::{item_path, keys_under, kid_path, ordered, page_path, section_path};
use ai_ax_share::{Json, Tree};
use alloc::collections::{BTreeMap, BTreeSet};
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) type List = Vec<Rc<Json>>;

pub(crate) struct Draft<'a> {
        _base: &'a Tree,
        _made: BTreeMap<String, Option<Rc<Json>>>,
}

fn _within<'a, T>(tree: &'a BTreeMap<String, T>, head: &'a str) -> impl Iterator<Item = &'a String> {
        tree.range(String::from(head)..).map(|it| it.0).take_while(move |key| key.starts_with(head))
}

fn _number(key: &str, kind: &str) -> u32 {
        let id = key.rsplit('/').next().unwrap_or("");
        id.strip_prefix(kind).and_then(|it| it.parse().ok()).unwrap_or(0)
}

impl<'a> Draft<'a> {
        pub(crate) fn new(base: &'a Tree) -> Draft<'a> {
                Draft { _base: base, _made: BTreeMap::new() }
        }
        pub(crate) fn get(&self, path: &str) -> Option<&Rc<Json>> {
                self._made.get(path).map_or_else(|| self._base.get(path), Option::as_ref)
        }
        pub(crate) fn put(&mut self, path: String, value: Json) {
                self._made.insert(path, Some(Rc::new(value)));
        }
        fn _whole(&self, path: &str) -> BTreeSet<String> {
                let deep = format!("{path}/");
                let keys = _within(self._base, &deep).chain(_within(&self._made, &deep)).cloned();
                keys.chain([String::from(path)]).filter(|it| self.get(it).is_some()).collect()
        }
        pub(crate) fn cut(&mut self, path: &str) {
                self._whole(path).into_iter().for_each(|it| {
                        self._made.insert(it, None);
                });
        }
        pub(crate) fn copy(&mut self, from: &str, to: &str) {
                for key in self._whole(from) {
                        let value = self.get(&key).cloned();
                        self._made.insert(format!("{to}{}", &key[from.len()..]), value);
                }
        }
        fn _under(&self, head: &str) -> List {
                let keys: BTreeSet<String> =
                        keys_under(self._base, head).into_iter().chain(keys_under(&self._made, head)).collect();
                ordered(keys.iter().filter_map(|it| self.get(it).cloned()).collect())
        }
        pub(crate) fn pages(&self, parent: &str) -> List {
                self._under("pages/").into_iter().filter(|it| it.str("parent") == parent).collect()
        }
        pub(crate) fn sections(&self, page: &str) -> List {
                self._under(&section_path(page, ""))
        }
        pub(crate) fn items(&self, page: &str, sid: &str) -> List {
                self._under(&item_path(page, sid, ""))
        }
        pub(crate) fn kids(&self, page: &str, sid: &str, id: &str) -> List {
                self._under(&kid_path(page, sid, id, ""))
        }
        pub(crate) fn next_id(&self, page: &str, kind: &str) -> String {
                let head = format!("{}/", page_path(page));
                let live = _within(&self._made, &head).filter(|it| self._made[*it].is_some());
                let kept = _within(self._base, &head).filter(|it| !self._made.contains_key(*it));
                format!("{kind}{}", live.chain(kept).map(|it| _number(it, kind)).max().unwrap_or(0) + 1)
        }
        pub(crate) fn steps(self, say: Json) -> Vec<Json> {
                let is_new = |it: &(String, Option<Rc<Json>>)| self._base.get(&it.0) != it.1.as_ref();
                let changed: Vec<_> = self._made.into_iter().filter(is_new).collect();
                let (sets, dels): (Vec<_>, Vec<_>) = changed.into_iter().partition(|it| it.1.is_some());
                let dels = dels.into_iter().map(|it| [1u8.into(), it.0.into()].into());
                let set = |(key, value): (String, Option<Rc<Json>>)| {
                        [0u8.into(), [key.into(), value.map(Rc::unwrap_or_clone).unwrap_or_default()].into()].into()
                };
                dels.chain(sets.into_iter().map(set)).chain([[2u8.into(), say].into()]).collect()
        }
}
