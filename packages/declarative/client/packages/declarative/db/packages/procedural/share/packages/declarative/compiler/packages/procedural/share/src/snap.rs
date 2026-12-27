use ai_ax_client_share_patch::{Json, said};
use alloc::format;
use alloc::string::String;

pub const WIDE: f64 = 12.0;
pub const NONE: (f64, f64) = (-2.0, -1.0);

pub fn spot(row: &Json, col: &Json) -> String {
        format!("{}/{}", said(row), said(col))
}

pub struct Snap<'a> {
        pub facts: &'a Json,
        pub cols: &'a [Json],
        pub rows: &'a [Json],
}

pub struct Target<'a> {
        pub row: Json,
        pub col: &'a Json,
        pub index: usize,
}

fn _whole(value: f64) -> Option<usize> {
        (value >= 0.0).then_some(value as usize)
}

impl<'a> Snap<'a> {
        pub fn of(facts: &'a Json) -> Snap<'a> {
                Snap { facts, cols: facts.part("cols").list(), rows: facts.part("rows").list() }
        }
        pub fn num(&self, key: &str) -> f64 {
                self.facts.part(key).num().unwrap_or(0.0)
        }
        pub fn pair(&self, key: &str) -> Option<(f64, f64)> {
                let [slot, index, ..] = self.facts.part(key).list() else { return None };
                slot.num().zip(index.num())
        }
        pub fn sel(&self) -> Option<(f64, f64)> {
                self.pair("sel")
        }
        pub fn spot(&self) -> (f64, f64) {
                let menu = self.facts.part("menu");
                if menu.is_true() {
                        return (menu.part("slot").num().unwrap_or(NONE.0), menu.part("index").num().unwrap_or(NONE.1));
                }
                self.sel().unwrap_or(NONE)
        }
        pub fn col(&self, index: f64) -> Option<&'a Json> {
                self.cols.get(_whole(index)?)?.get("0")
        }
        pub fn row(&self, slot: f64) -> Option<&'a Json> {
                self.rows.get(_whole(slot)?)?.get("0").filter(|it| it.is_true())
        }
        pub fn index_of(&self, col: &Json) -> Option<f64> {
                self.cols.iter().position(|it| it.part("0") == col).map(|it| it as f64)
        }
        fn _held(&self, row: &Json, col: &Json, name: &str) -> Option<Json> {
                let held = self.facts.part("held").get(&spot(row, col))?.part(name);
                (*held != Json::Null).then(|| held.clone())
        }
        pub fn text(&self, slot: f64, col: &Json) -> Json {
                if let Some(text) = self.row(slot).and_then(|row| self._held(row, col, "text")) {
                        return text;
                }
                let head = self.facts.part("head").list().iter().position(|it| it == col);
                let row = _whole(slot).and_then(|it| self.rows.get(it));
                let found = head.zip(row).and_then(|(at, row)| row.list().get(at + 1));
                found.filter(|it| **it != Json::Null).cloned().unwrap_or("".into())
        }
        pub fn target(&self) -> Option<Target<'a>> {
                self.target_at(self.sel()?)
        }
        pub fn target_at(&self, (slot, index): (f64, f64)) -> Option<Target<'a>> {
                let row = if slot == -1.0 { 0.0.into() } else { self.row(slot)?.clone() };
                Some(Target { row, col: self.col(index)?, index: _whole(index)? })
        }
        pub fn said_at(&self, (slot, index): (f64, f64)) -> Json {
                let Some(col) = self.col(index) else { return "".into() };
                if slot == -1.0 { col.clone() } else { self.text(slot, col) }
        }
        pub fn said(&self) -> Json {
                self.sel().map_or("".into(), |it| self.said_at(it))
        }
        pub fn marks(&self) -> Json {
                self.sel().map_or([].into(), |it| self.marks_at(it))
        }
        pub fn marks_at(&self, at: (f64, f64)) -> Json {
                let Some(target) = self.target_at(at) else { return [].into() };
                let kept =
                        || self.facts.part("marks").get(&spot(&target.row, target.col)).cloned().unwrap_or([].into());
                self._held(&target.row, target.col, "marks").unwrap_or_else(kept)
        }
}
