use crate::draft::Draft;
use crate::list::{cloned, inserted, merged, numbered, opened, pruned, slot_of, squeezed, unwrapped};
use crate::path::{item_path, key_path, kid_path, section_path};
use ai_ax_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

type Made = Result<Json, String>;

pub(crate) fn parts(key: &str) -> [&str; 3] {
        let mut all = key.split(':');
        [all.next().unwrap_or(""), all.next().unwrap_or(""), all.next().unwrap_or("")]
}

fn _told(id: &str, key: String, sid: &str) -> Json {
        Json::map([("id", Json::word(id)), ("key", key.into()), ("section", Json::word(sid))])
}

fn _found(draft: &Draft, page: &str, key: &str) -> Result<Json, String> {
        let found = draft.get(&key_path(page, key)).filter(|_| key.contains(':'));
        found.map(|it| Json::clone(it)).ok_or_else(|| format!("not found: {key}"))
}

fn _grouped(draft: &mut Draft, page: &str, [sid, gid, kid]: [&str; 3], item: Json) -> Json {
        let kids = draft.kids(page, sid, gid);
        let id = draft.next_id(page, "e");
        let at = slot_of(&kids, kid, true);
        let list = inserted(kids, item.with("id", id.clone()).into(), at);
        numbered(draft, list, &kid_path(page, sid, gid, ""));
        _told(&id, format!("{sid}:{gid}:{id}"), sid)
}

fn _put(draft: &mut Draft, page: &str, sid: &str, item: Json) -> Json {
        let id = draft.next_id(page, "e");
        let pos = draft.items(page, sid).len() as f64;
        draft.put(item_path(page, sid, &id), item.with("id", id.clone()).with("pos", pos));
        _told(&id, format!("{sid}:{id}"), sid)
}

pub(crate) fn add(draft: &mut Draft, op: &Json) -> Made {
        let (page, to, item) = (op.str("page"), op.str("to"), merged(&Json::Map(Vec::new()), op.part("item")));
        let [sid, gid, kid] = parts(op.str("into"));
        if draft.get(&item_path(page, sid, gid)).is_some_and(|it| it.str("kind") == "group") {
                return Ok(_grouped(draft, page, [sid, gid, kid], item));
        }
        if draft.get(&section_path(page, to)).is_some() {
                let told = _put(draft, page, to, item);
                squeezed(draft, page, to);
                return Ok(told);
        }
        let at = slot_of(&draft.sections(page), op.str("after"), true);
        let sid = opened(draft, page, at, &Json::Null);
        Ok(_put(draft, page, &sid, item))
}

pub(crate) fn copy(draft: &mut Draft, op: &Json) -> Made {
        let (page, key) = (op.str("page"), op.str("id"));
        let (item, [sid, id, kid]) = (_found(draft, page, key)?, parts(key));
        if !kid.is_empty() {
                return Ok(_grouped(draft, page, [sid, id, kid], item));
        }
        let at = slot_of(&draft.sections(page), sid, true);
        let to = opened(draft, page, at, &Json::Null);
        let next = cloned(draft, page, [sid, id], &to, 0).unwrap_or_default();
        Ok(_told(&next, format!("{to}:{next}"), &to))
}

pub(crate) fn del(draft: &mut Draft, op: &Json) -> Made {
        let (page, key) = (op.str("page"), op.str("id"));
        let (item, [sid, id, kid]) = (_found(draft, page, key)?, parts(key));
        draft.cut(&key_path(page, key));
        if kid.is_empty() {
                let list = draft.items(page, sid);
                numbered(draft, list, &item_path(page, sid, ""));
        } else {
                let list = draft.kids(page, sid, id);
                numbered(draft, list, &kid_path(page, sid, id, ""));
                unwrapped(draft, page, sid, id);
        }
        pruned(draft, page, sid);
        let left = if draft.get(&section_path(page, sid)).is_some() { sid } else { "" };
        let told = [("text", "removed".into()), ("key", "".into()), ("section", Json::word(left)), ("item", item)];
        Ok(Json::map(told))
}

pub(crate) fn patch(draft: &mut Draft, op: &Json) -> Made {
        let (page, key) = (op.str("page"), op.str("id"));
        let found = draft.get(&key_path(page, key)).ok_or_else(|| format!("not found: {key}"))?;
        let made = merged(found, op.part("patch"));
        draft.put(key_path(page, key), made.clone());
        Ok(made.with("key", Json::word(key)).with("section", Json::word(parts(key)[0])))
}
