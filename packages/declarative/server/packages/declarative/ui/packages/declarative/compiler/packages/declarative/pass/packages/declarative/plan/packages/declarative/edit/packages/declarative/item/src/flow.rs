use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, List, bare, item_path, kid_path, numbered, section_path};
use ai_ax_share_engine_port::{Place, TRACKS, compress, flow};
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) type Places = Vec<(String, Place)>;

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

pub(crate) fn squeezed(draft: &mut Draft, page: &str, sid: &str, kept: &str) {
        let list = draft.items(page, sid);
        let places = flow(list.iter().map(|it| &**it));
        if places.iter().all(|it| it.row == 0) {
                return;
        }
        let own = list.iter().zip(&places).find(|it| it.0.str("id") == kept).map(|it| it.1.span);
        let own = own.filter(|it| TRACKS - it >= (list.len() - 1) as f64);
        let is_kept = |it: &Json| own.is_some() && it.str("id") == kept;
        let spans = list.iter().zip(&places).filter(|it| !is_kept(it.0)).map(|it| it.1.span).collect::<Vec<f64>>();
        let mut rest = compress(&spans, TRACKS - own.unwrap_or(0.0)).into_iter();
        let fit = |it: &Rc<Json>| {
                let span = own.filter(|_| is_kept(it)).or_else(|| rest.next()).unwrap_or(1.0);
                Rc::new(bare(it, &["start", "width"]).with("span", span))
        };
        let list = list.iter().map(fit).collect();
        numbered(draft, list, &item_path(page, sid, ""));
}

// @NOTE undo が変更した section の cleanup。1 つだけの縦並びを解除し、並び順の番号を連番に振り直し、空なら削除する。幅は undo log の値のまま変えない
pub(crate) fn tidied(draft: &mut Draft, page: &str, sid: &str) {
        for gid in draft.items(page, sid).iter().filter(|it| it.str("kind") == "group").map(|it| it.str("id")) {
                let kids = draft.kids(page, sid, gid);
                numbered(draft, kids, &kid_path(page, sid, gid, ""));
                unwrapped(draft, page, sid, gid);
        }
        let list = draft.items(page, sid);
        numbered(draft, list, &item_path(page, sid, ""));
        pruned(draft, page, sid);
}

pub(crate) fn placed(list: &List) -> Places {
        list.iter().map(|it| it.str("id").into()).zip(flow(list.iter().map(|it| &**it))).collect()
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
