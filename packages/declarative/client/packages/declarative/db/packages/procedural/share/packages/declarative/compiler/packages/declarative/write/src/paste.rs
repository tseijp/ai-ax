use crate::add::based;
use crate::line::{fields, written};
use crate::name::{to_more, to_name, to_unique};
use crate::span::{aim, filled, is_past};
use ai_ax_client_db_share_compiler_share::{Json, Snap, WAIT, one, said, shut, state, to_grid, told};
use alloc::vec::Vec;

fn _cols(event: &Json, snap: &Snap, (index, wide): (f64, usize)) -> Vec<Json> {
        let kept = snap.cols.iter().skip(index.max(0.0) as usize).take(wide);
        let cols: Vec<Json> = kept.map(|it| it.part("0").clone()).collect();
        let more = to_more(&based(event, snap.facts.part("base")), &mut fields(snap), wide - cols.len());
        [cols, more].concat()
}

fn _named(cols: &mut [Json], line: &[Json], snap: &Snap) -> Json {
        let (old, mut names, mut out) = (fields(snap), fields(snap), Vec::new());
        for (at, col) in cols.iter_mut().enumerate() {
                let is_old = old.contains(col);
                names.retain(|it| it != col);
                let all = if is_old { names.clone() } else { [&old[..], &names[..]].concat() };
                let name = line.get(at).map(to_name).filter(|it| !it.is_empty());
                let name = to_unique(name.unwrap_or_else(|| said(col)), &all);
                names.push(name.clone());
                if !is_old {
                        *col = name;
                } else if *col != name {
                        out.push((said(col).into(), name));
                }
        }
        if out.is_empty() { Json::Null } else { Json::Map(out) }
}

fn _spread(line: Vec<Json>, wide: usize) -> Vec<Json> {
        let size = if wide.is_multiple_of(line.len()) { wide } else { line.len() };
        line.iter().cycle().take(size.max(line.len())).cloned().collect()
}

fn _looks(event: &Json, [head, wide, size]: [usize; 3]) -> Json {
        let Json::List(all) = event.part("looks") else { return Json::Null };
        let num = |it: &Json, key: &str| it.part(key).num().unwrap_or(0.0);
        let own = all.iter().filter(|it| num(it, "0") >= head as f64);
        let over = |it: &Json| {
                let (row, col, rest) = (num(it, "0") - head as f64, num(it, "1"), it.span(2, usize::MAX).to_vec());
                let line = move |nth: usize| {
                        Json::List([&[row.into(), (col + (nth * wide) as f64).into()], &rest[..]].concat())
                };
                (0..size / wide.max(1)).map(line).collect::<Vec<Json>>()
        };
        own.flat_map(over).collect::<Vec<Json>>().into()
}

pub(crate) fn paste(event: &Json, snap: &Snap) -> Vec<Json> {
        let ((place, index), mut grid, range) = (aim(snap), to_grid(event.str("text")), snap.range());
        let is_head = place == -1.0 && index >= 0.0;
        if let Some([(from, left), (to, right)]) = range.filter(|it| grid.len() == 1 && !is_past(it[0].0, snap)) {
                let wide = grid[0].len();
                let line = _spread(grid.remove(0), (right - left) as usize + 1);
                let looks = _looks(event, [0, wide, line.len()]);
                return [
                        filled(_cols(event, snap, (left, line.len())), [from, to], [line.into(), looks], snap),
                        one(shut()),
                ]
                .concat();
        }
        let (place, index) = range.map_or((place, index), |it| it[0]);
        if index < 0.0 || place < -1.0 || (place < 0.0 && !is_head) {
                return one(shut());
        }
        let is_bare =
                !is_head && !snap.is_open() && index < snap.cols.len() as f64 && *event.part("looks") == Json::Null;
        if let Some(slot) = snap.slot_at(place).filter(|_| is_bare && grid.len() == 1 && grid[0].len() == 1) {
                return [written(snap, (slot, index), grid.remove(0).remove(0), Json::Null), one(shut())].concat();
        }
        let (wide, tall) = (grid.iter().map(Vec::len).max().unwrap_or(0), grid.len() as f64 - 1.0);
        let mut cols = _cols(event, snap, (index, wide));
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let names = if is_head { _named(&mut cols, &grid.remove(0), snap) } else { Json::Null };
        let from = if is_head { snap.low() } else { place };
        let known = snap.slot_at(from).and_then(|it| snap.row(it)).cloned();
        let rows = grid.into_iter().map(Json::from).collect::<Vec<Json>>();
        let view = snap.view_at(from.into(), 0.0);
        let looks = ("looks", _looks(event, [usize::from(is_head), wide, wide]));
        if snap.is_open() {
                let op = Json::map([("type", "cells".into()), id, page, looks, ("grow", true.into())]);
                let op = snap.laned(cols, rows).into_iter().fold(op, |op, it| op.with(it.0, it.1));
                let far = (tall > 0.0 || wide > 1)
                        .then(|| [(place + tall).into(), (index + wide as f64 - 1.0).into()].into());
                let next = [
                        ("menu", Json::Null),
                        ("at", snap.opened(index, index, WAIT)),
                        ("far", far.unwrap_or_default()),
                ];
                return [told(op, "ends", Json::Null), state(next)].into();
        }
        let op = [
                ("type", "cells".into()),
                id,
                page,
                ("row", known.unwrap_or(0.0.into())),
                ("cols", cols.into()),
                ("rows", rows.into()),
                looks,
                ("names", names),
                ("grow", true.into()),
                ("view", view),
        ];
        let is_one = is_head || (tall == 0.0 && wide == 1);
        let far = snap.slot_at(place).filter(|_| !is_one).map(|it| snap.place(it + tall));
        let far = far.map(|it| [it.into(), (index + wide as f64 - 1.0).into()].into());
        let at =
                if is_one && range.is_none() { snap.facts.part("at").clone() } else { snap.aimed(place, index, index) };
        let far = far.unwrap_or(Json::Null);
        [told(Json::map(op), "ends", Json::Null), state([("menu", Json::Null), ("at", at), ("far", far)])].into()
}
