#![no_std]

extern crate alloc;

use ai_ax_share_engine_port::{Json, misworn};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Clone, Copy)]
enum Kind {
        Name,
        Key,
        Text,
        Map,
        List,
        Side,
        Count,
}

use Kind::{Count, Key, List, Map, Name, Side, Text};

type Field = (&'static str, Kind, bool);

const _PAGE: Field = ("page", Name, true);

const _ID: Field = ("id", Key, true);

const _BEFORE: Field = ("before", Text, false);

const _AFTER: Field = ("after", Text, false);

const _INTO: Field = ("container", Text, false);

const _PATCH: Field = ("patch", Map, true);

const _ITEMS: Field = ("items", List, false);

const _FORMS: [(&str, &[Field]); 22] = [
        ("page.add", &[_PAGE, ("parent", Text, false), ("patch", Map, false)]),
        ("page.del", &[_PAGE]),
        ("page.name", &[_PAGE, ("name", Name, true)]),
        ("page.copy", &[_PAGE, ("name", Name, true)]),
        ("page.move", &[_PAGE, ("parent", Text, false), _BEFORE]),
        ("page.patch", &[_PAGE, _PATCH]),
        ("section.add", &[_PAGE, _AFTER, ("section", Map, false), _ITEMS]),
        ("section.copy", &[_PAGE, _ID]),
        ("section.del", &[_PAGE, _ID]),
        ("section.move", &[_PAGE, _ID, _BEFORE]),
        ("section.patch", &[_PAGE, _ID, _PATCH]),
        ("item.add", &[_PAGE, ("item", Map, true), _INTO, ("into", Text, false), ("to", Text, false), _AFTER]),
        ("item.copy", &[_PAGE, _ID]),
        ("item.del", &[_PAGE, _ID]),
        ("item.patch", &[_PAGE, _ID, _PATCH, ("was", Map, false)]),
        ("item.move", &[_PAGE, _ID, _INTO, _BEFORE]),
        ("item.wrap", &[_PAGE, _ID, ("target", Key, true), ("side", Side, true)]),
        ("item.eject", &[_PAGE, _ID, _BEFORE]),
        ("item.place", &[_PAGE, _ID, _INTO, _BEFORE, _SPOT[0], _SPOT[1], _SPOT[2], ("others", List, false), _ITEMS]),
        ("value.set", &[("head", Text, true), ("key", Text, true)]),
        ("follow", &[("moves", List, true), ("schema", List, true), ("was", List, false), ("refs", Map, true)]),
        ("mend", &[("schema", List, true), ("refs", Map, true)]),
];

const _SPOT: [Field; 3] = [("start", Count, false), ("span", Count, false), ("height", Count, false)];

const _LINKS: [&str; 3] = ["href", "src", "url"];

fn _is_active(link: &Json) -> bool {
        let text = link.text().unwrap_or("").chars().filter(|it| *it > ' ').take(16).collect::<String>();
        let text = text.to_ascii_lowercase();
        let is_script = text.starts_with("javascript:") || text.starts_with("vbscript:");
        is_script || text.starts_with("data:") && !text.starts_with("data:image/")
}

fn _is_fit((_, kind, is_must): &Field, value: &Json) -> bool {
        match (kind, value) {
                (_, Json::Null) => !is_must,
                (Name, Json::Text(it)) => !it.is_empty() && !it.contains('/'),
                (Key, Json::Text(it)) => !it.is_empty(),
                (Side, Json::Text(it)) => it == "top" || it == "bottom",
                (Count, Json::Num(it)) => it.is_finite(),
                (Text, Json::Text(_)) | (Map, Json::Map(_)) | (List, Json::List(_)) => true,
                _ => false,
        }
}

pub fn check(op: &Json) -> Result<(), String> {
        let kind = op.str("type");
        let form = _FORMS.iter().find(|it| it.0 == kind).ok_or_else(|| format!("unknown op: {kind}"))?;
        let bad = form.1.iter().find(|it| !_is_fit(it, op.part(it.0)));
        let worn = || ["patch", "item"].iter().find_map(|it| misworn(op.part(it).part("marks")));
        let link = || _LINKS.iter().find(|it| ["patch", "item"].iter().any(|at| _is_active(op.part(at).part(it))));
        let refused = || link().map(|it| format!("not a web link: {it} (use http or https)"));
        bad.map(|it| format!("invalid {kind}.{}", it.0)).or_else(worn).or_else(refused).map_or(Ok(()), Err)
}

pub fn types() -> Vec<Json> {
        _FORMS.iter().map(|it| it.0.into()).collect()
}
