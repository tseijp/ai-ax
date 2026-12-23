use crate::laid::spot;
use ai_ax_client_share::Json;
use alloc::vec::Vec;

pub(crate) const NONE: (f64, f64) = (-2.0, -1.0);

pub(crate) struct Snap<'a> {
        pub(crate) facts: &'a Json,
        pub(crate) cols: &'a [Json],
        pub(crate) rows: &'a [Json],
}

pub(crate) struct Target<'a> {
        pub(crate) row: Json,
        pub(crate) col: &'a Json,
        pub(crate) index: usize,
}

fn _pair(value: &Json) -> Option<(f64, f64)> {
        let [slot, index] = value.list() else { return None };
        slot.num().zip(index.num())
}

fn _whole(value: f64) -> Option<usize> {
        (value >= 0.0).then_some(value as usize)
}

impl<'a> Snap<'a> {
        pub(crate) fn of(facts: &'a Json) -> Snap<'a> {
                Snap { facts, cols: facts.part("cols").list(), rows: facts.part("rows").list() }
        }
        pub(crate) fn num(&self, key: &str) -> f64 {
                self.facts.part(key).num().unwrap_or(0.0)
        }
        pub(crate) fn sel(&self) -> Option<(f64, f64)> {
                _pair(self.facts.part("sel"))
        }
        pub(crate) fn spot(&self) -> (f64, f64) {
                let menu = self.facts.part("menu");
                if menu.is_true() {
                        return (menu.part("slot").num().unwrap_or(NONE.0), menu.part("index").num().unwrap_or(NONE.1));
                }
                self.sel().unwrap_or(NONE)
        }
        pub(crate) fn col(&self, index: f64) -> Option<&'a Json> {
                self.cols.get(_whole(index)?)?.get("0")
        }
        pub(crate) fn row(&self, slot: f64) -> Option<&'a Json> {
                self.rows.get(_whole(slot)?)?.get("0").filter(|it| it.is_true())
        }
        fn _held(&self, row: &Json, col: &Json, name: &str) -> Option<Json> {
                let held = self.facts.part("held").get(&spot(row, col))?.part(name);
                (*held != Json::Null).then(|| held.clone())
        }
        pub(crate) fn lefts(&self) -> Vec<f64> {
                self.facts.part("lefts").list().iter().filter_map(Json::num).collect()
        }
        pub(crate) fn text(&self, slot: f64, col: &Json) -> Json {
                if let Some(text) = self.row(slot).and_then(|row| self._held(row, col, "text")) {
                        return text;
                }
                let head = self.facts.part("head").list().iter().position(|it| it == col);
                let row = _whole(slot).and_then(|it| self.rows.get(it));
                let found = head.zip(row).and_then(|(at, row)| row.list().get(at + 1));
                found.filter(|it| **it != Json::Null).cloned().unwrap_or("".into())
        }
        pub(crate) fn target(&self) -> Option<Target<'a>> {
                let (slot, index) = self.sel()?;
                let row = if slot == -1.0 { 0.0.into() } else { self.row(slot)?.clone() };
                Some(Target { row, col: self.col(index)?, index: _whole(index)? })
        }
        pub(crate) fn said_at(&self, (slot, index): (f64, f64)) -> Json {
                let Some(col) = self.col(index) else { return "".into() };
                if slot == -1.0 { col.clone() } else { self.text(slot, col) }
        }
        pub(crate) fn said(&self) -> Json {
                self.sel().map_or("".into(), |it| self.said_at(it))
        }
        pub(crate) fn marks(&self) -> Json {
                let Some(target) = self.target() else { return [].into() };
                let kept = || self.facts.part("marks").get(&spot(&target.row, target.col)).cloned().unwrap_or([].into());
                self._held(&target.row, target.col, "marks").unwrap_or_else(kept)
        }
}
