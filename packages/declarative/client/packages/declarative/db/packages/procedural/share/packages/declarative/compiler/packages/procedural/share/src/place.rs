use crate::snap::Snap;
use ai_ax_client_share_patch::Json;
use alloc::vec::Vec;

pub const FAR: f64 = 2_147_483_646.0;
pub const NEW: &str = "new";
pub const WAIT: &str = "wait";
pub const MADE: &str = "made";

const _BUFFER: f64 = 10.0;
const _HIDDEN: &str = "hidden";
const _ID: &str = "_id";

pub fn view_of(snap: &Snap) -> Json {
        let (look, by) = (snap.facts.part("look"), snap.sorted());
        let scan = snap._fields().iter().filter(|it| it.str("2") != _HIDDEN).map(|it| it.part("0").clone());
        Json::map([
                ("scan", scan.collect::<Vec<Json>>().into()),
                ("by", by.map_or(_ID.into(), |it| it.part("0").clone())),
                ("desc", snap._is_desc().into()),
                ("equal", snap._equal().cloned().unwrap_or_default()),
                ("search", look.part("search").clone()),
                ("keep", snap.facts.part("keep").clone()),
        ])
}

impl<'a> Snap<'a> {
        fn _fields(&self) -> &'a [Json] {
                let is_known = ["", self.facts.str("page")].contains(&self.facts.str("shown"));
                if is_known { self.facts.part("fields").list() } else { &[] }
        }
        fn _equal(&self) -> Option<&'a Json> {
                let equal = self.facts.part("look").part("equal");
                let is_col = |it: &Json| it.part("0") == equal.part("0");
                Some(equal).filter(|it| it.str("0") == _ID || self._fields().iter().any(is_col))
        }
        pub fn lane(&self) -> Option<&'a Json> {
                self._equal().filter(|it| it.str("0") != _ID && it.part("1").is_true())
        }
        pub fn sorted(&self) -> Option<&'a Json> {
                let (page, look) = (self.facts.part("page"), self.facts.part("look"));
                let is_on = *look.part("on") == Json::Null || look.part("on") == page;
                self._fields().iter().find(|it| is_on && it.part("0") == look.part("by"))
        }
        fn _is_desc(&self) -> bool {
                let look = self.facts.part("look");
                look.part("desc").is_true() && (self.sorted().is_some() || !look.part("by").is_true())
        }
        pub fn is_whole(&self) -> bool {
                self._equal().is_none() && !self.facts.part("look").part("search").is_true()
        }
        pub fn is_flat(&self) -> bool {
                self.is_whole() && self.sorted().is_none() && !self._is_desc()
        }
        pub fn key(&self) -> &'static str {
                if self.is_flat() { "top" } else { "skip" }
        }
        pub fn view_at(&self, place: Json, over: f64) -> Json {
                let [top, skip] = if self.is_flat() { [place, over.into()] } else { [0.0.into(), place] };
                view_of(self).with("top", top).with("skip", skip)
        }
        pub fn size(&self) -> f64 {
                self.num("tall") + _BUFFER
        }
        pub fn is_end(&self) -> bool {
                (self.rows.len() as f64) < self.size()
        }
        pub fn place(&self, slot: f64) -> f64 {
                let last = self.rows.len() as f64 - 1.0;
                if slot < 0.0 {
                        return -1.0;
                }
                if !self.is_flat() {
                        return self.num("from") + slot;
                }
                self.row(slot.min(last)).and_then(Json::num).unwrap_or(1.0) + (slot - last).max(0.0)
        }
        pub fn slot(&self, place: f64) -> f64 {
                if !self.is_flat() {
                        return place - self.num("from");
                }
                let found = self.rows.iter().position(|it| it.part("0").num() >= Some(place));
                let is_up = !self.facts.part("above").list().is_empty();
                if is_up && place < self.num("from") { -1.0 } else { found.unwrap_or(self.rows.len()) as f64 }
        }
        pub fn slot_at(&self, place: f64) -> Option<f64> {
                let (slot, last) = (self.slot(place), self.rows.len() as f64 - 1.0);
                if place < 0.0 {
                        return Some(-1.0);
                }
                let slot = if slot > last && self.is_end() { last } else { slot };
                (slot >= 0.0 && slot <= last).then_some(slot)
        }
        pub fn at(&self) -> Option<(f64, f64)> {
                self.pair("at")
        }
        pub fn aimed(&self, place: f64, index: f64, start: f64) -> Json {
                let is_here = |it: &&Json| it.part("0").num() == Some(place) && !self.is_flat();
                let held =
                        || ["at", "far"].map(|it| self.facts.part(it)).into_iter().find(is_here).map(|it| it.part("4"));
                let row = self.slot_at(place).and_then(|it| self.row(it)).or_else(held);
                let [col, row] = [self.col(index), row].map(|it| it.cloned().unwrap_or_default());
                [place.into(), index.into(), start.into(), col, row].into()
        }
        pub fn is_open(&self) -> bool {
                [NEW, WAIT].contains(&self.facts.part("at").str("5"))
        }
        pub fn opened(&self, index: f64, start: f64, kind: &'static str) -> Json {
                let col = self.col(index).cloned().unwrap_or_default();
                [(self.num("last") + 1.0).into(), index.into(), start.into(), col, Json::Null, kind.into()].into()
        }
        pub fn range(&self) -> Option<[(f64, f64); 2]> {
                let (at, far) = (self.at()?, self.pair("far")?);
                let low = |it: f64| it.max(if self.is_flat() { 1.0 } else { 0.0 });
                let [from, to] = [low(at.0.min(far.0)), at.0.max(far.0)];
                Some([(from, at.1.min(far.1)), (to, at.1.max(far.1))])
        }
}
