use crate::auto::typed;
use ai_ax_client_db_share_compiler_share::{Json, lines, print};

const _DEEP: f64 = 8.0;

type _Ink = (&'static str, bool, bool, &'static str, &'static str, Option<&'static str>);

const _INKS: [_Ink; 20] = [
        ("z", false, false, "undo", "", None),
        ("z", true, false, "redo", "", None),
        ("y", false, false, "redo", "", None),
        ("b", false, false, "mark", "bold", None),
        ("i", false, false, "mark", "italic", None),
        ("u", false, false, "mark", "underline", None),
        ("x", true, false, "mark", "strike", None),
        ("%", true, true, "mark", "strike", None),
        ("k", false, false, "mark", "link", None),
        ("\\", false, false, "mark", "clear", None),
        ("l", true, false, "mark", "align", Some("")),
        ("e", true, false, "mark", "align", Some("center")),
        ("r", true, false, "mark", "align", Some("right")),
        ("j", true, false, "mark", "align", Some("justify")),
        ("7", true, false, "mark", "list", Some("number")),
        ("8", true, false, "mark", "list", Some("bullet")),
        ("0", false, true, "mark", "heading", Some("")),
        ("1", false, true, "mark", "heading", Some("title")),
        ("2", false, true, "mark", "heading", Some("heading")),
        ("3", false, true, "mark", "heading", Some("subheading")),
];

fn _made(kind: &str, name: &str, value: Option<Json>) -> Json {
        let made = Json::map([("type", Json::word(kind))]);
        let made = if name.is_empty() { made } else { made.with("name", Json::word(name)) };
        value.map_or(made.clone(), |it| made.with("value", it))
}

pub(crate) fn inked(press: &Json) -> Option<Json> {
        let (key, [shift, alt, meta]) =
                (press.str("key").to_lowercase(), ["shift", "alt", "meta"].map(|it| press.part(it).is_true()));
        let (.., kind, name, value) =
                _INKS.into_iter().find(|it| meta == (it.0 != "%") && it.0 == key && it.1 == shift && it.2 == alt)?;
        Some(_made(kind, name, value.map(Json::from)))
}

fn _listed(args: &Json) -> Option<Json> {
        let [start, stop] = ["start", "stop"].map(|it| args.part(it).num().unwrap_or(0.0));
        let (from, to) = lines(args.str("text")).into_iter().find(|it| it.1 >= start)?;
        let is_on = |it: &&Json| it.part("0").num() <= Some(from) && it.part("1").num() > Some(from);
        let held = |name: &str| args.part("marks").list().iter().filter(is_on).find(|it| it.str("2") == name);
        let (deep, is_shift) =
                (held("indent").map_or(0.0, |it| it.str("3").parse().unwrap_or(0.0)), args.part("shift").is_true());
        let dented = |by: f64| {
                let next = (deep + by).clamp(0.0, _DEEP);
                _made("mark", "indent", Some(if next == 0.0 { "".into() } else { print(&next.into()).into() }))
        };
        let is_meta = args.part("meta").is_true();
        if !is_meta && held("list").is_none() {
                return None;
        }
        match args.str("key") {
                "]" if is_meta => Some(dented(1.0)),
                "[" if is_meta => Some(dented(-1.0)),
                _ if is_meta => None,
                "Tab" => Some(dented(if is_shift { -1.0 } else { 1.0 })),
                "Enter" if start < stop || from < to => None,
                "Backspace" if start < stop || start > from => None,
                "Enter" | "Backspace" if deep > 0.0 => Some(dented(-1.0)),
                "Enter" | "Backspace" => Some(_made("mark", "list", Some("".into()))),
                _ => None,
        }
}

pub(crate) fn keyed(args: &Json) -> Json {
        let [is_alt, is_meta] = ["alt", "meta"].map(|it| args.part(it).is_true());
        let listed = || _listed(args).or_else(|| typed(args).filter(|_| !is_meta)).filter(|_| !is_alt);
        inked(args).or_else(listed).unwrap_or_default()
}
