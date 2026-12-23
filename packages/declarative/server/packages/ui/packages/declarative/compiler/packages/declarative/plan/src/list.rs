use crate::draft::{Draft, List};
use crate::flow::{Place, flow, span_of};
use crate::path::{item_path, kid_path, section_path};
use ai_ax_share::{Json, compress};
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) type Places = Vec<(String, Place)>;

pub(crate) fn bare(item: &Json, keys: &[&str]) -> Json {
        let Json::Map(parts) = item else { return Json::Map(Vec::new()) };
        Json::Map(parts.iter().filter(|it| !keys.contains(&&*it.0)).cloned().collect())
}

pub(crate) fn merged(found: &Json, patch: &Json) -> Json {
        let Json::Map(parts) = patch else { return found.clone() };
        let given = parts.iter().filter(|it| it.0 != "id");
        let Json::Map(mut all) = given.fold(found.clone(), |it, (key, value)| it.with(key.clone(), value.clone())) else {
                return found.clone();
        };
        all.retain(|it| it.1 != Json::Null);
        Json::Map(all)
}

pub(crate) fn slot_of(list: &List, id: &str, is_after: bool) -> usize {
        let found = list.iter().position(|it| it.str("id") == id);
        found.map_or(list.len(), |at| at + usize::from(is_after))
}

pub(crate) fn inserted(mut list: List, item: Rc<Json>, at: usize) -> List {
        list.insert(at.min(list.len()), item);
        list
}

pub(crate) fn numbered(draft: &mut Draft, list: List, head: &str) {
        for (at, it) in list.into_iter().enumerate() {
                let path = format!("{head}{}", it.str("id"));
                draft.put(path, Rc::unwrap_or_clone(it).with("pos", at as f64));
        }
}

pub(crate) fn opened(draft: &mut Draft, page: &str, at: usize, given: &Json) -> String {
        let sid = draft.next_id(page, "s");
        let style = Json::map([("style", "1".into())]);
        let section = merged(&style, given).with("id", sid.clone()).with("kind", "grid");
        let list = inserted(draft.sections(page), section.into(), at);
        numbered(draft, list, &section_path(page, ""));
        sid
}

pub(crate) fn pruned(draft: &mut Draft, page: &str, sid: &str) {
        if !draft.items(page, sid).is_empty() {
                return;
        }
        draft.cut(&section_path(page, sid));
        let list = draft.sections(page);
        numbered(draft, list, &section_path(page, ""));
}

pub(crate) fn unwrapped(draft: &mut Draft, page: &str, sid: &str, gid: &str) {
        let (path, kids) = (item_path(page, sid, gid), draft.kids(page, sid, gid));
        let Some(group) = draft.get(&path).filter(|it| it.str("kind") == "group").cloned() else { return };
        if kids.len() > 1 {
                return;
        }
        draft.cut(&path);
        for kid in kids {
                let given = ["pos", "span", "start", "width"].into_iter();
                let all = given.filter_map(|key| group.get(key).map(|it| (key, it.clone())));
                let made = all.fold(Json::clone(&kid), |it, (key, value)| it.with(key, value));
                draft.put(item_path(page, sid, kid.str("id")), made);
        }
}

pub(crate) fn squeezed(draft: &mut Draft, page: &str, sid: &str) {
        let list = draft.items(page, sid);
        if flow(&list).iter().all(|it| it.row == 0) {
                return;
        }
        let spans: Vec<f64> = list.iter().map(|it| span_of(it, list.len())).collect();
        let fit = |(it, span): (&Rc<Json>, f64)| Rc::new(bare(it, &["start", "width"]).with("span", span));
        let list = list.iter().zip(compress(&spans)).map(fit).collect();
        numbered(draft, list, &item_path(page, sid, ""));
}

pub(crate) fn placed(list: &List) -> Places {
        list.iter().map(|it| it.str("id").into()).zip(flow(list)).collect()
}

pub(crate) fn place_of<'a>(places: &'a Places, id: &str) -> Option<&'a Place> {
        places.iter().find(|it| it.0 == id).map(|it| &it.1)
}

pub(crate) fn settled(draft: &mut Draft, page: &str, sid: &str, places: &Places) {
        let fixed = |it: &Rc<Json>| match place_of(places, it.str("id")) {
                Some(at) => Json::clone(it).with("start", at.start).with("span", at.span).into(),
                None => it.clone(),
        };
        let list = draft.items(page, sid).iter().map(fixed).collect();
        numbered(draft, list, &item_path(page, sid, ""));
}

pub(crate) fn cloned(draft: &mut Draft, page: &str, [sid, id]: [&str; 2], to: &str, pos: usize) -> Option<String> {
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
