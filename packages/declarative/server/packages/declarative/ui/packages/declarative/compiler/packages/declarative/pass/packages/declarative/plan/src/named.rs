use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, key_path, page_path, section_path};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _KEYS: [&str; 4] = ["id", "target", "container", "before"];

fn _short(page: &str, given: &str) -> String {
        let own = given.strip_prefix(&*section_path(page, "")).unwrap_or(given);
        let is_id = |it: &&str| !["", "grid", "items"].contains(it);
        own.split([':', '/']).filter(is_id).collect::<Vec<&str>>().join(":")
}

fn _key(draft: &Draft, page: &str, given: &str) -> Result<String, String> {
        if given.is_empty() || (!given.contains('/') && draft.get(&key_path(page, given)).is_some()) {
                return Ok(given.into());
        }
        let all = draft.whole(&format!("{}/sections", page_path(page)));
        let keys: Vec<String> = all.iter().map(|it| _short(page, it)).collect();
        let (own, tail) = (_short(page, given), format!(":{}", _short(page, given)));
        let found = keys.iter().find(|it| **it == own).or_else(|| keys.iter().find(|it| it.ends_with(&tail)));
        found.cloned().ok_or_else(|| format!("not found: {given} (ids: {})", keys.join(", ")))
}

fn _aimed(op: Json, key: &str) -> Result<Json, String> {
        let (ids, into) = (key.split(':').collect::<Vec<&str>>(), op.str("container"));
        let depth = match op.str("type") {
                "item.move" => ids.len() - 1,
                "item.place" => usize::min(ids.len() - 1, 1),
                _ => return Ok(op.with("before", Json::word(ids[0]))),
        };
        if depth == 0 || (!into.is_empty() && into.split(':').next() != Some(ids[0])) {
                return Err(if depth == 0 { format!("not an item: {key}") } else { format!("{key} is not in {into}") });
        }
        Ok(op.with("container", ids[..depth].join(":")).with("before", Json::word(ids[depth])))
}

pub(crate) fn named(draft: &Draft, op: Json) -> Result<Json, String> {
        let is_own = ["item.", "section."].iter().any(|it| op.str("type").starts_with(it));
        _KEYS.into_iter().filter(|_| is_own).try_fold(op, |op, name| {
                let key = _key(draft, op.str("page"), op.str(name))?;
                if name == "before" && !key.is_empty() {
                        return _aimed(op, &key);
                }
                let id = if op.str("type") == "section.patch" { key.split(':').next().unwrap_or("") } else { &key };
                Ok(if id == op.str(name) { op } else { op.with(name, Json::word(id)) })
        })
}
