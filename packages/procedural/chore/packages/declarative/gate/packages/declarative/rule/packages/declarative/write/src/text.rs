const _STEP: usize = 8;

pub(crate) enum Text {
        Word(String),
        List(Vec<String>),
        Map(Vec<(String, Text)>),
}

fn _quoted(text: &str) -> String {
        format!("\"{}\"", text.replace('\\', "\\\\").replace('"', "\\\""))
}

fn _block(ends: [&str; 2], rows: Vec<String>, depth: usize) -> String {
        let pad = " ".repeat(_STEP * depth);
        if rows.is_empty() { ends.concat() } else { format!("{}\n{}\n{pad}{}", ends[0], rows.join(",\n"), ends[1]) }
}

fn _printed(it: &Text, depth: usize) -> String {
        let pad = " ".repeat(_STEP * (depth + 1));
        match it {
                Text::Word(text) => _quoted(text),
                Text::List(items) => {
                        _block(["[", "]"], items.iter().map(|it| format!("{pad}{}", _quoted(it))).collect(), depth)
                }
                Text::Map(items) => {
                        let row = |(key, it): &(String, Text)| {
                                format!("{pad}{}: {}", _quoted(key), _printed(it, depth + 1))
                        };
                        _block(["{", "}"], items.iter().map(row).collect(), depth)
                }
        }
}

pub(crate) fn print(rows: Vec<(&str, Text)>) -> String {
        let all = Text::Map(rows.into_iter().map(|it| (it.0.into(), it.1)).collect());
        format!("{}\n", _printed(&all, 0))
}
