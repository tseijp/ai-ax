pub(crate) fn between(from: &str, to: &str) -> String {
        let names = |path: &str| path.split('/').filter(|it| !it.is_empty() && *it != ".").map(Into::into).collect();
        let (from, to): (Vec<String>, Vec<String>) = (names(from), names(to));
        let same = from.iter().zip(&to).take_while(|it| it.0 == it.1).count();
        let up = (same..from.len()).map(|_| "..");
        up.chain(to[same..].iter().map(String::as_str)).collect::<Vec<&str>>().join("/")
}

pub(crate) fn dotted(from: &str, to: &str) -> String {
        let path = between(from, to);
        if path.starts_with('.') { path } else { format!("./{path}") }
}
