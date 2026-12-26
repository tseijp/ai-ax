use crate::row::send;
use crate::snap::Snap;
use ai_ax_client_share_patch::Json;
use alloc::vec::Vec;

const _MOST: usize = 1000;

impl Snap<'_> {
        pub fn keeping(&self, rows: impl Iterator<Item = Json>) -> Json {
                let mut all = self.facts.part("keep").list().to_vec();
                for it in rows.filter(Json::is_true) {
                        all.retain(|had| *had != it);
                        all.push(it);
                }
                let cut = all.len().saturating_sub(_MOST);
                if all.is_empty() || self.is_whole() { Json::Null } else { all.split_off(cut).into() }
        }
        pub fn laned(&self, cols: Vec<Json>, rows: Vec<Json>) -> [(&'static str, Json); 2] {
                let Some(lane) = self.lane().filter(|it| !cols.contains(it.part("0"))) else {
                        return [("cols", cols.into()), ("rows", rows.into())];
                };
                let blank = |at: usize, row: &Json| row.list().get(at).cloned().unwrap_or("".into());
                let (size, more) = (cols.len(), lane.part("1"));
                let line = |it: Json| Json::List((0..size).map(|at| blank(at, &it)).chain([more.clone()]).collect());
                let rows: Vec<Json> = rows.into_iter().map(line).collect();
                [("cols", [&cols[..], &[lane.part("0").clone()]].concat().into()), ("rows", rows.into())]
        }
        pub fn cell(&self, row: &Json, col: &Json, text: Json, marks: Json) -> Json {
                let [id, page] = ["id", "page"].map(|it| (it, self.facts.part(it).clone()));
                send("cell", [id, page, ("row", row.clone()), ("col", col.clone()), ("text", text), ("marks", marks)])
        }
}
