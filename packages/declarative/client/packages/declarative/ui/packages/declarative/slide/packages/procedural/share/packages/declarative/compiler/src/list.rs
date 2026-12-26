use crate::unit::Rect;
use ai_ax_client_share_patch::Json;
use alloc::vec::Vec;

const _THICK: f64 = 6.0;

const _INSET: f64 = 8.0;

#[derive(Clone, Copy, PartialEq)]
pub(crate) enum Edge {
        Top,
        Bottom,
        Side,
}

pub(crate) fn rect(value: &Json) -> Rect {
        Rect::of(value.part("rect"))
}

pub(crate) fn told(spot: Json, line: Option<Rect>) -> Json {
        let base = Json::map([("spot", spot), ("marks", [].into())]);
        line.map_or_else(|| base.clone(), |it| base.clone().with("line", it.json()))
}

pub(crate) fn bar(left: f64, mid: f64, width: f64) -> Rect {
        Rect { left, top: mid - _THICK / 2.0, width, height: _THICK }
}

pub(crate) fn edge_line(at: Rect, is_top: bool) -> Rect {
        bar(at.left + _INSET / 2.0, if is_top { at.top } else { at.bottom() }, at.width - _INSET)
}

pub(crate) fn free_of(nest: &Json) -> Vec<&Json> {
        nest.part("kids").list().iter().filter(|it| !it.part("isHolder").is_true()).collect()
}

pub(crate) fn edge_of(at: Rect, x: f64, y: f64) -> Edge {
        let side = ((x - at.left) / at.width).min((at.right() - x) / at.width);
        let (top, bottom) = ((y - at.top) / at.height, (at.bottom() - y) / at.height);
        if side <= top.min(bottom) {
                return Edge::Side;
        }
        if top <= bottom { Edge::Top } else { Edge::Bottom }
}

pub(crate) fn list_spot(nest: &Json, y: f64) -> Json {
        let (kids, at) = (free_of(nest), rect(nest));
        let slot = kids.iter().position(|it| y < rect(it).mid()).unwrap_or(kids.len());
        let (before, last) = (kids.get(slot), slot.checked_sub(1).and_then(|it| kids.get(it)));
        let (next, prev) = (before.map(|it| rect(it).top), last.map(|it| rect(it).bottom()));
        let mid = match (prev, next) {
                (Some(prev), Some(next)) => Some((prev + next) / 2.0),
                (Some(prev), None) => Some(prev + _THICK / 2.0),
                (None, next) => next.map(|it| it - _THICK / 2.0),
        };
        let id = before.map_or("".into(), |it| it.part("id").clone());
        let spot = Json::map([("kind", "into".into()), ("container", nest.part("key").clone()), ("before", id)]);
        let is_in = prev.is_some() == next.is_some();
        let marks: Json = if is_in { [[nest.part("key").clone(), "in".into()].into()].into() } else { [].into() };
        told(spot, mid.map(|it| bar(at.left + _INSET, it, at.width - _INSET * 2.0))).with("marks", marks)
}

pub(crate) fn section(before: &Json, sec: &Json, is_top: bool) -> Json {
        let spot = Json::map([("kind", "section".into()), ("before", before.clone())]);
        told(spot, Some(edge_line(rect(sec), is_top)))
}

pub(crate) fn wrap(root: &Json, kid: &Json, is_top: bool) -> Json {
        let nest = kid.part("inner");
        if nest.is_true() {
                return list_spot(nest, if is_top { f64::NEG_INFINITY } else { f64::INFINITY });
        }
        let target = alloc::format!("{}:{}", root.str("key"), kid.str("id"));
        let side = if is_top { "top" } else { "bottom" };
        let spot = Json::map([("kind", "wrap".into()), ("target", target.into()), ("side", side.into())]);
        told(spot, Some(edge_line(rect(kid), is_top)))
}
