use crate::land::{AREA, drop, local, pasted, resized, rest};
use crate::size::{hints_of, sized_of, taller};
use crate::spot::{item_spot, section_spot};
use crate::unit::num;
use ai_ax_client_share_patch::{Json, emit, kept, put, state};
use alloc::vec::Vec;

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
        let height = is_vertical.then_some(num(event, "tall")).and_then(|it| taller(num(event, "was"), it));
        let is_same = num(&wide, "span") == num(reach, "end") - num(reach, "start");
        let sized = if is_wide && !is_same { wide } else { Json::map([]) };
        let sized = height.into_iter().fold(sized, |it, to| it.with("height", to));
        let ghost = height.map(|it| kept(event, &["id"]).with("height", it)).unwrap_or_default();
        let grid = if is_wide { reach.part("metrics").clone() } else { Json::Null };
        let snap = if is_wide { snap.into() } else { Json::Null };
        let guide = [("grid", grid), ("hints", hints), ("line", Json::Null), ("marks", [].into()), ("snap", snap)];
        [put(AREA, Json::map([("sized", sized), ("ghost", ghost)])), emit("guide", Json::map(guide))].into()
}

fn _head(event: &Json) -> Json {
        event.str("id").split(':').next().map(Json::word).unwrap_or_default()
}

fn _select(event: &Json) -> Vec<Json> {
        let is_moved = !event.str("id").is_empty() || event.part("isOut").is_true();
        let active = is_moved.then(|| ("active", _head(event)));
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
                        [local("calls", calls), emit("mount", kept(event, &["asset", "lost"]))].into()
                }
                "lens" => [emit("lens", event.part("isRotated").is_true().into())].into(),
                "select" => _select(event),
                "active" => {
                        let is_same =
                                facts.part("active") == event.part("id") && facts.part("page") == event.part("page");
                        let patch = || kept(event, &["page"]).with("active", event.part("id").clone());
                        if is_same { Vec::new() } else { [state(patch(), false)].into() }
                }
                "grab" => {
                        let patch = kept(event, &["page"])
                                .with("selected", event.part("id").clone())
                                .with("active", _head(event));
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
                "paste" => pasted(event, facts),
                "cancel" => {
                        let lost = ["spot", "sized", "ghost"].map(|it| (it, Json::Null));
                        [put(AREA, Json::map(lost)), emit("guide", Json::Null), rest()].into()
                }
                "landed" => {
                        let lost =
                                Some(event.part("error")).filter(|it| it.is_true()).map(|it| emit("fail", it.clone()));
                        [local("ghost", Json::Null), rest()].into_iter().chain(lost).collect()
                }
                _ => Vec::new(),
        }
}
