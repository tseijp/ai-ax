use crate::land::{found, last, left, seen_from};
use ai_ax_client_db_share_compiler_share::{Json, Snap, fresh, one, state};
use alloc::vec::Vec;

struct Held {
        page: Json,
        look: Json,
        spots: [Json; 2],
        aims: [Json; 2],
        keep: Json,
        is_flat: bool,
        last: f64,
}

fn _swapped(value: &Json, old: &Json, new: &Json) -> Json {
        match value {
                Json::List(all) => all.iter().map(|it| _swapped(it, old, new)).collect::<Vec<Json>>().into(),
                it if it == old => new.clone(),
                it => it.clone(),
        }
}

fn _without(value: &Json, col: &Json) -> Json {
        match value {
                Json::List(all) => all.iter().filter(|it| *it != col).cloned().collect::<Vec<Json>>().into(),
                it if it == col => "".into(),
                it => it.clone(),
        }
}

fn _looked(look: &Json, change: &dyn Fn(&Json) -> Json) -> Json {
        let equal = look.part("equal").list();
        let on = equal.first().map(change).filter(Json::is_true);
        let equal = on.map_or(Json::Null, |it| [&[it], &equal[1..]].concat().into());
        let [by, shown] = ["by", "shown"].map(|it| change(look.part(it)));
        let is_lost = look.part("by").is_true() && !by.is_true();
        let desc = !is_lost && look.part("desc").is_true();
        look.clone().with("by", by).with("desc", desc).with("shown", shown).with("equal", equal)
}

impl Held {
        fn _col(&mut self, change: &dyn Fn(&Json) -> Json) {
                self.look = _looked(&self.look, change);
                for it in self.spots.iter_mut().filter(|it| it.is_true()) {
                        *it = it.clone().with("col", change(it.part("col")));
                }
        }
        fn _row(&mut self, change: &dyn Fn(f64) -> f64) {
                for it in self.spots.iter_mut().filter(|it| it.part("row").num() > Some(0.0)) {
                        *it = it.clone().with("row", change(it.part("row").num().unwrap_or(0.0)));
                }
        }
        fn _aim(&mut self, at: f64, step: f64) {
                let is_past = |it: f64| it > at || (it == at && step > 0.0);
                let slid = |it: f64| if is_past(it) { (it + step).max(1.0) } else { it };
                let pin = |row: f64| if row == at && step < 0.0 { Json::Null } else { slid(row).into() };
                let is_flat = self.is_flat;
                let is_hit = |it: &Json| !is_flat && step < 0.0 && it.part("4").num() == Some(at);
                let [near, far] = self.aims.each_ref().map(is_hit);
                let is_tall = ["col", "page"].contains(&self.aims[1].str("5"));
                let is_cut = !is_tall && (near || (far && self.aims[1].part("0").num() <= Some(self.last)));
                let one = |aim: &Json| match aim.list() {
                        [Json::Num(place), index, start, col, row, more @ ..] => {
                                let place = if is_flat { slid(*place) } else { *place };
                                let row = row.num().map_or(Json::Null, pin);
                                [&[place.into(), index.clone(), start.clone(), col.clone(), row], more].concat().into()
                        }
                        _ => aim.clone(),
                };
                let [near, far] = self.aims.each_ref().map(one);
                self.aims = [near, if is_cut { Json::Null } else { far }];
                let keep = self.keep.list().iter().filter_map(Json::num).map(pin).filter(Json::is_true);
                let keep: Vec<Json> = keep.collect();
                self.keep = if keep.is_empty() { Json::Null } else { keep.into() };
        }
        fn _follow(&mut self, it: &Json) {
                if *it.part("1") != self.page {
                        return;
                }
                match (it.str("0"), it.list()) {
                        ("page", [_, old, new]) => {
                                self.page = new.clone();
                                self.look = self.look.clone().with("on", _swapped(self.look.part("on"), old, new));
                        }
                        ("lose", [_, _]) => self.page = "".into(),
                        ("col", [_, _, old, new]) => self._col(&|it| _swapped(it, old, new)),
                        ("lose", [_, _, col]) => self._col(&|it| _without(it, col)),
                        ("row" | "turn", [_, _, .., Json::Num(at), Json::Num(step)]) => {
                                let past = |row: f64| if row >= *at { row + step } else { row };
                                self._row(&|row| if row == *at && *step < 0.0 { -1.0 } else { past(row) });
                                self._aim(*at, *step);
                        }
                        _ => {}
                }
        }
}

pub(crate) fn followed(snap: &Snap) -> Vec<Json> {
        let [page, look, keep] = ["page", "look", "keep"].map(|it| snap.facts.part(it).clone());
        let [spots, aims] = [["edit", "menu"], ["at", "far"]].map(|it| it.map(|it| snap.facts.part(it).clone()));
        let mut held = Held { page, look, spots, aims, keep, is_flat: snap.is_flat(), last: last(snap) };
        snap.facts.part("moved").list().iter().flat_map(Json::list).for_each(|it| held._follow(it));
        if !held.page.is_true() {
                return [state([("moved", [].into())]), fresh(held.page)].into();
        }
        let ([at, far], [edit, menu]) = (held.aims, held.spots);
        let made = Json::map([("page", held.page), ("look", held.look), ("edit", edit), ("menu", menu)]);
        let made = made.with("at", at).with("far", far).with("keep", held.keep).with("moved", Vec::new());
        [["state".into(), made].into()].into()
}

pub(crate) fn popped(snap: &Snap) -> Json {
        let menu = snap.facts.part("menu");
        let [row, col] = ["row", "col"].map(|it| Some(menu.part(it)).filter(|it| **it != Json::Null));
        let slot = row.map_or(menu.part("slot").num(), |it| found(it, snap));
        let index = col.map_or(menu.part("index").num(), |it| snap.index_of(it));
        let found = slot.zip(index).filter(|_| menu.is_true());
        found.map_or(Json::Null, |it| menu.clone().with("slot", it.0).with("index", it.1))
}

pub(crate) fn sized(event: &Json, snap: &Snap) -> Vec<Json> {
        let (edit, key, was) = (snap.facts.part("edit"), snap.key(), snap.num(snap.key()));
        let Some((place, index)) = snap.at().filter(|_| edit.is_true()) else { return Vec::new() };
        let [wide, tall] = ["wide", "tall"].map(|it| event.part(it).num().unwrap_or(1.0).min(snap.num(it)).max(1.0));
        let from = seen_from(if place < 0.0 { was } else { place }, was, tall, snap);
        let next = Json::map([("edit", edit.clone().with("wide", wide).with("tall", tall))]);
        let next = next.with("left", left(index, wide, snap)).with(key, from);
        let is_same = ["edit", "left", key].iter().all(|it| next.part(it) == snap.facts.part(it));
        if is_same { Vec::new() } else { one(["state".into(), next].into()) }
}
