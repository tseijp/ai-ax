use crate::line::{clip, written};
use ai_ax_client_db_share_compiler_share::{FAR, Json, NONE, Snap, from_cell, one, said, send, told};
use alloc::vec::Vec;

pub(crate) struct Span {
        pub(crate) cols: Vec<Json>,
        pub(crate) rows: [f64; 2],
}

pub(crate) fn aim(snap: &Snap) -> (f64, f64) {
        let menu = || (snap.place(snap.spot().0), snap.spot().1);
        if snap.facts.part("menu").is_true() { menu() } else { snap.at().unwrap_or(NONE) }
}

pub(crate) fn is_past(from: f64, snap: &Snap) -> bool {
        from > snap.num("last")
}

pub(crate) fn viewed(snap: &Snap, [from, to]: [f64; 2]) -> Json {
        snap.view_at(from.into(), 0.0).with("to", to)
}

fn _span(kind: &str, snap: &Snap) -> Option<Span> {
        let ((place, index), side) = (aim(snap), snap.cols.len() as f64 - 1.0);
        let alone = [(place, index), (place, index)];
        let [low, high] = snap.range().unwrap_or(alone);
        let [(from, left), (to, right)] = match kind {
                "row" => [(low.0, 0.0), (high.0, side)],
                "col" => [(snap.low(), low.1), (FAR, high.1)],
                _ => snap.range().or((place >= 0.0 && snap.sel().is_none()).then_some(alone))?,
        };
        let cols = snap.cols.iter().take(right.max(0.0) as usize + 1).skip(left.max(0.0) as usize);
        let cols: Vec<Json> = cols.map(|it| it.part("0").clone()).collect();
        (to >= 0.0 && !cols.is_empty()).then_some(Span { cols, rows: [from, to] })
}

pub(crate) fn filled(cols: Vec<Json>, rows: [f64; 2], [line, looks]: [Json; 2], snap: &Snap) -> Vec<Json> {
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let (line, view) = ([line].into(), ("view", viewed(snap, rows)));
        let op = [id, page, ("cols", cols.into()), ("rows", line), ("looks", looks), ("grow", true.into()), view];
        one(send("cells", op))
}

pub(crate) fn gripped(kind: &str, snap: &Snap) -> Option<Span> {
        let (place, index) = aim(snap);
        let alone = || Some(Span { cols: [snap.col(index)?.clone()].into(), rows: [place, place] });
        _span(kind, snap).or_else(|| alone().filter(|_| place >= 0.0))
}

pub(crate) fn copied(kind: &str, snap: &Snap) -> Vec<Json> {
        let Some(span) = gripped(kind, snap) else {
                return one(clip(from_cell(said(&snap.said_at(snap.spot()))).into()));
        };
        let page = ("page", snap.facts.part("page").clone());
        let op = [("type", "read".into()), page, ("cols", span.cols.into()), ("view", viewed(snap, span.rows))];
        one(["take".into(), Json::map(op)].into())
}

fn _many(kind: &str, snap: &Snap) -> Option<Span> {
        let is_many = |[from, to]: [(f64, f64); 2]| if kind == "col" { from.1 < to.1 } else { from.0 < to.0 };
        _span(kind, snap).filter(|_| snap.range().is_some_and(is_many))
}

pub(crate) fn topped(kind: &str, snap: &Snap) -> Option<Json> {
        let [low, _] = _many(kind, snap).and(snap.range())?;
        let start = snap.facts.part("at").part("2").num().unwrap_or(0.0);
        let at = snap.at().unwrap_or(low);
        Some(if kind == "col" { snap.aimed(at.0, low.1, low.1) } else { snap.aimed(low.0, at.1, start) })
}

pub(crate) fn taken(kind: &str, snap: &Snap) -> Option<Json> {
        let ((slot, index), many) = (snap.spot(), _many(kind, snap));
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        if kind == "col" {
                let cols = many.map(|it| it.cols.into()).or_else(|| snap.col(index).cloned());
                return cols.map(|it| send("col.del", [page, ("col", it)]));
        }
        let view = many.map(|it| ("view", viewed(snap, it.rows)));
        let on = view.or_else(|| snap.row(slot).map(|it| ("row", it.clone())));
        on.map(|it| send("row.del", [id, page, it]))
}

pub(crate) fn painted(name: Json, value: Json, is_text: bool, snap: &Snap) -> Option<Vec<Json>> {
        let span = snap.range().and_then(|_| _span("cell", snap))?;
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let on = [id, page, ("cols", span.cols.into()), ("view", viewed(snap, span.rows))];
        let op = Json::map(on).with("type", "paint").with("name", name).with("value", value);
        Some(one(told(op.with("text", is_text), "", Json::Null)))
}

fn _blank(span: Span, looks: Json, snap: &Snap) -> Vec<Json> {
        if is_past(span.rows[0], snap) {
                return Vec::new();
        }
        let line: Vec<Json> = span.cols.iter().map(|_| "".into()).collect();
        filled(span.cols, span.rows, [line.into(), looks], snap)
}

pub(crate) fn cut(kind: &str, snap: &Snap) -> Vec<Json> {
        let made = gripped(kind, snap).map(|it| _blank(it, [].into(), snap));
        [copied(kind, snap), made.unwrap_or_else(|| wiped(kind, snap))].concat()
}

pub(crate) fn wiped(kind: &str, snap: &Snap) -> Vec<Json> {
        let ((slot, index), page) = (snap.spot(), ("page", snap.facts.part("page").clone()));
        let (is_one, is_flat) = (_many(kind, snap).is_none(), snap.is_flat());
        let is_said = snap.said_at((slot, index)).is_true();
        let made = match (kind, _span(kind, snap)) {
                ("row", _) if is_one => snap.row(slot).map(|it| send("row.clear", [page, ("row", it.clone())])),
                ("col", _) if is_one && is_flat => {
                        snap.col(index).map(|it| send("col.clear", [page, ("col", it.clone())]))
                }
                (_, Some(span)) => return _blank(span, Json::Null, snap),
                _ if is_said => return written(snap, (slot, index), "".into(), Json::Null),
                _ => None,
        };
        made.into_iter().collect()
}
