use crate::grid::grid_spot;
use crate::list::{free_of, list_spot, rect, section, told, wrap};
use crate::unit::{Rect, Unit, num};
use ai_ax_client_share_patch::Json;
use ai_ax_share_engine_port::TRACKS;
use alloc::format;

const _SLOP: f64 = 8.0;

fn _section_edge(scene: &Json, y: f64) -> Option<Json> {
        let (root, sec) = (scene.part("root"), scene.part("sec"));
        let (kids, at, room) = (root.part("kids").list(), rect(root), Rect::of(root.part("metrics")));
        let top = kids.iter().map(|it| rect(it).top).reduce(f64::min).unwrap_or(room.top);
        let bottom = kids.iter().map(|it| rect(it).bottom()).reduce(f64::max).unwrap_or(room.bottom());
        if !sec.is_true() {
                return None;
        }
        if y < (at.top + top) / 2.0 {
                return Some(section(root.part("key"), sec, true));
        }
        (y > (at.bottom() + bottom) / 2.0).then(|| section(sec.part("next"), sec, false))
}

fn _settled(scene: &Json) -> (f64, f64, bool) {
        let (home, now) = (Rect::of(scene.part("home")), Rect::of(scene.part("box")));
        let held =
                |at: f64, moved: f64, low: f64, high: f64| if moved.abs() > _SLOP { at } else { at.max(low).min(high) };
        let x = held(num(scene, "x"), now.left - home.left, home.left, home.right());
        let y = held(num(scene, "y"), now.top - home.top, home.top, home.bottom());
        (x, y, home.left <= x && x <= home.right() && home.top <= y && y <= home.bottom())
}

fn _narrow_spot(scene: &Json, y: f64) -> Json {
        let (root, inner, own) = (scene.part("root"), scene.part("inner"), scene.str("own"));
        let kids = root.part("kids").list();
        let slot = kids.iter().take_while(|it| y >= rect(it).mid()).count();
        let key = |it: &Json| format!("{}:{}", root.str("key"), it.str("id"));
        let next = kids.get(slot).filter(|it| slot == 0 || key(it) == own);
        let kid = next.or_else(|| kids.get(slot.checked_sub(1)?)).filter(|_| !scene.part("isGroup").is_true());
        let free = free_of(inner);
        let is_between = free.first().zip(free.last()).is_some_and(|it| rect(it.0).mid() <= y && y < rect(it.1).mid());
        match kid {
                None => list_spot(root, y),
                Some(_) if is_between || inner.is_true() && inner.str("key") == own => list_spot(inner, y),
                Some(kid) => wrap(root, kid, next.is_some()),
        }
}

pub(crate) fn section_spot(scene: &Json) -> Json {
        let (sec, y) = (scene.part("sec"), num(scene, "y"));
        if !sec.is_true() {
                return told(Json::Null, None);
        }
        let is_top = y < rect(sec).mid();
        section(sec.part(if is_top { "id" } else { "next" }), sec, is_top)
}

pub(crate) fn item_spot(scene: &Json) -> Json {
        let (root, inner) = (scene.part("root"), scene.part("inner"));
        let (x, y, is_home) = _settled(scene);
        let unit = Unit::of(root.part("metrics"));
        if !root.is_true() {
                return if inner.is_true() { list_spot(inner, y) } else { section_spot(scene) };
        }
        if is_home && (unit.tracks < TRACKS || scene.str("own") != root.str("key")) {
                return told(Json::Null, None);
        }
        if unit.tracks < TRACKS {
                return _section_edge(scene, y).unwrap_or_else(|| _narrow_spot(scene, y));
        }
        let edge = if inner.is_true() || is_home { None } else { _section_edge(scene, y) };
        edge.unwrap_or_else(|| grid_spot(scene, &unit, (x, y))).with("grid", unit.metrics.clone())
}
