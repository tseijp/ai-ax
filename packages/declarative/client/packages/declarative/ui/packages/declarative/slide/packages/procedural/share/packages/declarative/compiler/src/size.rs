use crate::unit::{Unit, floor, num};
use ai_ax_client_share_patch::Json;
use ai_ax_share_engine_port::{TRACKS, clamp, round};
use alloc::vec::Vec;

const _LOW: f64 = 40.0;

const _STEP: f64 = 8.0;

const _TALL: f64 = 640.0;

const _NEAR: f64 = 0.9;

fn _hint(start: f64, stop: f64) -> Json {
        Json::map([("start", start.into()), ("span", (stop - start).into())])
}

pub(crate) fn snap_height(raw: f64) -> f64 {
        _LOW.max(round(raw / _STEP) * _STEP)
}

pub(crate) fn taller(was: f64, now: f64) -> Option<f64> {
        let made = snap_height(now);
        ((now - was).abs() >= _STEP / 2.0 && made != was).then_some(made)
}

pub(crate) fn fitted(item: &Json, room: &Json, count: f64) -> Json {
        let of = |it: &Json, key: &str| it.part(key).num().unwrap_or(0.0);
        let (size, wide, gap) = (item.part("size"), of(room, "0"), of(room, "1"));
        let (across, down) = (of(size, "0"), of(size, "1"));
        let Json::Map(all) = item else { return item.clone() };
        let bare = Json::Map(all.iter().filter(|it| &*it.0 != "size").cloned().collect());
        if across <= 0.0 || down <= 0.0 || wide <= 0.0 {
                return bare;
        }
        let step = (wide + gap) / TRACKS;
        let want = across.min(_TALL * across / down);
        let span = clamp(floor((want + gap) / step + _NEAR), 1.0, clamp(floor(TRACKS / count), 1.0, TRACKS));
        bare.with("span", span).with("height", snap_height((span * step - gap) * down / across))
}

pub(crate) fn sized_of(reach: &Json, edge: f64, x: f64) -> Json {
        if !reach.is_true() || edge == 0.0 {
                return Json::map([]);
        }
        let unit = Unit::of(reach.part("metrics"));
        let (start, end, group) = (num(reach, "start"), num(reach, "end"), reach.part("group"));
        let outer = if group.is_true() { (num(group, "start"), num(group, "end")) } else { (start, end) };
        let ranges = reach.part("ranges").list().iter();
        let is_right = edge > 0.0;
        let side = |it: &&Json| if is_right { num(it, "start") >= outer.1 } else { num(it, "end") <= outer.0 };
        let near = ranges.filter(side).reduce(|a, b| {
                let is_near = if is_right { num(b, "start") < num(a, "start") } else { num(b, "end") > num(a, "end") };
                if is_near { b } else { a }
        });
        let (from, to) = if is_right {
                (start, unit.end_at(x).min(near.map_or(unit.tracks, |it| num(it, "end") - 1.0)).max(start + 1.0))
        } else {
                (unit.line_at(x).max(near.map_or(0.0, |it| num(it, "start") + 1.0)).min(end - 1.0), end)
        };
        let cut = near.map(|it| {
                if is_right {
                        (num(it, "start").max(to), num(it, "end"))
                } else {
                        (num(it, "start"), num(it, "end").min(from))
                }
        });
        let is_cut = near.is_some_and(|it| if is_right { to > num(it, "start") } else { from < num(it, "end") });
        let other =
                near.zip(cut).filter(|_| is_cut).map(|(it, at)| _hint(at.0, at.1).with("id", it.part("id").clone()));
        let made = _hint(from, to).with("others", other.into_iter().collect::<Vec<Json>>());
        if !group.is_true() {
                return made;
        }
        let made = made.with("start", from.min(outer.0));
        if from >= outer.0 && to <= outer.1 {
                return made;
        }
        let grown = _hint(from.min(outer.0), to.max(outer.1)).with("id", group.part("id").clone());
        made.with("group", grown).with("items", reach.part("items").clone())
}

pub(crate) fn hints_of(reach: &Json, edge: f64, sized: &Json) -> (Json, f64) {
        let unit = Unit::of(reach.part("metrics"));
        let (start, stop) = (num(sized, "start"), num(sized, "start") + num(sized, "span"));
        let tall = |hint: Json, at: &Json| {
                let given = at.is_true().then(|| ["top", "height"].map(|it| (it, at.part(it).clone())));
                given.into_iter().flatten().fold(hint, |hint, it| hint.with(it.0, it.1))
        };
        let pushed = |it: &Json| _hint(num(it, "start"), num(it, "start") + num(it, "span")).with("isPush", true);
        let ranges = reach.part("ranges").list();
        let nest = reach.part("group");
        let held = |it: &Json| {
                ranges.iter().find(|on| on.part("id") == it.part("id")).map_or(&Json::Null, |it| it.part("rect"))
        };
        let shown = |at| if nest.is_true() { at } else { &Json::Null };
        let group = Some(sized.part("group")).filter(|it| it.is_true());
        let outer = group.map(|it| tall(pushed(it), nest.part("rect")));
        let others = sized.part("others").list().iter().map(|it| tall(pushed(it), shown(held(it))));
        let mine = tall(_hint(start, stop), shown(reach.part("rect")));
        let hints: Vec<Json> = [mine].into_iter().chain(outer).chain(others).collect();
        (hints.into(), if edge > 0.0 { unit.x(stop) - unit.gap } else { unit.x(start) })
}
