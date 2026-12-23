use crate::draft::{Draft, List};
use crate::list::{bare, inserted, merged, numbered, slot_of};
use crate::path::page_path;
use ai_ax_share::Json;
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

type Made = Result<Json, String>;

fn _found(draft: &Draft, page: &str) -> Result<Rc<Json>, String> {
        draft.get(&page_path(page)).cloned().ok_or_else(|| format!("not found: {page}"))
}

fn _free(draft: &Draft, page: &str) -> Result<(), String> {
        draft.get(&page_path(page)).map_or(Ok(()), |_| Err(format!("exists: {page}")))
}

fn _others(draft: &Draft, parent: &str, page: &str) -> List {
        draft.pages(parent).into_iter().filter(|it| it.str("id") != page).collect()
}

fn _family(draft: &Draft, page: &str) -> Vec<String> {
        let mut out = Vec::from([String::from(page)]);
        let mut at = 0;
        while at < out.len() {
                let kids: Vec<String> = draft.pages(&out[at]).iter().map(|it| it.str("id").into()).collect();
                out.extend(kids.into_iter().filter(|it| !out.contains(it)).collect::<Vec<_>>());
                at += 1;
        }
        out
}

fn _told(page: &str) -> Json {
        Json::map([("page", Json::word(page))])
}

fn _under(entry: Json, parent: &str) -> Json {
        if parent.is_empty() { bare(&entry, &["parent"]) } else { entry.with("parent", Json::word(parent)) }
}

pub(crate) fn add(draft: &mut Draft, op: &Json) -> Made {
        let (page, parent) = (op.str("page"), op.str("parent"));
        _free(draft, page)?;
        if !parent.is_empty() {
                let mother = _found(draft, parent)?;
                draft.put(page_path(parent), Json::clone(&mother).with("open", true));
        }
        let last = draft.pages(parent).last().and_then(|it| it.part("pos").num());
        let entry = merged(&Json::Map(Vec::new()), op.part("patch"));
        let named = entry.with("id", Json::word(page)).with("name", Json::word(page));
        let made = _under(named.with("pos", last.map_or(0.0, |it| it + 1.0)), parent);
        draft.put(page_path(page), made.clone());
        Ok(made)
}

pub(crate) fn del(draft: &mut Draft, op: &Json) -> Made {
        _found(draft, op.str("page"))?;
        let names = _family(draft, op.str("page"));
        names.iter().for_each(|it| draft.cut(&page_path(it)));
        let pages = names.into_iter().map(Json::from).collect::<Vec<Json>>();
        Ok(Json::map([("text", "deleted".into()), ("pages", pages.into())]))
}

pub(crate) fn name(draft: &mut Draft, op: &Json) -> Made {
        let (page, next) = (op.str("page"), op.str("name"));
        let entry = _found(draft, page)?;
        _free(draft, next)?;
        draft.copy(&page_path(page), &page_path(next));
        draft.cut(&page_path(page));
        let named = Json::clone(&entry).with("id", Json::word(next)).with("name", Json::word(next));
        draft.put(page_path(next), named);
        for kid in draft.pages(page) {
                draft.put(page_path(kid.str("id")), Json::clone(&kid).with("parent", Json::word(next)));
        }
        Ok(_told(next))
}

pub(crate) fn copy(draft: &mut Draft, op: &Json) -> Made {
        let (page, next) = (op.str("page"), op.str("name"));
        let entry = _found(draft, page)?;
        _free(draft, next)?;
        let list = draft.pages(entry.str("parent"));
        draft.copy(&page_path(page), &page_path(next));
        let made = bare(&entry, &["home"]).with("id", Json::word(next)).with("name", Json::word(next));
        let at = slot_of(&list, page, true);
        numbered(draft, inserted(list, made.into(), at), "pages/");
        Ok(_told(next))
}

pub(crate) fn shift(draft: &mut Draft, op: &Json) -> Made {
        let (page, parent) = (op.str("page"), op.str("parent"));
        let entry = _found(draft, page)?;
        if !parent.is_empty() {
                _found(draft, parent)?;
        }
        if _family(draft, page).iter().any(|it| it == parent) {
                return Err("cannot nest into itself".into());
        }
        let list = _others(draft, entry.str("parent"), page);
        numbered(draft, list, "pages/");
        let list = _others(draft, parent, page);
        let at = slot_of(&list, op.str("before"), false);
        numbered(draft, inserted(list, _under(Json::clone(&entry), parent).into(), at), "pages/");
        Ok(_told(page))
}

pub(crate) fn patch(draft: &mut Draft, op: &Json) -> Made {
        let page = op.str("page");
        let made = merged(&*_found(draft, page)?, op.part("patch"));
        draft.put(page_path(page), made.clone());
        Ok(made)
}
