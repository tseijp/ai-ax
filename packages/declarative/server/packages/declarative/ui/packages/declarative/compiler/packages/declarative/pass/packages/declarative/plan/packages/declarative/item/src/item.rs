use crate::flow::{pruned, squeezed, unwrapped};
use ai_ax_server_ui_compiler_pass_plan_share::{
        Draft, Json, blended, cloned, inserted, item_path, key_path, kid_path, merged, numbered, opened, page_path,
        section_path, slot_of,
};
use ai_ax_share_engine_port::carried;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

type Made = Result<Json, String>;

const _TEXTS: [&str; 5] = ["id", "kind", "label", "marks", "text"];

fn _is_using(item: &Json, col: &Json) -> bool {
        let Json::Map(all) = item else { return false };
        all.iter().any(|(key, it)| !_TEXTS.contains(&&**key) && (it == col || it.list().contains(col)))
}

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

fn _fitted(item: Json, given: &Json) -> Made {
        let is_field = item.str("kind") == "field";
        let is_wrong = given.part(if is_field { "text" } else { "col" }).is_true();
        let note = if is_field { "write the cell that the field shows" } else { "col needs kind: field" };
        if is_wrong { Err(note.into()) } else { Ok(item) }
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
        let (page, to, given) = (op.str("page"), op.str("to"), op.part("item"));
        let item = _fitted(merged(&Json::Map(Vec::new()), given), given)?;
        let is_aimed = op.part("container").is_true();
        let [sid, gid, kid] = parts(op.str(if is_aimed { "container" } else { "into" }));
        let is_group = draft.get(&item_path(page, sid, gid)).is_some_and(|it| it.str("kind") == "group");
        let is_nested = is_group && item.str("kind") == "group";
        if is_group && !is_nested {
                return Ok(_grouped(draft, page, [sid, gid, kid], item));
        }
        let to = if is_nested || is_aimed { sid } else { to };
        if draft.get(&section_path(page, to)).is_some() {
                let told = _put(draft, page, to, item);
                squeezed(draft, page, to, "");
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
        let is_twin = |it: &String| draft.get(it).is_some_and(|it| _is_using(it, item.part("col")));
        let is_shared = item.str("kind") == "field" && draft.whole(&page_path(page)).iter().any(is_twin);
        let left = if draft.get(&section_path(page, sid)).is_some() { sid } else { "" };
        let told = [
                ("text", "removed".into()),
                ("key", "".into()),
                ("section", Json::word(left)),
                ("shared", is_shared.into()),
                ("item", item),
        ];
        Ok(Json::map(told))
}

pub(crate) fn patch(draft: &mut Draft, op: &Json) -> Made {
        let (page, key) = (op.str("page"), op.str("id"));
        let found = draft.get(&key_path(page, key)).ok_or_else(|| format!("not found: {key}"))?;
        let (given, was) = (op.part("patch"), op.get("was").filter(|it| **it != Json::Null));
        let from = was.unwrap_or(found);
        let text = given
                .get("text")
                .and_then(Json::text)
                .filter(|_| from.part("marks").is_true() && given.get("marks").is_none());
        let kept = text.map(|it| carried(from.part("marks").list(), from.str("text"), it));
        let given = kept.into_iter().fold(given.clone(), |given, it| given.with("marks", it));
        let made = _fitted(merged(found, &was.map_or_else(|| given.clone(), |it| blended(it, &given, found))), &given)?;
        draft.put(key_path(page, key), made.clone());
        Ok(made.with("key", Json::word(key)).with("section", Json::word(parts(key)[0])))
}
