use crate::aim::{commit, edit, moved, picked, whole};
use crate::ask::{ended, sought, want_of};
use crate::laid::is_over;
use crate::land::{first, found, last, walk};
use crate::moved::{followed, sized};
use crate::roll::{clamp, committed, fit, freed, look, scroll, slide, sort, typed};
use ai_ax_client_db_share_compiler_share::{Json, Snap, WIDE, asked, fresh, kept, one, print, send, shut, state, told};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _is_out(row: &Json, snap: &Snap) -> bool {
        let end = snap.rows.last().and_then(|it| it.part("0").num());
        let is_first = row.num() < Some(first(snap));
        let is_near = is_first || (row.num() >= Some(snap.num("top")) && (snap.is_end() || end >= row.num()));
        let is_left = *snap.facts.part("seat") == Json::Null && snap.facts.part("at").part("4") != row;
        found(row, snap).is_none() && row.num() > Some(0.0) && if snap.is_flat() { is_near } else { is_left }
}

fn _settled(snap: &Snap) -> Option<Vec<Json>> {
        let edit = snap.facts.part("edit");
        let (row, col) = (edit.part("row"), edit.part("col"));
        if !edit.is_true() || *col == Json::Null || snap.facts.part("shown") != snap.facts.part("page") {
                return None;
        }
        let cut = |note: String| state([("edit", Json::Null), ("at", Json::Null), ("note", note.into())]);
        if !col.is_true() || row.num() == Some(-1.0) {
                return Some([cut(format!("編集中の cell が無くなりました: {}", edit.str("text")))].into());
        }
        if _is_out(row, snap) {
                return Some([one(cut("".into())), committed(snap)].concat());
        }
        let sel = snap.sel()?;
        if *row == Json::Null {
                return Some([state([("edit", edit.clone().with("row", snap.row(sel.0)?.clone()))])].into());
        }
        let slot = if *row == Json::Num(0.0) { Some(-1.0) } else { found(row, snap) };
        let next = slot.zip(snap.index_of(col)).filter(|it| *it != sel)?;
        Some([state([("at", snap.aimed(snap.place(next.0), next.1, next.1))])].into())
}

fn _boot(snap: &Snap) -> Vec<Json> {
        if !snap.facts.part("moved").list().is_empty() {
                return followed(snap);
        }
        let wanted = want_of(snap);
        let key: Json = print(&wanted).into();
        let is_still = *snap.facts.part("want") == key && *snap.facts.part("got") == key;
        let settled = || if is_still { _settled(snap) } else { None };
        if let Some(it) = ended(snap).or_else(|| sought(snap)).or_else(settled) {
                return it;
        }
        let [want, got] = ["want", "got"].map(|it| snap.facts.part(it));
        if wanted == Json::Null {
                return snap.facts.part("pages").list().first().map(|it| fresh(it.clone())).into_iter().collect();
        }
        let (at, is_seen) = (snap.num(snap.key()), got == want && snap.facts.part("shown") == snap.facts.part("page"));
        if *want == key && is_seen && snap.num("count") == 0.0 && at > first(snap) {
                return one(state([(snap.key(), walk(last(snap), 1.0 - snap.num("tall"), snap).into())]));
        }
        if *want == key && !(got == want && snap.facts.str("shown").is_empty()) {
                let is_cut = got == want && snap.facts.str("lost") == "far";
                return is_cut.then(|| state([("far", Json::Null)])).into_iter().collect();
        }
        let next = state([("want", key.clone()), ("got", "".into()), ("asked", wanted.part("cols").clone())]);
        [next, told(wanted, "got", key)].into()
}

fn _menu(event: &Json, snap: &Snap) -> Vec<Json> {
        let [slot, index] = ["slot", "index"].map(|it| event.part(it).num().unwrap_or(-2.0));
        let is_kept = is_over(event.str("kind"), (slot, index), snap);
        let aim = || snap.aimed(snap.place(slot), index, index);
        let [at, far] = ["at", "far"].map(|it| snap.facts.part(it).clone());
        let at = if is_kept || slot < -1.0 || index < 0.0 { at } else { aim() };
        let far = if is_kept { far } else { Json::Null };
        let menu = kept(event, &["kind", "slot", "index", "x", "y"]);
        let menu = menu
                .with("row", snap.row(slot).cloned().unwrap_or_default())
                .with("col", snap.col(index).cloned().unwrap_or_default());
        let is_line = match event.str("kind") {
                "row" => slot >= 0.0 && slot < snap.rows.len() as f64,
                "col" => index >= 0.0 && !snap.rows.is_empty(),
                _ => false,
        };
        if is_line && !is_kept {
                return [whole(event, snap), one(state([("menu", menu)]))].concat();
        }
        [committed(snap), one(state([("menu", menu), ("edit", Json::Null), ("at", at), ("far", far)]))].concat()
}

pub fn view(event: &Json, snap: &Snap) -> Option<Vec<Json>> {
        let part = |key: &str| event.part(key).clone();
        let mine = |kind: &'static str| one(send(kind, [("id", snap.facts.part("id").clone())]));
        Some(match event.str("type") {
                "boot" | "settle" => _boot(snap),
                "sync" => one(state([("want", "".into())])),
                "page" => [committed(snap), one(fresh(part("page")))].concat(),
                "pick" => picked(event, snap),
                "whole" => whole(event, snap),
                "leave" => freed(snap, snap.at().map(|_| Json::map([("at", Json::Null), ("far", Json::Null)]))),
                "edit" => edit(event, snap),
                "type" => typed(event, snap),
                "commit" => commit(event, snap),
                "cancel" => one(state([("edit", Json::Null)])),
                "move" => moved(event, snap),
                "scroll" => scroll(event, snap),
                "slide" => slide(event, snap),
                "fit" => fit(event, snap),
                "size" => sized(event, snap),
                "look" => look(event, snap),
                "sort" => sort(event, snap),
                "menu" => _menu(event, snap),
                "close" => snap.facts.part("menu").is_true().then(shut).into_iter().collect(),
                "drag" => {
                        let width = clamp(event.part("width"), 1.0, WIDE);
                        one(state([("drag", [part("index"), width.into()].into())]))
                }
                "meta" => one(told(asked(event, "meta", &["key", "value"]), "", Json::Null)),
                "undo" => mine("undo"),
                "redo" => mine("redo"),
                "save" => one(send("save", [])),
                "open" => {
                        let cleared = ["want", "got"].map(|it| (it, "".into()));
                        [send("open", []), state(cleared), fresh("".into())].into()
                }
                "sql" => one(told(asked(event, "sql", &["text"]), "result", Json::Null)),
                "exec" => one(told(asked(event, "exec", &["text"]), "result", Json::Null)),
                _ => return None,
        })
}
