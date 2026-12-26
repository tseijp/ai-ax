use crate::refs::{group, keys_of};
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, key_path};
use alloc::string::String;
use alloc::vec::Vec;

fn _size(text: &Json) -> Json {
        (text.text().unwrap_or("").encode_utf16().count() as f64).into()
}

fn _stretched(marks: &Json, old: &Json, new: &Json) -> Json {
        let fit = |at: usize, it: &Json| if at == 1 && *it == _size(old) { _size(new) } else { it.clone() };
        let one = |mark: &Json| mark.list().iter().enumerate().map(|(at, it)| fit(at, it)).collect::<Vec<_>>().into();
        marks.list().iter().map(one).collect::<Vec<Json>>().into()
}

pub(crate) fn labelled(draft: &mut Draft, refs: &Json, on: &str, [old, new]: [&Json; 2]) {
        let (name, keys) = (refs.str("label"), keys_of(draft, on));
        let has = |key: &str, field: &str| draft.get(&key_path(on, key)).is_some_and(|it| it.part(field) == old);
        let is_field = |key: &str| refs.part("field").list().iter().filter_map(Json::text).any(|it| has(key, it));
        let groups: Vec<&str> = keys.iter().filter(|it| is_field(it)).filter_map(|it| group(it)).collect();
        let is_near = |key: &str| group(key).is_some_and(|it| groups.contains(&it));
        let hits: Vec<_> = keys.iter().filter(|it| !name.is_empty() && is_near(it) && has(it, name)).collect();
        for path in hits.into_iter().map(|it| key_path(on, it)) {
                let Some(item) = draft.get(&path).map(|it| Json::clone(it)) else { continue };
                let marks = item.get("marks").map(|it| _stretched(it, old, new));
                let made = item.with(String::from(name), new.clone());
                draft.put(path, marks.into_iter().fold(made, |made, it| made.with("marks", it)));
        }
}
