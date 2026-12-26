use ai_ax_client_db_share_compiler_share::{Json, Snap};
use alloc::vec::Vec;

pub(crate) fn clip(text: Json) -> Json {
        ["clip".into(), text].into()
}

pub(crate) fn written(snap: &Snap, (slot, index): (f64, f64), text: Json, marks: Json) -> Vec<Json> {
        let found = snap.row(slot).zip(snap.col(index));
        found.map(|(row, col)| snap.cell(row, col, text, marks)).into_iter().collect()
}
