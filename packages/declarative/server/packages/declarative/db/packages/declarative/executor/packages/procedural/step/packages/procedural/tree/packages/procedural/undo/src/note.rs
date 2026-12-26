use crate::image::{apart, each, named, ranked, real, swap};
use crate::spot::Spots;
use ai_ax_server_db_share::Json;
use alloc::vec::Vec;
use core::ops::Range;

#[derive(Clone)]
pub(crate) struct Note {
        pub(crate) nth: u32,
        pub(crate) size: usize,
        pub(crate) key: Json,
        pub(crate) from: Json,
        pub(crate) to: Json,
}

impl Note {
        fn _is(&self, kind: &str) -> bool {
                self.key.str("0") == kind
        }
        fn _sides(&self, is_redo: bool) -> [&Json; 2] {
                if is_redo { [&self.from, &self.to] } else { [&self.to, &self.from] }
        }
        pub(crate) fn is_on(&self, page: &Json) -> bool {
                self.key.get("1") == Some(page)
        }
        fn _parts(&self) -> Range<usize> {
                match self.key.str("0") {
                        "col" | "fill" => 0..3,
                        "rows" => 1..2,
                        "block" | "paint" => 1..4,
                        _ => 0..0,
                }
        }
        fn _col(&self) -> usize {
                usize::from(self._is("block") || self._is("paint"))
        }
        fn _id(&self) -> f64 {
                self.key.part("2").num().unwrap_or(0.0)
        }
        pub(crate) fn ids(&self) -> Vec<u32> {
                let parts = self._parts();
                let sides = [&self.from, &self.to].into_iter().flat_map(|it| it.span(parts.start, parts.end));
                let nums = sides.flat_map(Json::list).filter_map(|it| it.list().first()?.num()).filter(|it| *it != 0.0);
                core::iter::once(self._id()).chain(nums).map(|it| it as u32).collect()
        }
        pub(crate) fn placed(&mut self, spots: &mut Spots) {
                let (page, parts) = (self.key.part("1").clone(), self._parts());
                let is_away = self._is("row") && !self.to.part("1").is_true();
                let mut mark = |it: f64| Some(spots.mark(&page, it, is_away).into());
                if let Some(Json::Num(num)) = self.key.at(2).filter(|it| it.is_true()) {
                        *num = mark(*num).unwrap_or(0.0);
                }
                [&mut self.from, &mut self.to].into_iter().for_each(|it| each(it, parts.clone(), &mut mark));
        }
        pub(crate) fn paged(&mut self, old: &Json, new: &Json) {
                swap(self.key.at(1), old, new);
        }
        pub(crate) fn named(&mut self, page: &Json, [old, new]: [&Json; 2]) {
                if !self.is_on(page) || self._is("page") {
                        return;
                }
                swap(self.key.at(3), old, new);
                let at = self._col();
                [&mut self.from, &mut self.to].into_iter().for_each(|it| named(it, [old, new], at));
        }
        fn _grown(&self, now: &[Json], then: &[Json]) -> Json {
                let is_back = then.len() > now.len();
                let (more, less) = if is_back { (then, now) } else { (now, then) };
                let kind = if is_back { "back" } else { "lost" };
                [kind.into(), self.key.part("1").clone(), apart(more, less).into()].into()
        }
        fn _moved(&self, row: &Json, now: &Json, then: &Json) -> Json {
                let is_back = if self._is("row") { then.part("1").is_true() } else { *then != Json::Null };
                let side = if is_back { "back" } else { "lost" };
                let (kind, rows) = match self.key.str("0") {
                        "gap" => ("turn", self._id().into()),
                        "row" => (side, [[row.clone()].into()].into()),
                        "rows" => (side, if is_back { then } else { now }.part("1").clone()),
                        "block" => return self._grown(now.part("1").list(), then.part("1").list()),
                        _ => (side, Json::Null),
                };
                [kind.into(), self.key.part("1").clone(), rows].into()
        }
        fn _lead(&self, rest: &mut [Note], [now, then]: [&Json; 2], spots: &mut Spots) {
                let (page, col) = (self.key.part("1"), self.key.part("3"));
                let to = match self.key.str("0") {
                        "title" => then.clone(),
                        "page" if *then != Json::Null => real(page),
                        _ => page.clone(),
                };
                spots.rename(page, &to);
                let [old, new] = match self.key.str("0") {
                        "name" => [now.clone(), then.clone()],
                        "col" if *then != Json::Null => [col.clone(), real(col)],
                        _ => [Json::Null, Json::Null],
                };
                rest.iter_mut().filter(|_| to != *page).for_each(|it| it.paged(page, &to));
                rest.iter_mut().filter(|_| old != new).for_each(|it| it.named(page, [&old, &new]));
        }
        fn _side(&self, side: &Json, spots: &mut Spots) -> Json {
                let (parts, mut out) = (self._parts(), side.clone());
                if !parts.is_empty() {
                        let nums = spots.nums(self.key.part("1"), self._is("rows") || self._is("block"));
                        each(&mut out, parts, &mut |it| nums.get(&(it as u32)).copied());
                }
                ranked(&mut out, self._col());
                out
        }
        pub(crate) fn shown(&self, rest: &mut [Note], is_redo: bool, spots: &mut Spots) -> Json {
                let [now, then] = self._sides(is_redo).map(|it| self._side(it, spots));
                let (mut key, mut lost) = (self.key.list().to_vec(), Json::Null);
                if self._id() > 0.0 {
                        let (num, is_gone) = spots.find(&key[1], self._id() as u32);
                        key[2] = if is_gone && !self._is("gap") { Json::Null } else { num.into() };
                        key.extend(self._is("gap").then(|| self._id().into()));
                }
                let name = ["page", "col"].iter().position(|it| self._is(it)).filter(|_| then != Json::Null);
                if let Some(it) = name.and_then(|it| key.get_mut(it * 2 + 1)) {
                        lost = core::mem::replace(it, real(it));
                }
                spots.slide(&self._moved(&key[2.min(key.len() - 1)], &now, &then));
                self._lead(rest, [&now, &then], spots);
                Json::map([("key", key.into()), ("from", now), ("to", then), ("lost", lost)])
        }
}
