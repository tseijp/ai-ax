use crate::land::{drop, resized};
use crate::size::{hints_of, sized_of, snap_height};
use crate::spot::{item_spot, section_spot};
use crate::unit::num;
use ai_ax_client_share::{Json, emit, kept, put, state};
use alloc::vec::Vec;

pub(crate) const AREA: &str = "slide";

pub(crate) fn local(key: &'static str, value: Json) -> Json {
        put(AREA, Json::map([(key, value)]))
}

pub(crate) fn rest() -> Json {
        emit("rest", Json::Null)
}

fn _hover(event: &Json) -> Vec<Json> {
        let scene = event.part("scene");
        let probe = if event.part("isSection").is_true() { section_spot(scene) } else { item_spot(scene) };
        let part = |key: &'static str| (key, probe.part(key).clone());
        let hints = probe.get("hints").cloned().unwrap_or([].into());
        let guide = Json::map([part("grid"), ("hints", hints), part("line"), part("marks"), ("snap", Json::Null)]);
        [local("spot", probe.part("spot").clone()), emit("guide", guide)].into()
}

fn _stretch(event: &Json) -> Vec<Json> {
        let (reach, edge, is_vertical) = (event.part("reach"), num(event, "edge"), event.part("isVertical").is_true());
        let wide = sized_of(reach, edge, num(event, "x"));
        let is_wide = reach.is_true() && edge != 0.0;
        let (hints, snap) = if is_wide { hints_of(reach, edge, &wide) } else { ([].into(), 0.0) };
        let height: Json = snap_height(num(event, "tall")).into();
        let ghost = is_vertical.then(|| kept(event, &["id"]).with("height", height.clone())).unwrap_or_default();
        let sized = if is_vertical { wide.with("height", height) } else { wide };
        let grid = if is_wide { reach.part("metrics").clone() } else { Json::Null };
        let snap = if is_wide { snap.into() } else { Json::Null };
        let guide = [("grid", grid), ("hints", hints), ("line", Json::Null), ("marks", [].into()), ("snap", snap)];
        [put(AREA, Json::map([("sized", sized), ("ghost", ghost)])), emit("guide", Json::map(guide))].into()
}

fn _head(event: &Json) -> Json {
        event.str("id").split(':').next().map(Json::word).unwrap_or_default()
}

fn _select(event: &Json) -> Vec<Json> {
        let active = (!event.str("id").is_empty()).then(|| ("active", _head(event)));
        let page = event.part("page").is_true().then(|| ("page", event.part("page").clone()));
        let patch = Json::map([("selected", event.part("id").clone())]);
        let patch = active.into_iter().chain(page).fold(patch, |it, (key, value)| it.with(key, value));
        let shut = event.part("isKept").is_true().then(|| [rest(), emit("guide", Json::Null)]);
        [state(patch, false)].into_iter().chain(shut.into_iter().flatten()).collect()
}

pub(crate) fn plan(event: &Json, facts: &Json) -> Vec<Json> {
        match event.str("type") {
                "boot" => {
                        let calls = event.get("calls").cloned().unwrap_or(Json::map([]));
                        [local("calls", calls), emit("mount", Json::Null)].into()
                }
                "lens" => [emit("lens", event.part("isRotated").is_true().into())].into(),
                "select" => _select(event),
                "active" => {
                        let is_same = facts.part("active") == event.part("id") && facts.part("page") == event.part("page");
                        let patch = || kept(event, &["page"]).with("active", event.part("id").clone());
                        if is_same { Vec::new() } else { [state(patch(), false)].into() }
                }
                "grab" => {
                        let patch = kept(event, &["page"]).with("selected", event.part("id").clone()).with("active", _head(event));
                        [state(patch, false), local("spot", Json::Null)].into()
                }
                "hover" => _hover(event),
                "drop" => drop(event, facts),
                "stretch" => _stretch(event),
                "stretched" => {
                        let sized = facts.part(AREA).part("sized");
                        let made = if sized.is_true() { resized(event, facts, sized) } else { [rest()].into() };
                        [[local("sized", Json::Null), emit("guide", Json::Null)].into(), made].concat()
                }
                "landed" => [local("ghost", Json::Null), rest()].into(),
                _ => Vec::new(),
        }
}
