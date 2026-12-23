use crate::draft::{Draft, List};
use crate::item::parts;
use crate::list::{Places, numbered, placed, pruned, settled, unwrapped};
use crate::path::{item_path, key_path, kid_path};
use ai_ax_share::Json;
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) struct Held<'a> {
        pub(crate) sid: &'a str,
        pub(crate) gid: &'a str,
        pub(crate) kid: &'a str,
        pub(crate) item: Rc<Json>,
        pub(crate) kids: List,
        pub(crate) places: Places,
}

pub(crate) fn held<'a>(draft: &Draft, page: &str, key: &'a str) -> Result<Held<'a>, String> {
        let [sid, gid, kid] = parts(key);
        let found = draft.get(&key_path(page, key)).filter(|_| !gid.is_empty());
        let item = found.cloned().ok_or_else(|| format!("not found: {key}"))?;
        let is_group = item.str("kind") == "group" && kid.is_empty();
        let kids = if is_group { draft.kids(page, sid, gid) } else { Vec::new() };
        Ok(Held { sid, gid, kid, item, kids, places: placed(&draft.items(page, sid)) })
}

pub(crate) fn lifted(draft: &mut Draft, page: &str, it: &Held, is_settled: bool) {
        if !it.kid.is_empty() {
                draft.cut(&kid_path(page, it.sid, it.gid, it.kid));
                let list = draft.kids(page, it.sid, it.gid);
                return numbered(draft, list, &kid_path(page, it.sid, it.gid, ""));
        }
        draft.cut(&item_path(page, it.sid, it.gid));
        settled(draft, page, it.sid, if is_settled { &it.places } else { const { &Vec::new() } });
}

pub(crate) fn tidied(draft: &mut Draft, page: &str, it: &Held, to: &str, is_out: bool) {
        if !it.kid.is_empty() && is_out {
                unwrapped(draft, page, it.sid, it.gid);
        }
        if it.sid != to {
                pruned(draft, page, it.sid);
        }
}

pub(crate) fn told(key: String, sid: &str) -> Json {
        Json::map([("key", key.into()), ("section", Json::word(sid))])
}
