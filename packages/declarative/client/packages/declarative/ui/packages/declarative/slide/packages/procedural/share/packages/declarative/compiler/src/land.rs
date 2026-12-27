use crate::size::fitted;
use ai_ax_client_share_patch::{Json, call, emit, kept, put};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) const AREA: &str = "slide";

pub(crate) fn local(key: &'static str, value: Json) -> Json {
        put(AREA, Json::map([(key, value)]))
}

pub(crate) fn rest() -> Json {
        emit("rest", Json::Null)
}

fn _named(facts: &Json, name: &str, input: Json) -> Json {
        let made = call(facts.part(AREA).part("calls").part(name), input, [AREA.into(), "landed".into()].into());
        made.unwrap_or_else(rest)
}

fn _dropped(event: &Json, spot: &Json) -> (&'static str, Json) {
        let base = kept(event, &["page", "id"]);
        let with = |names: &[&'static str]| {
                names.iter().fold(base.clone(), |it, name| it.with(*name, spot.part(name).clone()))
        };
        match spot.str("kind") {
                "place" => ("place", with(&["container", "start", "span", "others"])),
                "into" if spot.str("container").contains(':') => ("move", with(&["container", "before"])),
                "into" => ("place", with(&["container", "before"])),
                "wrap" => ("wrap", with(&["target", "side"])),
                _ => ("eject", with(&["before"])),
        }
}

pub(crate) fn drop(event: &Json, facts: &Json) -> Vec<Json> {
        let spot = facts.part(AREA).part("spot");
        let is_section = event.part("isSection").is_true();
        let (name, input) = _dropped(event, spot);
        let name = if is_section { "section" } else { name };
        let is_lost = !spot.is_true() || is_section && spot.str("kind") != "section";
        let moved = if is_lost { rest() } else { _named(facts, name, input) };
        [local("spot", Json::Null), emit("guide", Json::Null), moved].into()
}

pub(crate) fn pasted(event: &Json, facts: &Json) -> Vec<Json> {
        let all = event.part("items").list();
        let items: Vec<Json> = all.iter().map(|it| fitted(it, event.part("room"), all.len() as f64)).collect();
        [_named(facts, "paste", kept(event, &["page"]).with("items", items))].into()
}

pub(crate) fn resized(event: &Json, facts: &Json, sized: &Json) -> Vec<Json> {
        let mut path = event.str("id").splitn(3, ':');
        let [sid, gid, kid] = [path.next(), path.next(), path.next()].map(Option::unwrap_or_default);
        let base = kept(event, &["page", "id"]);
        let patch = |names: &[&'static str]| base.clone().with("patch", kept(sized, names));
        let group = sized.part("group");
        if ["span", "height"].iter().all(|it| sized.get(it).is_none()) {
                return [rest()].into();
        }
        if !kid.is_empty() && group.is_true() {
                let at: String = [sid, gid].join(":");
                let place = kept(group, &["start", "span"]).with("id", at).with("page", event.part("page").clone());
                let place =
                        ["others", "items"].into_iter().fold(place, |it, key| it.with(key, sized.part(key).clone()));
                return [_named(facts, "patch", patch(&["span", "height"])), _named(facts, "place", place)].into();
        }
        if !kid.is_empty() {
                return [_named(facts, "patch", patch(&["span", "height"]))].into();
        }
        if sized.get("span").is_some() {
                let place = kept(sized, &["start", "span", "others", "height"]);
                let place = ["page", "id"].into_iter().fold(place, |it, key| it.with(key, event.part(key).clone()));
                return [_named(facts, "place", place)].into();
        }
        [_named(facts, "patch", patch(&["height"]))].into()
}
