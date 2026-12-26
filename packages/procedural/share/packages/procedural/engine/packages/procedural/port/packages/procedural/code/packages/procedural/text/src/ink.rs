use alloc::format;
use alloc::string::String;

const _HOW: &str = "bold, italic, underline, strike and code take \"1\". color and fill take a CSS color. size, spacing and indent take a number without a unit. align takes left, center or right. heading takes title, heading, subheading, normal or small. list takes bullet or number. link takes a URL. font takes the name of a font";

fn _is_color(value: &str) -> bool {
        let is_hex = |it: &str| [3, 4, 6, 8].contains(&it.len()) && it.chars().all(|it| it.is_ascii_hexdigit());
        value.strip_prefix('#')
                .map_or(value.is_ascii() && value.starts_with(|it: char| it.is_ascii_alphabetic()), is_hex)
}

fn _is_worn(name: &str, value: &str) -> bool {
        match name {
                "bold" | "italic" | "underline" | "strike" | "code" => value == "1",
                "color" | "fill" => _is_color(value),
                "size" | "spacing" | "indent" => value.parse::<f64>().is_ok_and(|it| it.is_finite() && it >= 0.0),
                "align" => ["left", "center", "right", "justify"].contains(&value),
                "heading" => ["title", "heading", "subheading", "normal", "small"].contains(&value),
                "list" => ["bullet", "number"].contains(&value),
                "link" | "font" => !value.trim().is_empty(),
                _ => false,
        }
}

pub fn misworn(name: &str, value: &str) -> Option<String> {
        (!_is_worn(name, value)).then(|| format!("no format: {name} {value:?} ({_HOW})"))
}
