use crate::row::{idle, one, state};
use crate::snap::Snap;
use ai_ax_client_share::Json;
use alloc::vec::Vec;

const _FIT: (f64, f64) = (4.0, 190.0);

pub(crate) fn clamp(value: &Json, low: f64, high: f64) -> f64 {
        let value = value.num().unwrap_or(0.0);
        let whole = value as i64 as f64;
        (if whole > value { whole - 1.0 } else { whole }).min(high).max(low)
}

fn _rolled(dy: f64, snap: &Snap) -> Option<Json> {
        let (top, skip, look) = (snap.num("top"), snap.num("skip"), snap.facts.part("look"));
        let next = if dy > 0.0 { Some(snap.row(dy)?.num()?) } else { None };
        let is_flat = !look.part("by").is_true() && !look.part("desc").is_true();
        let (key, was) = if is_flat { ("top", top) } else { ("skip", skip) };
        let to = if is_flat { next.unwrap_or((top + dy).max(1.0)) } else { (skip + dy).max(0.0) };
        (snap.facts.part("page").is_true() && to != was).then(|| Json::map([(key, to.into())]))
}

fn _seen(snap: &Snap, sel: Option<(f64, f64)>) -> Json {
        let ends = snap.lefts();
        let left = snap.num("left");
        let near = |index: usize| if ends[index] < left { ends[index] } else { left.max(ends[index + 1] - snap.num("wide")) };
        let left = sel.map(|it| it.1 as usize).filter(|it| *it < snap.cols.len()).map_or(left, near);
        state([("sel", sel.map_or(Json::Null, |it| [it.0.into(), it.1.into()].into())), ("left", left.into())])
}

fn _moved(event: &Json, snap: &Snap) -> Option<(f64, f64)> {
        let (slot, index) = snap.sel()?;
        let [dx, dy] = ["dx", "dy"].map(|it| event.part(it).num().unwrap_or(0.0));
        let last = (snap.rows.len() as f64).min(snap.num("tall")) - 1.0;
        let side = snap.cols.len() as f64 - 1.0;
        Some(((slot + dy).min(last).max(-1.0), (index + dx).min(side).max(0.0)))
}

pub(crate) fn moved(event: &Json, snap: &Snap) -> Vec<Json> {
        let slot = snap.sel().map_or(0.0, |it| it.0);
        let dy = event.part("dy").num().unwrap_or(0.0);
        let is_down = dy > 0.0 && slot >= snap.num("tall") - 1.0;
        let is_up = dy < 0.0 && slot == 0.0 && (snap.num("top") > 1.0 || snap.num("skip") > 0.0);
        if is_down || is_up {
                return _rolled(dy, snap).map(|it| ["state".into(), it].into()).into_iter().collect();
        }
        one(_seen(snap, _moved(event, snap)))
}

pub(crate) fn freed(snap: &Snap, next: Option<Json>) -> Vec<Json> {
        let Some(next) = next else { return Vec::new() };
        let patch = idle().into_iter().fold(next, |next, it| next.with(it.0, it.1));
        [snap.committed(), one(["state".into(), patch].into())].concat()
}

pub(crate) fn fit(event: &Json, snap: &Snap) -> Vec<Json> {
        let [wide, tall] = ["wide", "tall"].map(|it| clamp(event.part(it), _FIT.0, _FIT.1));
        let is_same = wide == snap.num("wide") && tall == snap.num("tall");
        if is_same { Vec::new() } else { one(state([("wide", wide.into()), ("tall", tall.into())])) }
}

pub(crate) fn slide(event: &Json, snap: &Snap) -> Vec<Json> {
        let edge = snap.lefts().last().map_or(0.0, |it| (it - 1.0).max(0.0));
        let left = clamp(&(snap.num("left") + event.part("dx").num().unwrap_or(0.0)).into(), 0.0, edge);
        freed(snap, (left != snap.num("left")).then(|| Json::map([("left", left.into())])))
}

pub(crate) fn scroll(event: &Json, snap: &Snap) -> Vec<Json> {
        freed(snap, _rolled(event.part("dy").num().unwrap_or(0.0), snap))
}

pub(crate) fn commit(event: &Json, snap: &Snap) -> Vec<Json> {
        let next = [state([("edit", Json::Null)]), _seen(snap, _moved(event, snap))];
        [snap.committed(), next.into()].concat()
}
