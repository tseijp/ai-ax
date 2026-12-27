use crate::flow::{Places, place_of, placed, squeezed};
use crate::held::{held, lifted, tidied, told};
use crate::item::parts;
use ai_ax_server_ui_compiler_pass_plan_share::{
        Draft, Json, bare, inserted, item_path, kid_path, numbered, section_path, slot_of,
};
use ai_ax_share_engine_port::{TRACKS, clamp};
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

fn _given(list: &Json, id: &str, key: &str) -> Option<f64> {
        let found = list.list().iter().find(|it| it.str("id").rsplit(':').next() == Some(id));
        found.and_then(|it| it.part(key).num()).filter(|it| it.is_finite())
}

pub(crate) fn place(draft: &mut Draft, op: &Json) -> Result<Json, String> {
        let (page, others) = (op.str("page"), op.part("others"));
        let it = held(draft, page, op.str("id"))?;
        let (id, into) = (it.item.str("id"), op.str("container"));
        let to = if into.is_empty() { it.sid } else { parts(into)[0] };
        draft.get(&section_path(page, to)).ok_or_else(|| format!("not found: {into}"))?;
        let (is_own, was) = (it.sid == to && it.kid.is_empty(), draft.items(page, to));
        lifted(draft, page, &it, it.sid != to);
        let rest = draft.items(page, to);
        let base: Places = if is_own { it.places.clone() } else { placed(&rest) };
        let number = |key: &str| op.part(key).num();
        let start = number("start").filter(|it| *it >= 0.0);
        let old = place_of(&base, id).filter(|_| is_own).map(|it| it.span);
        let own = number("span").filter(|it| *it > 0.0).map(|it| clamp(it, 1.0, TRACKS));
        let mine = own.or(old).or_else(|| it.item.part("span").num());
        let kept = bare(&it.item, if mine.is_some() { &["start", "width"] } else { &["start"] });
        let wide = mine.map_or(kept.clone(), |it| kept.with("span", it));
        let tall = number("height").filter(|it| *it > 0.0).map_or(wide.clone(), |it| wide.with("height", it));
        let moved = start.map_or(tall.clone(), |it| tall.with("start", clamp(it, 0.0, TRACKS - 1.0)));
        let put = |found: &Rc<Json>| {
                let (own, at) = (found.str("id"), place_of(&base, found.str("id")));
                let span = _given(others, own, "span").or(at.map(|it| it.span)).unwrap_or(1.0);
                let from = _given(others, own, "start").or(at.map(|it| it.start)).unwrap_or(0.0);
                let made = bare(found, &["start"]).with("span", span);
                Rc::new(if start.is_some() { made.with("start", from) } else { made })
        };
        let list: Vec<Rc<Json>> = rest.iter().map(put).collect();
        let is_still = is_own && into.is_empty() && op.str("before").is_empty();
        let is_ahead = |on: &&Rc<Json>| on.part("pos").num() < it.item.part("pos").num();
        let first = |edge: f64| list.iter().position(|it| it.part("start").num().is_some_and(|it| it >= edge));
        let at = match moved.part("start").num().filter(|_| start.is_some()) {
                Some(edge) => first(edge).unwrap_or(list.len()),
                None if is_still => rest.iter().filter(is_ahead).count(),
                None => slot_of(&list, op.str("before"), false),
        };
        numbered(draft, inserted(list, moved.into(), at), &item_path(page, to, ""));
        for kid in &it.kids {
                let span = _given(op.part("items"), kid.str("id"), "span").map(|it| clamp(it, 1.0, TRACKS));
                let made = span.map_or(Json::clone(kid), |it| Json::clone(kid).with("span", it));
                draft.put(kid_path(page, to, id, kid.str("id")), made);
        }
        tidied(draft, page, &it, it.sid, true);
        squeezed(draft, page, to, own.map_or("", |_| id));
        tidied(draft, page, &it, to, false);
        let is_bare = ["height", "span", "start"].iter().all(|key| number(key).is_none());
        if is_own && is_bare && placed(&draft.items(page, to)) == it.places {
                numbered(draft, was, &item_path(page, to, ""));
        }
        Ok(told(format!("{to}:{id}"), to))
}
