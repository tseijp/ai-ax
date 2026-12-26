use crate::entry::Entry;
use crate::name::{ancestors, numbered};
use ai_ax_server_r2_share::{FILES, FOLDER, HIDDEN, Json, Tree};
use alloc::collections::BTreeSet;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

const _KEYS: [&str; 4] = ["pins", "undo", "redo", "storage"];

#[derive(Default)]
pub struct Shelf {
        _tree: Tree,
        _out: Vec<Json>,
        pub(crate) backs: Vec<(u32, Json)>,
        pub(crate) last: Json,
        pub(crate) is_full: bool,
}

pub(crate) fn key_of(id: &str) -> String {
        [FILES, id].concat()
}

impl Shelf {
        pub fn sync(&mut self, changes: &Json) {
                let is_own = |key: &str| key.starts_with(FILES) || _KEYS.contains(&key);
                for change in changes.list() {
                        let [Json::Text(key), value] = change.list() else { continue };
                        if *value == Json::Null {
                                self._tree.remove(&**key);
                        } else if is_own(key) {
                                self._tree.insert(String::from(&**key), Rc::new(value.clone()));
                        }
                }
        }
        pub fn is_listed(&self) -> bool {
                self.is_full
        }
        pub fn take(&mut self) -> Json {
                core::mem::take(&mut self._out).into()
        }
        pub(crate) fn get(&self, key: &str) -> &Json {
                self._tree.get(key).map_or(&Json::Null, |it| &**it)
        }
        pub fn set(&mut self, key: &str, value: Json) {
                if *self.get(key) == value {
                        return;
                }
                self._out.push([Json::word(key), value.clone()].into());
                self._tree.insert(key.into(), value.into());
        }
        pub(crate) fn cut(&mut self, key: &str) -> Option<Rc<Json>> {
                let gone = self._tree.remove(key)?;
                self._out.push([Json::word(key), Json::Null].into());
                Some(gone)
        }
        pub(crate) fn under(&self, id: &str) -> Vec<String> {
                let key = key_of(id);
                let (from, to) = ([&key, "/"].concat(), [&key, "0"].concat());
                let kids = self._tree.range(from..to).map(|it| it.0.clone());
                self._tree.contains_key(&key).then_some(key).into_iter().chain(kids).collect()
        }
        pub fn find(&self, id: &str) -> &Json {
                self.get(&key_of(id))
        }
        pub fn is_folder(&self, id: &str) -> bool {
                self.find(id).str("kind") == FOLDER
        }
        pub fn free(&self, name: &str, dir: &str) -> String {
                let is_free = |id: &String| self.under(id).is_empty();
                (0..).map(|at| numbered(name, dir, at)).find(is_free).unwrap_or_default()
        }
        pub(crate) fn dead(&self, alive: &BTreeSet<&str>) -> Vec<String> {
                let keys = self._tree.range(String::from(FILES)..).map(|it| it.0);
                let ids = keys.map_while(|key| Some((key, key.strip_prefix(FILES)?)));
                ids.filter(|it| !alive.contains(it.1)).map(|it| it.0.clone()).collect()
        }
        pub(crate) fn fit(&mut self, entry: &Entry) {
                if !entry.is(self.find(entry.id)) {
                        self.set(&key_of(entry.id), entry.json());
                }
        }
        pub fn missing(&self, id: &str) -> Vec<Json> {
                let is_lost = |dir: &&str| *self.find(dir) == Json::Null;
                ancestors(id).filter(is_lost).map(|dir| [dir, "/"].concat().into()).collect()
        }
        pub fn sites(&self, id: &str) -> Vec<Json> {
                let site = |key: String| Some(self.get(&key).get("site")?.text().unwrap_or("").into());
                let path = |site: String| [HIDDEN, "/", &site].concat().into();
                self.under(id).into_iter().filter_map(site).map(path).collect()
        }
}
