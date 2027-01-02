use crate::land::{last, lefts, to_plain, walk};
use ai_ax_client_db_share_compiler_share::{Json, NEW, Snap, WAIT, one, rested, said, send, shifted, state, told};
use alloc::vec::Vec;

const _FIT: [(&str, f64, f64); 2] = [("wide", 4.0, 190.0), ("tall", 1.0, 190.0)];

pub(crate) fn clamp(value: &Json, low: f64, high: f64) -> f64 {
        let value = value.num().unwrap_or(0.0);
        let whole = value as i64 as f64;
        (if whole > value { whole - 1.0 } else { whole }).min(high).max(low)
}

fn _rolled(dy: f64, snap: &Snap) -> Option<Json> {
        let was = snap.num(snap.key());
        let most = walk(last(snap), 2.0 - snap.num("tall"), snap);
        let to = walk(was, dy, snap).min(most.max(was));
        (snap.facts.part("page").is_true() && to != was).then(|| Json::map([(snap.key(), to.into())]))
}

pub(crate) fn committed(snap: &Snap) -> Vec<Json> {
        let edit = snap.facts.part("edit");
        let [text, marks, row, col, over] = ["text", "marks", "row", "col", "over"].map(|it| edit.part(it));
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let is_more = edit.part("more").is_true();
        if !edit.is_true() || !col.is_true() || (is_more && !text.is_true()) {
                return Vec::new();
        }
        if *row == Json::Num(0.0) {
                let named = || send("col.name", [page.clone(), ("col", col.clone()), ("name", text.clone())]);
                let made = || send("col.add", [page.clone(), ("col", text.clone())]);
                return if is_more { one(made()) } else { (text != col).then(named).into_iter().collect() };
        }
        if *row != Json::Null && !is_more {
                let is_here = snap.sel().and_then(|it| snap.row(it.0)) == Some(row);
                let kind = snap.index_of(col).map_or("", |it| snap.cols[it as usize].str("2"));
                let was = said(&snap.said());
                let is_same = is_here
                        && (said(text) == was || said(text) == to_plain(was.clone(), kind))
                        && *marks == snap.marks();
                return if is_same { Vec::new() } else { one(snap.cell(row, col, text.clone(), marks.clone())) };
        }
        let looks = marks.list().iter().map(|it| Json::List([&[0.0.into(), 0.0.into()], it.list()].concat()));
        let looks = Some(looks.collect::<Vec<Json>>()).filter(|it| !it.is_empty()).map_or(Json::Null, Json::List);
        let (cols, rows): (Vec<Json>, Vec<Json>) = ([col.clone()].into(), [[text.clone()].into()].into());
        let is_new = *over == NEW.into();
        let laid = if is_new { snap.laned(cols, rows) } else { [("cols", cols.into()), ("rows", rows.into())] };
        let own = Json::map(laid).with("type", "cells").with(id.0, id.1).with(page.0, page.1).with("looks", looks);
        let own = if is_more { own.with("grow", true) } else { own };
        if *over == WAIT.into() {
                return one(told(own.with("row", "ends"), "", Json::Null));
        }
        if is_new {
                return text.is_true().then(|| told(own, "ends", Json::Null)).into_iter().collect();
        }
        one(told(own.with("view", snap.view_at(edit.part("place").clone(), over.num().unwrap_or(0.0))), "", Json::Null))
}

pub(crate) fn freed(snap: &Snap, next: Option<Json>) -> Vec<Json> {
        let Some(next) = next else { return Vec::new() };
        let patch = ["edit", "menu"].into_iter().fold(next, |next, it| next.with(it, Json::Null));
        [committed(snap), one(["state".into(), patch].into())].concat()
}

pub(crate) fn fit(event: &Json, snap: &Snap) -> Vec<Json> {
        let [wide, tall] = _FIT.map(|(it, low, high)| clamp(event.part(it), low, high));
        let is_same = wide == snap.num("wide") && tall == snap.num("tall");
        if is_same { Vec::new() } else { one(state([("wide", wide.into()), ("tall", tall.into())])) }
}

