use crate::entry::{Entry, sizes_of};
use crate::name::{moved, repinned};
use crate::shelf::{Shelf, key_of};
use ai_ax_server_r2_share::Json;
use alloc::collections::BTreeSet;
use alloc::rc::Rc;
use alloc::vec::Vec;

impl Shelf {
        fn _pinned(&mut self, from: &str, to: Option<&str>) {
                let pins = repinned(self.get("pins"), from, to);
                if *self.get("pins") != Json::Null {
                        self.set("pins", pins);
                }
        }
        pub fn shift(&mut self, from: &str, to: &str) {
                let keys = self.under(from);
                let gone: Vec<Rc<Json>> = keys.iter().filter_map(|key| self.cut(key)).collect();
                for entry in gone {
                        let made = moved(&entry, from, to);
                        self.set(&key_of(made.str("id")), made);
                }
                self._pinned(from, Some(to));
        }
        pub fn purge(&mut self, id: &str) -> Json {
                let keys = self.under(id);
                let count = keys.iter().filter_map(|key| self.cut(key)).count();
                self._pinned(id, None);
                (count as f64).into()
        }
        fn _clean(&mut self, alive: &BTreeSet<&str>) {
                for key in self.dead(alive) {
                        self.cut(&key);
                }
                let mut pins = self.get("pins").list().to_vec();
                pins.retain(|it| it.text().is_some_and(|id| alive.contains(id)));
                self.set("pins", pins.into());
        }
        pub fn mirror(&mut self, found: &Json, is_full: bool) -> Json {
                let is_one = matches!(found.list(), [Json::Text(_), ..]);
                let rows = if is_one { core::slice::from_ref(found) } else { found.list() };
                let sizes = sizes_of(rows);
                let own: Vec<Entry> = rows.iter().filter_map(|it| Entry::of(it, &sizes)).collect();
                let mut alive: BTreeSet<&str> = own.iter().map(|it| it.id).collect();
                for folder in own.iter().flat_map(Entry::folders) {
                        let is_new = alive.insert(folder.id);
                        if is_new && (is_full || *self.find(folder.id) == Json::Null) {
                                self.fit(&folder);
                        }
                }
                own.iter().for_each(|it| self.fit(it));
                if is_full {
                        self.is_full = true;
                        self._clean(&alive);
                }
                own.first().filter(|_| is_one).map(|it| self.find(it.id).clone()).unwrap_or_default()
        }
}
