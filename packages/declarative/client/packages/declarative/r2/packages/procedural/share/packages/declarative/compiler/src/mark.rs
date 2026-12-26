use crate::view::{View, local};
use ai_ax_client_share_patch::{Json, emit, is_text, kept, state, toggled};
use alloc::vec::Vec;

fn _place(rows: &[Json], id: &Json) -> Option<usize> {
        rows.iter().position(|it| it == id)
}

fn _span(rows: &[Json], from: &Json, to: &Json) -> Json {
        let ends = _place(rows, from).or_else(|| _place(rows, to)).zip(_place(rows, to));
        ends.map_or_else(|| [to.clone()].into(), |(a, b)| rows[a.min(b)..=a.max(b)].to_vec().into())
}

fn _held(checked: Json, anchor: &Json) -> Json {
        local(Json::map([("checked", checked), ("anchor", anchor.clone())]))
}

fn _picked(id: &Json) -> Json {
        state(Json::map([("picked", id.clone())]), false)
}

fn _step(event: &Json, view: &View) -> Vec<Json> {
        let rows = event.part("rows").list();
        let Some(last) = rows.len().checked_sub(1) else { return Vec::new() };
        let by = event.part("by").num().unwrap_or(0.0);
        let at = _place(rows, view.facts.part("picked")).map_or(0.0, |at| at as f64 + by);
        let id = &rows[at.min(last as f64).max(0.0) as usize];
        let shown = [_picked(id), emit("reveal", id.clone())];
        let anchor = Some(view.local.part("anchor")).filter(|it| is_text(it)).unwrap_or(view.facts.part("picked"));
        let is_wide = event.part("shift").is_true() && is_text(anchor);
        let held = if is_wide { _held(_span(rows, anchor, id), anchor) } else { _held([].into(), id) };
        [held].into_iter().chain(shown).collect()
}

pub(crate) fn chosen(event: &Json, view: &View) -> Vec<Json> {
        let (id, anchor) = (event.part("id"), view.local.part("anchor"));
        let checked = view.local.part("checked");
        if event.part("shift").is_true() {
                let from = if is_text(anchor) { anchor } else { id };
                return [_held(_span(event.part("rows").list(), from, id), from)].into();
        }
        let is_meta = event.part("meta").is_true();
        let is_first = is_meta && checked.list().is_empty() && is_text(anchor) && anchor != id;
        let next = match event.str("type") == "check" || is_meta {
                true if is_first => [anchor.clone(), id.clone()].into(),
                true => toggled(checked, id),
                false => [].into(),
        };
        [_held(next, id), _picked(id)].into()
}

pub(crate) fn mark(event: &Json, view: &View) -> Vec<Json> {
        let (ids, checked) = (event.part("ids"), view.local.part("checked"));
        let is_all = ids.list().iter().all(|it| checked.list().contains(it));
        match event.str("type") {
                "check" => chosen(event, view),
                "step" => _step(event, view),
                _ if ids.list().is_empty() => Vec::new(),
                _ => [_held(if is_all { [].into() } else { ids.clone() }, view.local.part("anchor"))].into(),
        }
}

pub(crate) fn held(event: &Json, view: &View) -> Json {
        let checked = view.local.part("checked");
        if event.part("isKey").is_true() {
                let rows = event.part("rows").list();
                let shown: Vec<Json> = checked.list().iter().filter(|it| rows.contains(it)).cloned().collect();
                let one = Some(view.facts.part("picked")).filter(|it| shown.is_empty() && rows.contains(it));
                return shown.into_iter().chain(one.cloned()).collect::<Vec<Json>>().into();
        }
        if event.part("isMany").is_true() { checked.clone() } else { event.part("id").clone() }
}

pub(crate) fn cleared(view: &View) -> Vec<Json> {
        let is_held = !view.local.part("checked").list().is_empty();
        is_held.then(|| _held([].into(), &"".into())).into_iter().collect()
}

pub(crate) fn keyed(kind: &'static str, from: &Json, by: f64) -> Json {
        kept(from, &["id", "rows", "shift"]).with("type", kind).with("by", Json::from(by)).with("isKey", true)
}