pub(crate) fn slide(event: &Json, snap: &Snap) -> Vec<Json> {
        let edge = lefts(snap).last().map_or(0.0, |it| (it - 1.0).max(0.0));
        let left = clamp(&(snap.num("left") + event.part("dx").num().unwrap_or(0.0)).into(), 0.0, edge);
        freed(snap, (left != snap.num("left")).then(|| Json::map([("left", left.into())])))
}

pub(crate) fn scroll(event: &Json, snap: &Snap) -> Vec<Json> {
        freed(snap, _rolled(event.part("dy").num().unwrap_or(0.0), snap))
}

fn _stayed(look: &Json, snap: &Snap) -> Option<Json> {
        let (edit, at, was) = (snap.facts.part("edit"), snap.facts.part("at").list(), snap.facts.part("look"));
        let (row, shown) = (edit.part("row"), look.part("shown").list());
        let is_seen = shown.is_empty() || shown.contains(edit.part("col"));
        let is_same = is_seen && ["equal", "search"].iter().all(|it| look.part(it) == was.part(it));
        let facts = snap.facts.clone().with("look", look.clone());
        let place = if Snap::of(&facts).is_flat() { row } else { at.first()? };
        let top = row.num().filter(|it| is_same && *it > 0.0 && at.get(4) == Some(row))?;
        let top = if top < snap.num("tall") { 1.0 } else { top };
        let next = [("look", look.clone()), ("top", top.into()), ("skip", 0.0.into()), ("menu", Json::Null)];
        let next = Json::map(next).with("at", [core::slice::from_ref(place), &at[1..]].concat());
        Some(["far", "seat", "keep"].into_iter().fold(next, |next, it| next.with(it, Json::Null)))
}

fn _looked(look: Json, snap: &Snap) -> Vec<Json> {
        let was = snap.facts.part("look").clone().with("shown", look.part("shown").clone());
        let wide = (was == look).then(|| Json::map([("look", look.clone())]));
        if let Some(it) = wide.or_else(|| _stayed(&look, snap)) {
                return one(["state".into(), it].into());
        }
        let next = rested([("look", look), ("top", 1.0.into()), ("skip", 0.0.into()), ("keep", Json::Null)]);
        [committed(snap), one(next)].concat()
}

pub(crate) fn look(event: &Json, snap: &Snap) -> Vec<Json> {
        let (look, Json::Map(items)) = (snap.facts.part("look"), event) else { return Vec::new() };
        let patch = items.iter().filter(|it| it.0 != "type");
        let is_moved = event.get("by").is_some() && look.part("on").is_true();
        let look_on = if is_moved { look.clone().with("on", Json::Null) } else { look.clone() };
        let next = patch.fold(look_on, |next, it| next.with(it.0.clone(), it.1.clone()));
        if next == *look { Vec::new() } else { _looked(next, snap) }
}

pub(crate) fn sort(event: &Json, snap: &Snap) -> Vec<Json> {
        let Some(by) = snap.col(snap.spot().1) else { return Vec::new() };
        let look = snap.facts.part("look").clone().with("by", by.clone());
        let look = look.with("on", snap.facts.part("page").clone());
        _looked(look.with("desc", event.part("desc").is_true()), snap)
}

pub(crate) fn typed(event: &Json, snap: &Snap) -> Vec<Json> {
        let edit = snap.facts.part("edit");
        let caret = edit.part("start").num().filter(|it| edit.part("stop").num() == Some(*it));
        let moved = || shifted(edit.part("marks").list(), [&said(edit.part("text")), event.str("text")], caret).into();
        let marks = event.get("marks").filter(|it| **it != Json::Null).cloned();
        let marks = marks.unwrap_or_else(|| if *edit.part("marks") == Json::Null { Json::Null } else { moved() });
        let given = ["text", "start", "stop"].into_iter();
        let next = given.fold(edit.clone(), |next, it| next.with(it, event.part(it).clone()));
        let next = next.with("marks", marks);
        edit.is_true().then(|| state([("edit", next)])).into_iter().collect()
}
