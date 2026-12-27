#![no_std]

extern crate alloc;

mod grid;
mod land;
mod list;
mod plan;
mod size;
mod spot;
mod unit;

use ai_ax_client_share_patch::{Json, kept};
use ai_ax_share_engine_port::{TRACKS, flow};
use alloc::vec::Vec;

const _READS: [(&str, &[&str]); 12] = [
        ("boot", &[]),
        ("lens", &[]),
        ("select", &[]),
        ("active", &["active", "page"]),
        ("grab", &[]),
        ("hover", &[]),
        ("drop", &["slide"]),
        ("stretch", &[]),
        ("stretched", &["slide"]),
        ("cancel", &[]),
        ("landed", &[]),
        ("paste", &["slide"]),
];

fn _parse(event: &Json) -> Option<Json> {
        let is_on = |key: &str| event.part(key).is_true();
        match event.str("type") {
                "select" if event.part("id").text().is_none() => None,
                "hover" if !is_on("scene") => None,
                "paste" if event.part("items").list().is_empty() => None,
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

fn _seen(name: &str, _: &Json, args: &Json) -> Option<Json> {
        let base = flow(args.part("items").list().iter());
        let fit = unit::seated(&base, args.part("cols").num().unwrap_or(TRACKS));
        let made = base.iter().zip(fit).map(|(it, [start, span])| [start.into(), span.into(), it.span.into()].into());
        (name == "flow").then(|| made.collect::<Vec<Json>>().into())
}

ai_ax_client_share_patch::area!(_compile, _READS, fresh _fresh, seen _seen);
