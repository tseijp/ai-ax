use crate::refs::state;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, print};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

type To<'a> = &'a dyn Fn(&str, f64) -> Option<(String, f64)>;

fn _id(text: &str, to: To) -> Option<String> {
        let spot = text.rsplit_once('/').and_then(|it| Some((it.0, it.1.parse().ok()?)));
        spot.map_or_else(
                || Some(text.into()),
                |it| to(it.0, it.1).map(|it| format!("{}/{}", it.0, print(&it.1.into()))),
        )
}

fn _value(value: &Json, to: To) -> Option<Json> {
        match value {
                Json::Text(text) => _id(text, to).map(Json::from),
                Json::List(all) => Some(Json::List(all.iter().filter_map(|it| _value(it, to)).collect())),
                Json::Map(all) => {
                        let made = all.iter().filter_map(|it| Some((_id(&it.0, to)?.into(), _value(&it.1, to)?)));
                        let made = Json::Map(made.collect());
                        let Some(row) = value.part("row").num() else { return Some(made) };
                        to(value.str("page"), row).map(|it| made.with("page", it.0).with("row", it.1))
                }
                it => Some(it.clone()),
        }
}

fn _keys(draft: &Draft, head: &str) -> Vec<String> {
        let under = |it: &str| draft.whole(it).into_iter().filter(|key| key.starts_with(head)).collect();
        head.strip_suffix('/').map_or_else(|| [head.into()].into(), under)
}

pub(crate) fn spots(draft: &mut Draft, refs: &Json, to: To) {
        for head in refs.part("spot").list().iter().filter_map(Json::text) {
                let keys = _keys(draft, head);
                let mut made: Vec<(String, Option<Json>)> = Vec::new();
                for key in &keys {
                        let Some(now) = draft.get(key).map(|it| Json::clone(it)) else { continue };
                        let blank = || (!head.ends_with('/')).then(|| "".into());
                        let next = _id(&key[head.len()..], to).map(|it| format!("{head}{it}"));
                        made.extend(next.map(|it| (it, _value(&now, to).or_else(blank))));
                }
                keys.iter().filter(|_| head.ends_with('/')).for_each(|it| draft.cut(it));
                made.into_iter().for_each(|(key, value)| value.into_iter().for_each(|it| draft.put(key.clone(), it)));
        }
}

pub(crate) fn rowed(draft: &mut Draft, refs: &Json, page: &Json, change: &dyn Fn(f64) -> f64) {
        for it in refs.part("row").list().iter().filter(|it| state(draft, it.str("1")) == *page).collect::<Vec<_>>() {
                let now = state(draft, it.str("0")).num().unwrap_or(0.0);
                if now > 0.0 && change(now) != now {
                        draft.put(it.str("0").into(), change(now).into());
                }
        }
        let slid = |on: &str, row: f64| if page.text() == Some(on) { change(row) } else { row };
        spots(draft, refs, &|on, row| Some((on.into(), slid(on, row))).filter(|it| it.1 > 0.0));
}
