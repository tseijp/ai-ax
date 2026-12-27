use ai_ax_server_ui_compiler_pass_plan_share::{
        Draft, Json, bare, cloned, merged, moved, numbered, opened, seated, section_path, slot_of,
};
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

type Made = Result<Json, String>;

fn _found(draft: &Draft, op: &Json) -> Result<Rc<Json>, String> {
        let found = draft.get(&section_path(op.str("page"), op.str("id")));
        found.cloned().ok_or_else(|| format!("not found: {}", op.str("id")))
}

fn _told(id: &str, key: &str) -> Json {
        Json::map([("id", Json::word(id)), ("key", Json::word(key)), ("section", Json::word(id))])
}

pub(crate) fn add(draft: &mut Draft, op: &Json) -> Made {
        let page = op.str("page");
        let at = slot_of(&draft.sections(page), op.str("after"), true);
        let sid = opened(draft, page, at, op.part("section"));
        let mut keys: Vec<Json> = Vec::new();
        for (pos, item) in op.part("items").list().iter().enumerate() {
                keys.push(format!("{sid}:{}", seated(draft, page, &sid, item, pos)).into());
        }
        let key = String::from(keys.first().and_then(Json::text).unwrap_or(&sid));
        Ok(_told(&sid, &key).with("keys", keys))
}

pub(crate) fn copy(draft: &mut Draft, op: &Json) -> Made {
        let (page, id) = (op.str("page"), op.str("id"));
        let found = _found(draft, op)?;
        let at = slot_of(&draft.sections(page), id, true);
        let sid = opened(draft, page, at, &found);
        for (pos, item) in draft.items(page, id).iter().enumerate() {
                cloned(draft, page, [id, item.str("id")], &sid, pos);
        }
        Ok(_told(&sid, &sid))
}

pub(crate) fn del(draft: &mut Draft, op: &Json) -> Made {
        let (page, id) = (op.str("page"), op.str("id"));
        _found(draft, op)?;
        let list = draft.sections(page);
        let at = slot_of(&list, id, false);
        let near = if at > 0 { list.get(at - 1) } else { list.get(1) };
        let next = near.map_or("", |it| it.str("id"));
        draft.cut(&section_path(page, id));
        let list = draft.sections(page);
        numbered(draft, list, &section_path(page, ""));
        Ok(Json::map([("text", "removed".into()), ("key", "".into()), ("section", Json::word(next))]))
}

pub(crate) fn shift(draft: &mut Draft, op: &Json) -> Made {
        let id = op.str("id");
        _found(draft, op)?;
        moved(draft, op.str("page"), id, op.str("before"));
        Ok(bare(&_told(id, id), &["id"]))
}

pub(crate) fn patch(draft: &mut Draft, op: &Json) -> Made {
        let (page, id) = (op.str("page"), op.str("id"));
        let made = merged(&*_found(draft, op)?, op.part("patch"));
        draft.put(section_path(page, id), made.clone());
        Ok(made.with("key", Json::word(id)).with("section", Json::word(id)))
}
