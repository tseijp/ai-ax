use crate::kind::kind_of;
use ai_ax_server_r2_share::{FOLDER, Json, TRASH, base_of, parent_of};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn rel_of(id: &str) -> &str {
        id.strip_prefix(TRASH).and_then(|it| it.strip_prefix('/')).unwrap_or(id)
}

pub(crate) fn ancestors(id: &str) -> impl Iterator<Item = &str> {
        id.match_indices('/').map(move |it| &id[..it.0]).filter(|it| *it != TRASH)
}

pub(crate) fn numbered(name: &str, dir: &str, at: usize) -> String {
        let name = if at == 0 {
                String::from(name)
        } else {
                let cut = name.rfind('.').filter(|it| *it > 0).unwrap_or(name.len());
                format!("{}({at}){}", &name[..cut], &name[cut..])
        };
        if dir.is_empty() { name } else { format!("{dir}/{name}") }
}

pub(crate) fn moved(entry: &Json, from: &str, to: &str) -> Json {
        let id = [to, entry.str("id").strip_prefix(from).unwrap_or("")].concat();
        let is_gone = rel_of(&id) != id;
        let kind = if entry.str("kind") == FOLDER { FOLDER } else { kind_of(&id, entry.str("kind")) };
        let parts = [("id", &*id), ("name", base_of(&id)), ("parent", parent_of(rel_of(&id))), ("kind", kind)];
        let made = parts.into_iter().fold(entry.clone(), |it, part| it.with(part.0, Json::word(part.1)));
        let Json::Map(mut items) = made else { return made };
        items.retain(|it| it.0 != "trashed");
        items.extend(is_gone.then(|| ("trashed".into(), true.into())));
        Json::Map(items)
}

pub(crate) fn is_within(id: &str, root: &str) -> bool {
        id.strip_prefix(root).is_some_and(|it| it.is_empty() || it.starts_with('/'))
}

pub(crate) fn repinned(pins: &Json, from: &str, to: Option<&str>) -> Json {
        let pin = |it: &Json| {
                let id = it.text()?;
                if !is_within(id, from) {
                        return Some(it.clone());
                }
                to.map(|to| [to, &id[from.len()..]].concat().into())
        };
        pins.list().iter().filter_map(pin).collect::<Vec<Json>>().into()
}
