use crate::draft::{Draft, List};
use crate::path::{item_path, kid_path, section_path};
use crate::table::tabled;
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;

pub fn merged(found: &Json, patch: &Json) -> Json {
        let Json::Map(parts) = patch else { return found.clone() };
        let given = parts.iter().filter(|it| it.0 != "id");
        let Json::Map(mut all) = given.fold(found.clone(), |it, (key, value)| it.with(key.clone(), value.clone()))
        else {
                return found.clone();
        };
        all.retain(|it| it.1 != Json::Null);
        Json::Map(all)
}

pub fn blended(was: &Json, mine: &Json, now: &Json) -> Json {
        let tables = [was, mine, now].map(|it| it.part("rows"));
        let is_table = tables.iter().all(|it| !it.list().is_empty());
        let mine = &if is_table { mine.clone().with("rows", tabled(tables)) } else { mine.clone() };
        let is_texts = [was, mine, now].iter().all(|it| matches!(it.part("text"), Json::Null | Json::Text(_)));
        let is_same =
                |key: &str| was.part(key) == now.part(key) || !(was.part(key).is_true() || now.part(key).is_true());
        if !is_texts || ["text", "marks"].into_iter().all(is_same) {
                return mine.clone();
        }
        let made = ai_ax_share_engine_port::merged(was, mine, now);
        ["text", "marks"].into_iter().fold(mine.clone(), |mine, key| mine.with(key, made.part(key).clone()))
}

pub fn slot_of(list: &List, id: &str, is_after: bool) -> usize {
        let found = list.iter().position(|it| it.str("id") == id);
        found.map_or(list.len(), |at| at + usize::from(is_after))
}

pub fn inserted(mut list: List, item: Rc<Json>, at: usize) -> List {
        list.insert(at.min(list.len()), item);
        list
}

pub fn numbered(draft: &mut Draft, list: List, head: &str) {
        for (at, it) in list.into_iter().enumerate() {
                let path = format!("{head}{}", it.str("id"));
                draft.put(path, Rc::unwrap_or_clone(it).with("pos", at as f64));
        }
}

pub fn opened(draft: &mut Draft, page: &str, at: usize, given: &Json) -> String {
        let sid = draft.next_id(page, "s");
        let style = Json::map([("style", "1".into())]);
        let section = merged(&style, given).with("id", sid.clone()).with("kind", "grid");
        let list = inserted(draft.sections(page), section.into(), at);
        numbered(draft, list, &section_path(page, ""));
        sid
}

pub fn cloned(draft: &mut Draft, page: &str, [sid, id]: [&str; 2], to: &str, pos: usize) -> Option<String> {
        let item = Json::clone(draft.get(&item_path(page, sid, id))?);
        let (kids, next) = (draft.kids(page, sid, id), draft.next_id(page, "e"));
        draft.put(item_path(page, to, &next), item.with("id", next.clone()).with("pos", pos as f64));
        for (at, kid) in kids.into_iter().enumerate() {
                let own = draft.next_id(page, "e");
                let made = Rc::unwrap_or_clone(kid).with("id", own.clone()).with("pos", at as f64);
                draft.put(kid_path(page, to, &next, &own), made);
        }
        Some(next)
}
