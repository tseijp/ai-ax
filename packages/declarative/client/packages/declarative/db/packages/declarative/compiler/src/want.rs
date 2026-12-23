use crate::snap::Snap;
use ai_ax_client_share::Json;
use alloc::vec::Vec;

const _BUFFER: f64 = 10.0;

const _SPARE: f64 = 6.0;

const _MOST: f64 = 200.0;

const _HIDDEN: &str = "hidden";

const _ID: &str = "_id";

fn _seen(snap: &Snap, ends: &[f64], spare: f64) -> Vec<Json> {
        let (start, stop) = (snap.num("left") - spare, snap.num("left") + snap.num("wide") + spare);
        let is_seen = |at: &usize| ends[*at] < stop && ends[at + 1] > start;
        (0..snap.cols.len()).filter(is_seen).map(|at| snap.cols[at].part("0").clone()).collect()
}

fn _cols(snap: &Snap) -> Json {
        let (head, ends) = (snap.facts.part("head").list(), snap.lefts());
        let is_held = _seen(snap, &ends, 0.0).iter().all(|it| head.contains(it));
        if is_held { snap.facts.part("asked").clone() } else { _seen(snap, &ends, _SPARE).into() }
}

pub(crate) fn want_of(snap: &Snap) -> Json {
        let (page, look) = (snap.facts.part("page"), snap.facts.part("look"));
        let is_known = snap.facts.part("shown") == page;
        let fields = if is_known { snap.facts.part("fields").list() } else { &[] };
        let by = fields.iter().find(|it| it.part("0") == look.part("by"));
        let is_col = |on: &&Json| on.str("0") == _ID || fields.iter().any(|it| it.part("0") == on.part("0"));
        let equal = Some(look.part("equal")).filter(is_col);
        let scan = fields.iter().filter(|it| it.str("2") != _HIDDEN).map(|it| it.part("0").clone());
        if !page.is_true() {
                return Json::Null;
        }
        Json::map([
                ("type", "window".into()),
                ("id", snap.facts.part("id").clone()),
                ("page", page.clone()),
                ("top", snap.facts.part("top").clone()),
                ("skip", snap.facts.part("skip").clone()),
                ("size", (snap.num("tall") + _BUFFER).into()),
                ("first", _MOST.min(snap.num("wide") + _SPARE).into()),
                ("cols", if is_known { _cols(snap) } else { Json::Null }),
                ("scan", scan.collect::<Vec<Json>>().into()),
                ("by", by.map_or(_ID.into(), |it| it.part("0").clone())),
                ("desc", look.part("desc").clone()),
                ("num", by.is_some_and(|it| it.str("2") == "number").into()),
                ("equal", equal.cloned().unwrap_or_default()),
                ("search", look.part("search").clone()),
        ])
}
