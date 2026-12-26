use ai_ax_server_db_share::{Json, Text};
use alloc::collections::{BTreeMap, BTreeSet};
use alloc::vec::Vec;

#[derive(Clone)]
struct Spot {
        id: u32,
        num: f64,
        is_gone: bool,
        is_away: bool,
}

const _SLACK: usize = 1 << 14;

#[derive(Clone, Default)]
pub(crate) struct Spots {
        _pages: BTreeMap<Text, Vec<Spot>>,
        _last: u32,
        _kept: usize,
}

impl Spots {
        pub(crate) fn mark(&mut self, page: &Json, num: f64, is_away: bool) -> u32 {
                let Json::Text(page) = page else { return 0 };
                let list = self._pages.entry(page.clone()).or_default();
                let end = list.partition_point(|it| it.num <= num);
                if let Some(it) = list[..end].last_mut().filter(|it| it.num == num && !it.is_gone) {
                        it.is_away = is_away;
                        return it.id;
                }
                self._last += 1;
                list.insert(end, Spot { id: self._last, num, is_gone: false, is_away });
                self._last
        }
        fn _on(&mut self, page: &Json) -> &mut [Spot] {
                page.text().and_then(|it| self._pages.get_mut(it)).map_or(&mut [], |it| &mut it[..])
        }
        pub(crate) fn find(&mut self, page: &Json, id: u32) -> (f64, bool) {
                self._on(page).iter().find(|it| it.id == id).map_or((0.0, true), |it| (it.num, it.is_gone))
        }
        pub(crate) fn nums(&mut self, page: &Json, is_all: bool) -> BTreeMap<u32, f64> {
                self._on(page)
                        .iter()
                        .filter(|it| !it.is_gone && (is_all || !it.is_away))
                        .map(|it| (it.id, it.num))
                        .collect()
        }
        fn _flip(&mut self, page: &Json, id: u32) {
                let list = self._on(page);
                let Some(at) = list.iter().position(|it| it.id == id) else { return };
                let step = if list[at].is_gone { 1.0 } else { -1.0 };
                list[at].is_gone = !list[at].is_gone;
                list[at + 1..].iter_mut().for_each(|it| it.num += step);
        }
        pub(crate) fn slide(&mut self, args: &Json) {
                let [kind, page, at, ..] = args.list() else { return };
                let num = at.num().unwrap_or(0.0);
                let is_away = kind.text() == Some("lost");
                match kind.text().unwrap_or("") {
                        "row" => self._on(page).iter_mut().filter(|it| it.num >= num).for_each(|it| it.num += 1.0),
                        "turn" => self._flip(page, num as u32),
                        "lost" | "back" => {
                                let ids: BTreeSet<u32> = at.list().iter().filter_map(_first).collect();
                                let hit = self
                                        ._on(page)
                                        .iter_mut()
                                        .filter(|it| !it.is_gone && ids.contains(&(it.num as u32)));
                                hit.for_each(|it| it.is_away = is_away);
                        }
                        _ => {}
                }
        }
        pub(crate) fn rename(&mut self, old: &Json, new: &Json) {
                let (Json::Text(old), Json::Text(new)) = (old, new) else { return };
                let list = self._pages.remove(old);
                list.into_iter().for_each(|it| _ = self._pages.insert(new.clone(), it));
        }
        pub(crate) fn dump(&self, ids: &BTreeSet<u32>) -> Json {
                let flat = |it: &Spot| [it.id.into(), it.num.into(), it.is_gone.into(), it.is_away.into()];
                let page = |(name, list): (&Text, &Vec<Spot>)| {
                        let own = list.iter().filter(|it| ids.contains(&it.id)).flat_map(flat);
                        [Json::Text(name.clone()), own.collect::<Vec<Json>>().into()].into()
                };
                [self._last.into(), self._pages.iter().map(page).collect::<Vec<Json>>().into()].into()
        }
        pub(crate) fn load(given: &Json) -> Self {
                let spot = |[id, num, is_gone, is_away]: &[Json; 4]| Spot {
                        id: id.num().unwrap_or(0.0) as u32,
                        num: num.num().unwrap_or(0.0),
                        is_gone: is_gone.is_true(),
                        is_away: is_away.is_true(),
                };
                let page = |it: &Json| {
                        let [Json::Text(name), list] = it.list() else { return None };
                        Some((name.clone(), list.list().as_chunks::<4>().0.iter().map(spot).collect()))
                };
                let last = given.part("0").num().unwrap_or(0.0) as u32;
                Self { _pages: given.part("1").list().iter().filter_map(page).collect(), _last: last, _kept: 0 }
        }
        fn _count(&self) -> usize {
                self._pages.values().map(Vec::len).sum()
        }
        pub(crate) fn is_wide(&self) -> bool {
                self._count() > self._kept * 2 + _SLACK
        }
        pub(crate) fn keep(&mut self, ids: &BTreeSet<u32>) {
                self._pages.values_mut().for_each(|it| it.retain(|it| ids.contains(&it.id)));
                self._pages.retain(|_, it| !it.is_empty());
                self._kept = self._count();
        }
}

fn _first(row: &Json) -> Option<u32> {
        row.list().first().and_then(Json::num).map(|it| it as u32)
}
