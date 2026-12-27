use crate::held::{held, lifted, tidied, told};
use crate::item::parts;
use crate::place::place;
use ai_ax_server_ui_compiler_pass_plan_share::{
        Draft, Json, inserted, item_path, kid_path, moved, numbered, opened, slot_of,
};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

type Made = Result<Json, String>;

pub(crate) fn shift(draft: &mut Draft, op: &Json) -> Made {
        let (page, into) = (op.str("page"), op.str("container"));
        let it = held(draft, page, op.str("id"))?;
        let from = if it.kid.is_empty() { it.sid.into() } else { format!("{}:{}", it.sid, it.gid) };
        let target = if into.is_empty() { &*from } else { into };
        let ([to, group, _], id) = (parts(target), it.item.str("id"));
        if op.str("before") == id {
                return Ok(told(op.str("id").into(), it.sid));
        }
        if group.is_empty() {
                return place(draft, &op.clone().with("container", Json::word(to)));
        }
        if target == op.str("id") {
                return Err(format!("cannot move into itself: {target}"));
        }
        if draft.get(&item_path(page, to, group)).is_none_or(|it| it.str("kind") != "group") {
                return Err(format!("not found: {target}"));
        }
        lifted(draft, page, &it, it.kid.is_empty());
        let is_merging = it.kid.is_empty() && it.item.str("kind") == "group";
        let rest = draft.kids(page, to, group);
        let at = slot_of(&rest, op.str("before"), false);
        let moved = if is_merging { it.kids.clone() } else { [it.item.clone()].into() };
        numbered(draft, [&rest[..at], &moved, &rest[at..]].concat(), &kid_path(page, to, group, ""));
        tidied(draft, page, &it, to, from != target);
        Ok(told(if is_merging { target.into() } else { format!("{target}:{id}") }, to))
}

pub(crate) fn eject(draft: &mut Draft, op: &Json) -> Made {
        let page = op.str("page");
        let it = held(draft, page, op.str("id"))?;
        let id = it.item.str("id");
        if it.kid.is_empty() && draft.items(page, it.sid).len() == 1 {
                moved(draft, page, it.sid, op.str("before"));
                return Ok(told(op.str("id").into(), it.sid));
        }
        lifted(draft, page, &it, true);
        let at = slot_of(&draft.sections(page), op.str("before"), false);
        let to = opened(draft, page, at, &Json::Null);
        let list = inserted(Vec::new(), it.item.clone(), 0);
        numbered(draft, list, &item_path(page, &to, ""));
        for kid in &it.kids {
                draft.put(kid_path(page, &to, id, kid.str("id")), Json::clone(kid));
        }
        tidied(draft, page, &it, &to, true);
        Ok(told(format!("{to}:{id}"), &to))
}
