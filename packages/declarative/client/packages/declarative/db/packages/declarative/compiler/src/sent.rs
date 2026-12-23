use crate::row::{one, send};
use crate::snap::Snap;
use ai_ax_client_share::{Json, said};
use alloc::vec::Vec;

impl Snap<'_> {
        pub(crate) fn cell(&self, row: &Json, col: &Json, text: Json, marks: Json) -> Json {
                let [id, page] = ["id", "page"].map(|it| (it, self.facts.part(it).clone()));
                send("cell", [id, page, ("row", row.clone()), ("col", col.clone()), ("text", text), ("marks", marks)])
        }
        pub(crate) fn written(&self, (slot, index): (f64, f64), text: Json, marks: Json) -> Vec<Json> {
                let found = self.row(slot).zip(self.col(index));
                found.map(|(row, col)| self.cell(row, col, text, marks)).into_iter().collect()
        }
        pub(crate) fn styled(&self, row: &Json, index: f64, name: &Json, value: Json) -> Vec<Json> {
                let Some(col) = self.col(index) else { return Vec::new() };
                let [id, page] = ["id", "page"].map(|it| (it, self.facts.part(it).clone()));
                let [row, col] = [("row", row.clone()), ("col", col.clone())];
                one(send("style", [id, page, row, col, ("name", name.clone()), ("value", value)]))
        }
        pub(crate) fn committed(&self) -> Vec<Json> {
                let edit = self.facts.part("edit");
                let (text, marks) = (edit.part("text"), edit.part("marks"));
                let Some(target) = self.target().filter(|_| edit.is_true()) else { return Vec::new() };
                if target.row == Json::Num(0.0) {
                        let page = ("page", self.facts.part("page").clone());
                        let named = || send("col.name", [page, ("col", target.col.clone()), ("name", text.clone())]);
                        return (text != target.col).then(named).into_iter().collect();
                }
                let is_same = said(text) == said(&self.said()) && *marks == self.marks();
                if is_same { Vec::new() } else { one(self.cell(&target.row, target.col, text.clone(), marks.clone())) }
        }
}
