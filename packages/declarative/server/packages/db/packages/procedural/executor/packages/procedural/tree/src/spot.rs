use ai_ax_server_db_share::{Json, Text};
use alloc::collections::{BTreeMap, BTreeSet};
use alloc::vec::Vec;

#[derive(Clone)]
struct Spot {
        id: u32,
        num: f64,
        is_gone: bool,
}

#[derive(Clone, Default)]
pub(crate) struct Spots {
        _pages: BTreeMap<Text, Vec<Spot>>,
        _last: u32,
}

impl Spots {
        pub(crate) fn mark(&mut self, page: &Text, num: f64) -> u32 {
                let list = self._pages.entry(page.clone()).or_default();
                let end = list.partition_point(|it| it.num <= num);
                if let Some(it) = list[..end].last().filter(|it| it.num == num && !it.is_gone) {
                        return it.id;
                }
                self._last += 1;
                list.insert(end, Spot { id: self._last, num, is_gone: false });
                self._last
        }
        pub(crate) fn find(&self, page: &Text, id: u32) -> (Json, bool) {
                let found = self._pages.get(page).and_then(|list| list.iter().find(|it| it.id == id));
                found.map_or((Json::Null, true), |it| (it.num.into(), it.is_gone))
        }
        pub(crate) fn flip(&mut self, page: &Text, id: u32) {
                let Some(list) = self._pages.get_mut(page) else { return };
                let Some(at) = list.iter().position(|it| it.id == id) else { return };
                let step = if list[at].is_gone { 1.0 } else { -1.0 };
                list[at].is_gone = !list[at].is_gone;
                list[at + 1..].iter_mut().for_each(|it| it.num += step);
        }
        pub(crate) fn push(&mut self, page: &Text, at: f64) {
                let list = self._pages.get_mut(page).into_iter().flatten();
                list.filter(|it| it.num >= at).for_each(|it| it.num += 1.0);
        }
        pub(crate) fn rename(&mut self, old: &Text, new: &Text) {
                let list = self._pages.remove(old);
                list.into_iter().for_each(|it| _ = self._pages.insert(new.clone(), it));
        }
        pub(crate) fn drop(&mut self, page: &Text) {
                self._pages.remove(page);
        }
        pub(crate) fn keep(&mut self, ids: &BTreeSet<u32>) {
                self._pages.values_mut().for_each(|it| it.retain(|it| ids.contains(&it.id)));
                self._pages.retain(|_, it| !it.is_empty());
        }
}
