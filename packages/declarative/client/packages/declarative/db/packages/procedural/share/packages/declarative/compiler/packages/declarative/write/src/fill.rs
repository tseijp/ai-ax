use crate::paste::paste;
use crate::span::{Span, filled, gripped, viewed};
use ai_ax_client_db_share_compiler_share::{Json, NEW, Snap, from_cell, one, said, send, shut, spot, state};
use alloc::format;
use alloc::vec::Vec;

const _STYLES: [&str; 2] = ["fill", "align"];

fn _worn(snap: &Snap, at: (f64, f64)) -> Vec<Json> {
        let on = snap.target_at(at).map_or("".into(), |it| spot(&it.row, it.col));
        let styles = snap.facts.part("styles");
        let style = |name: &str| Some([Json::word(name), styles.get(&format!("{on}/{name}"))?.clone()].into());
        [snap.marks_at(at).list(), &_STYLES.into_iter().filter_map(style).collect::<Vec<Json>>()].concat()
}

fn _laid(worn: &[Json], line: usize, wide: usize) -> Vec<Json> {
        let look =
                |it: &Json, index: usize| [&[(line as f64).into(), (index as f64).into()], it.list()].concat().into();
        (0..wide).flat_map(|index| worn.iter().map(move |it| look(it, index))).collect()
}

fn _again(snap: &Snap) -> Vec<Json> {
        let on = (snap.rows.len() as f64 - 1.0, snap.at().map_or(0.0, |it| it.1));
        let text = said(&snap.said_at(on));
        if on.0 < 0.0 || text.is_empty() || snap.facts.part("at").str("5") != NEW {
                return Vec::new();
        }
        let looks = _laid(&_worn(snap, on), 0, 1);
        paste(&Json::map([("text", from_cell(text).into()), ("looks", looks.into())]), snap)
}

pub(crate) fn down(snap: &Snap) -> Vec<Json> {
        if snap.is_open() {
                return _again(snap);
        }
        let Some(Span { cols, rows: [from, to] }) = gripped("cell", snap) else { return Vec::new() };
        let above = match snap.slot_at(from) {
                Some(slot) if slot > 0.0 => snap.place(slot - 1.0),
                Some(_) if snap.is_flat() => snap.facts.part("above").part("0").num().unwrap_or(0.0),
                _ => from - 1.0,
        };
        let top = if from < to { from } else { above };
        if top < if snap.is_flat() { 1.0 } else { 0.0 } {
                return Vec::new();
        }
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let view = ("view", viewed(snap, [top, to]));
        one(send("cells", [id, page, ("cols", cols.into()), view, ("down", true.into())]))
}

pub(crate) fn right(snap: &Snap) -> Vec<Json> {
        let calm = one(shut());
        let held = gripped("cell", snap).filter(|_| !snap.is_open());
        let Some(Span { mut cols, rows }) = held else { return calm };
        let left = cols.first().and_then(|it| snap.index_of(it)).unwrap_or(0.0);
        let from = if cols.len() > 1 { left } else { left - 1.0 };
        let ([Some(low), Some(high)], true) = (rows.map(|it| snap.slot_at(it)), from >= 0.0) else { return calm };
        let Some(row) = snap.row(low) else { return calm };
        if cols.len() > 1 {
                cols.remove(0);
        }
        let slots = || (low as usize..=high as usize).map(|it| (it as f64, from)).enumerate();
        let texts = slots().map(|it| cols.iter().map(|_| snap.said_at(it.1)).collect::<Vec<Json>>().into());
        let looks = slots().flat_map(|it| _laid(&_worn(snap, it.1), it.0, cols.len()));
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let (texts, looks) = (texts.collect::<Vec<Json>>().into(), looks.collect::<Vec<Json>>().into());
        let view = ("view", snap.view_at(rows[0].into(), 0.0));
        let on = [id, page, ("row", row.clone()), ("cols", cols.into()), ("rows", texts), ("looks", looks), view];
        [one(send("cells", on)), calm].concat()
}

pub(crate) fn spread(snap: &Snap) -> Vec<Json> {
        let (calm, edit) = (one(shut()), snap.facts.part("edit"));
        let Some((at, on)) = snap.at().filter(|it| it.0 >= 0.0 && !snap.is_open()).zip(snap.sel()) else { return calm };
        let [was, end] = ["0", "1"].map(|it| edit.part("span").part(it));
        let by = |it: &str| end.part(it).num().unwrap_or(0.0) - was.part(it).num().unwrap_or(0.0);
        let (place, index) = (at.0 + by("0"), at.1 + by("1"));
        let far = if edit.is_true() { snap.aimed(place, index, index) } else { snap.facts.part("far").clone() };
        let facts = snap.facts.clone().with("far", far.clone());
        let Some(Span { cols, rows }) = gripped("cell", &Snap::of(&facts)).filter(|_| far.is_true()) else {
                return calm;
        };
        let (text, worn) = if edit.is_true() {
                (edit.part("text").clone(), edit.part("marks").list().to_vec())
        } else {
                (snap.said_at(on), _worn(snap, on))
        };
        let line: Vec<Json> = cols.iter().map(|_| text.clone()).collect();
        let looks = _laid(&worn, 0, cols.len());
        let looks = if looks.is_empty() && edit.is_true() { Json::Null } else { looks.into() };
        [filled(cols, rows, [line.into(), looks], snap), one(state([("edit", Json::Null), ("far", far)]))].concat()
}
