use ai_ax_share_engine_port::{Json, misworn};
use alloc::format;
use alloc::string::String;

type Rule = (&'static [&'static str], fn(&Json) -> bool, &'static str);

const _TEXTS: &[&str] = &[
        "id", "kind", "text", "src", "alt", "caption", "href", "url", "code", "col", "bg", "style", "type", "x",
        "title", "xLabel", "yLabel", "unit", "legend",
];

const _FLAGS: &[&str] = &["closed", "collapsible", "fix", "list", "home", "hidden", "trashed", "open", "required"];

const _RULES: [Rule; 8] = [
        (_TEXTS, _is_text, "a text"),
        (_FLAGS, |it| matches!(it, Json::Bool(_)), "true or false"),
        (&["height", "span", "start", "count"], _is_count, "a number"),
        (&["ys"], |it| _is_each(it, _is_text), "a list of texts"),
        (&["rows"], |it| _is_each(it, |row| _is_each(row, _is_text)), "a list of rows, each a list of texts"),
        (&["form"], |it| matches!(it, Json::Map(all) if all.iter().all(|it| _is_text(&it.1))), "a map of columns"),
        (&["marks"], |it| _is_each(it, _is_mark), "a list of [start, stop, name, value]"),
        (&["items"], |it| _is_each(it, |one| matches!(one, Json::Map(_))), "a list of items"),
];

const _LINKS: [&str; 3] = ["href", "src", "url"];

fn _is_text(it: &Json) -> bool {
        it.text().is_some()
}

fn _is_count(it: &Json) -> bool {
        it.num().is_some_and(f64::is_finite)
}

fn _is_each(it: &Json, is_fit: fn(&Json) -> bool) -> bool {
        matches!(it, Json::List(all) if all.iter().all(is_fit))
}

fn _is_mark(it: &Json) -> bool {
        matches!(it.list(), [from, to, name, value] if [from, to].into_iter().all(_is_count) && _is_text(name) && _is_text(value))
}

fn _is_active(link: &Json) -> bool {
        let text = link.text().unwrap_or("").chars().filter(|it| *it > ' ').take(16).collect::<String>();
        let text = text.to_ascii_lowercase();
        let is_script = text.starts_with("javascript:") || text.starts_with("vbscript:");
        is_script || text.starts_with("data:") && !text.starts_with("data:image/")
}

fn _thin(entry: &Json) -> Option<String> {
        let (is_group, kids) = (entry.str("kind") == "group", entry.part("items").list());
        let is_flat = kids.len() > 1 && kids.iter().all(|kid| kid.str("kind") != "group");
        let is_bare = kids.is_empty() || !entry.part("kind").is_true();
        let is_whole = if is_group { is_flat } else { is_bare };
        (!is_whole).then(|| "a group takes 2 or more items, none a group; no other kind takes items".into())
}

pub(crate) fn wrong(entry: &Json) -> Option<String> {
        let misfit = |(names, is_fit, what): &Rule| {
                let lost = names.iter().find(|it| *entry.part(it) != Json::Null && !is_fit(entry.part(it)))?;
                Some(format!("invalid {lost}: takes {what}"))
        };
        let link = || _LINKS.iter().find(|it| _is_active(entry.part(it)));
        let refused = || link().map(|it| format!("not a web link: {it} (use http or https)"));
        let inner = || entry.part("items").list().iter().find_map(wrong).or_else(|| _thin(entry));
        _RULES.iter().find_map(misfit).or_else(|| misworn(entry.part("marks"))).or_else(refused).or_else(inner)
}
