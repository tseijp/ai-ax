#![no_std]

extern crate alloc;

mod grid;
mod land;
mod list;
mod plan;
mod size;
mod spot;
mod unit;

use ai_ax_client_share::{Json, kept};

const _READS: [(&str, &[&str]); 10] = [
        ("boot", &[]),
        ("lens", &[]),
        ("select", &[]),
        ("active", &["active", "page"]),
        ("grab", &[]),
        ("hover", &[]),
        ("drop", &["slide"]),
        ("stretch", &[]),
        ("stretched", &["slide"]),
        ("landed", &[]),
];

fn _parse(event: &Json) -> Option<Json> {
        let is_on = |key: &str| event.part(key).is_true();
        match event.str("type") {
                "select" if event.part("id").text().is_none() => None,
                "hover" if !is_on("scene") => None,
                "stretch" if !is_on("reach") && !is_on("isVertical") => None,
                "drop" if !is_on("isMoved") => {
                        let id = if is_on("isSection") { "".into() } else { event.part("id").clone() };
                        Some(kept(event, &["page"]).with("type", "select").with("id", id).with("isKept", true))
                }
                _ => Some(event.clone()),
        }
}

fn _fresh() -> Json {
        let lost = ["spot", "sized", "ghost"].map(|it| (it, Json::Null));
        lost.into_iter().fold(Json::map([("calls", Json::map([]))]), |it, (key, value)| it.with(key, value))
}

fn _compile(event: &Json, facts: &Json) -> Json {
        _parse(event).map(|it| plan::plan(&it, facts)).unwrap_or_default().into()
}

ai_ax_client_share::area!(_compile, _READS, fresh _fresh);
