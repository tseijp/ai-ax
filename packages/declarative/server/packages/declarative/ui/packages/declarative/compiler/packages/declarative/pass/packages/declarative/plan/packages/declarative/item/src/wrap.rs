use crate::flow::{place_of, placed, squeezed};
use crate::held::{held, lifted, tidied, told};
use crate::item::parts;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, List, item_path, kid_path, numbered};
use ai_ax_share_engine_port::TRACKS;
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;

fn _pushed(draft: &mut Draft, page: &str, [sid, gid]: [&str; 2], from: f64, edge: f64) {
        let start = |it: &Rc<Json>| it.part("start").num().unwrap_or(edge);
        let is_left = |it: &Rc<Json>| it.str("id") != gid && start(it) < edge;
        let mut lefts: List = draft.items(page, sid).into_iter().filter(is_left).collect();
        lefts.sort_by(|a, b| start(b).total_cmp(&start(a)));
        let mut cursor = from;
        for it in lefts {
                let span = it.part("span").num().unwrap_or(1.0);
                if start(&it) + span <= cursor {
                        continue;
                }
                cursor = f64::max(0.0, cursor - span);
                draft.put(item_path(page, sid, it.str("id")), Json::clone(&it).with("start", cursor));
        }
}

pub(crate) fn wrap(draft: &mut Draft, op: &Json) -> Result<Json, String> {
        let (page, key, target) = (op.str("page"), op.str("id"), op.str("target"));
        let ([to, eid, _], refused) = (parts(target), format!("cannot wrap: {key} -> {target}"));
        let it = held(draft, page, key).map_err(|_| refused.clone())?;
        let kind = draft.get(&item_path(page, to, eid)).map(|it| String::from(it.str("kind")));
        if kind.ok_or_else(|| refused.clone())? == "group" {
                return Err(if key == target { refused } else { "target is already a group".into() });
        }
        if key == target || (it.sid, it.gid) == (to, eid) {
                return Err(refused);
        }
        let far = if it.sid == to { it.places.clone() } else { placed(&draft.items(page, to)) };
        let own = it.item.part("span").num().filter(|_| !it.kid.is_empty());
        let near = own.or_else(|| place_of(&it.places, it.gid).map(|it| it.span)).unwrap_or(1.0);
        let place = place_of(&far, eid);
        let span = f64::max(near, place.map_or(1.0, |it| it.span)).min(TRACKS);
        let gid = draft.next_id(page, "e");
        lifted(draft, page, &it, true);
        let kept = draft.get(&item_path(page, to, eid)).cloned().ok_or(refused)?;
        let start = place.map(|it| it.start.min(TRACKS - span));
        draft.cut(&item_path(page, to, eid));
        let pos = kept.part("pos").clone();
        let group =
                Json::map([("id", Json::word(&gid)), ("pos", pos), ("kind", "group".into()), ("span", span.into())]);
        draft.put(item_path(page, to, &gid), start.map_or(group.clone(), |at| group.with("start", at)));
        let is_group = it.item.str("kind") == "group" && it.kid.is_empty();
        let moved = if is_group { it.kids.clone() } else { [it.item.clone()].into() };
        let pair = if op.str("side") == "top" { [moved, [kept].into()] } else { [[kept].into(), moved] };
        numbered(draft, pair.concat(), &kid_path(page, to, &gid, ""));
        if let Some((from, edge)) = start.zip(place.map(|it| it.start)).filter(|it| it.0 < it.1) {
                _pushed(draft, page, [to, &gid], from, edge);
        }
        tidied(draft, page, &it, it.sid, true);
        squeezed(draft, page, to, "");
        tidied(draft, page, &it, to, false);
        let tail = if is_group { String::new() } else { format!(":{}", it.item.str("id")) };
        Ok(told(format!("{to}:{gid}{tail}"), to))
}
