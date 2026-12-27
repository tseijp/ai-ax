use crate::list::{Edge, edge_of, free_of, list_spot, rect, told, wrap};
use crate::unit::{Rect, Unit, num};
use ai_ax_client_share_patch::Json;
use ai_ax_share_engine_port::{TRACKS, compress};
use alloc::vec::Vec;

const _THICK: f64 = 6.0;

struct Put<'a> {
        id: &'a Json,
        was: (f64, f64),
        now: (f64, f64),
}

fn _span(it: &Json) -> f64 {
        num(it, "span")
}

fn _lane(kid: &Json, unit: &Unit) -> Json {
        let at = rect(kid);
        kid.clone().with("start", unit.line_at(at.left).min(TRACKS - 1.0)).with("span", unit.span_of(at.width))
}

fn _packed<'a>(row: &[&'a Json], slot: usize, span: f64) -> ((f64, f64), Vec<Put<'a>>) {
        let mut spans: Vec<f64> = row.iter().map(|it| _span(it)).collect();
        spans.insert(slot, span);
        let spans = compress(&spans, TRACKS);
        let starts = spans.iter().scan(0.0, |left, it| Some(core::mem::replace(left, *left + it)));
        let mut all: Vec<(f64, f64)> = starts.zip(spans.iter().copied()).collect();
        let mine = all.remove(slot);
        let put =
                |(it, now): (&&'a Json, (f64, f64))| Put { id: it.part("id"), was: (num(it, "start"), _span(it)), now };
        (mine, row.iter().zip(all).map(put).collect())
}

fn _pushed<'a>(row: &[&'a Json], slot: usize, start: f64, span: f64) -> Vec<Put<'a>> {
        let (before, after) = row.split_at(slot);
        let (mut left, mut right) = (start, start + span);
        let mut put = |it: &&'a Json, is_after: bool| {
                let was = (num(it, "start"), _span(it));
                let at = if is_after { was.0.max(right) } else { was.0.min(left - was.1) };
                if is_after {
                        right = at + was.1
                } else {
                        left = at
                }
                Put { id: it.part("id"), was, now: (at, was.1) }
        };
        let after: Vec<Put> = after.iter().map(|it| put(it, true)).collect();
        after.into_iter().chain(before.iter().rev().map(|it| put(it, false))).collect()
}

fn _line(row: &[&Json], slot: usize, gap: f64) -> Option<Rect> {
        let prev = slot.checked_sub(1).and_then(|it| row.get(it)).map(|it| rect(it));
        let next = row.get(slot).map(|it| rect(it));
        let mid = match (prev, next) {
                (Some(prev), Some(next)) => (prev.right() + next.left) / 2.0,
                (Some(prev), None) => prev.right() + gap / 2.0,
                (None, next) => next?.left - gap / 2.0,
        };
        let (one, two) = (prev.or(next)?, next.or(prev)?);
        let (top, height) = (one.top.min(two.top), one.height.max(two.height));
        Some(Rect { left: mid - _THICK / 2.0, top, width: _THICK, height })
}

fn _place(scene: &Json, unit: &Unit, x: f64) -> Json {
        let (root, own, home) = (scene.part("root"), Rect::of(scene.part("box")), Rect::of(scene.part("home")));
        let kids: Vec<Json> = root.part("kids").list().iter().map(|it| _lane(it, unit)).collect();
        let mut row: Vec<&Json> = kids.iter().collect();
        row.sort_by(|a, b| num(a, "start").total_cmp(&num(b, "start")));
        let slot = row.iter().filter(|it| rect(it).left + rect(it).width / 2.0 < x).count();
        let sum = |list: &[&Json]| list.iter().map(|it| _span(it)).sum::<f64>();
        let (before, after) = (sum(&row[..slot]), sum(&row[slot..]));
        let span = unit.span_of(own.width);
        let is_tight = before + after + span > TRACKS;
        let start = if is_tight { 0.0 } else { unit.line_at(own.left).min(TRACKS - after - span).max(before) };
        let pushed = || ((start, span), _pushed(&row, slot, start, span));
        let ((start, span), puts) = if is_tight { _packed(&row, slot, span) } else { pushed() };
        let hint = |at: (f64, f64)| Json::map([("start", at.0.into()), ("span", at.1.into())]);
        let others: Vec<Json> = puts.iter().map(|it| hint(it.now).with("id", it.id.clone())).collect();
        let moved = puts.iter().filter(|it| it.was != it.now).map(|it| hint(it.now).with("isPush", true));
        let hints: Vec<Json> = [hint((start, span))].into_iter().chain(moved).collect();
        let was = (scene.str("own") == root.str("key")).then(|| (unit.line_at(home.left), unit.span_of(home.width)));
        let is_same = hints.len() == 1 && was == Some((start, span));
        let line = if hints.len() > 1 { _line(&row, slot, unit.gap) } else { None };
        let kind = [("kind", "place".into()), ("container", root.part("key").clone()), ("others", others.into())];
        let spot = if is_same { Json::Null } else { Json::map(kind).with("start", start).with("span", span) };
        told(spot, line).with("hints", hints)
}

fn _near(nest: &Json, y: f64) -> Option<&Json> {
        let far = |it: &Json| (rect(it).top - y).max(y - rect(it).bottom()).max(0.0);
        free_of(nest).into_iter().min_by(|a, b| far(a).total_cmp(&far(b)))
}

fn _over(scene: &Json, (x, y): (f64, f64)) -> Option<Json> {
        let (root, inner) = (scene.part("root"), scene.part("inner"));
        if inner.is_true() {
                let edge = _near(inner, y).map(|it| edge_of(rect(it), x, y));
                return (edge != Some(Edge::Side)).then(|| list_spot(inner, y));
        }
        let kids = root.part("kids").list();
        let far = |low: f64, high: f64, at: f64| (low - at).max(at - high).max(0.0);
        let dx = |it: &Json| far(rect(it).left, rect(it).right(), x);
        let dy = |it: &Json| far(rect(it).top, rect(it).bottom(), y);
        let under = || kids.iter().filter(|it| dx(it) == 0.0);
        let kid = under().find(|it| dy(it) == 0.0).or_else(|| under().next())?;
        let is_beside = kids.iter().any(|it| dy(it) == 0.0 && dx(it) < dy(kid));
        let edge = edge_of(rect(kid), x, y);
        if is_beside || edge == Edge::Side || kid.part("isHolder").is_true() && dy(kid) == 0.0 {
                return None;
        }
        Some(wrap(root, kid, edge == Edge::Top))
}

pub(crate) fn grid_spot(scene: &Json, unit: &Unit, (x, y): (f64, f64)) -> Json {
        _over(scene, (x, y)).unwrap_or_else(|| _place(scene, unit, x))
}
