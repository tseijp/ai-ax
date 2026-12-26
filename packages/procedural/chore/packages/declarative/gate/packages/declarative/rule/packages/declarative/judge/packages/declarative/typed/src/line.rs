const _HEADS: [&str; 2] = ["const ", "let "];

pub(crate) fn name(line: &str) -> Option<&str> {
        let rest = _HEADS.iter().find_map(|head| line.strip_prefix(head))?;
        Some(rest.split([' ', ':', '=', ',']).next().unwrap_or(""))
}

pub(crate) fn deep(line: &str) -> usize {
        line.len() - line.trim_start().len()
}

pub(crate) fn is_function(line: &str) -> bool {
        let Some((_, made)) = line.split_once(" = ") else { return false };
        let made = made.trim_start_matches("async ");
        if !made.starts_with('(') {
                return false;
        }
        let mut deep = 0;
        let end = made.char_indices().find(|it| {
                deep += i32::from(it.1 == '(') - i32::from(it.1 == ')');
                deep == 0
        });
        let rest = end.map_or("", |it| made[it.0 + 1..].trim_start());
        rest.starts_with(['=', ':']) && rest.contains("=> ")
}

fn _parts(text: &str) -> Vec<&str> {
        let (mut deep, mut from, mut out) = (0, 1, vec![]);
        for (at, it) in text.char_indices() {
                deep += i32::from("([{".contains(it)) - i32::from(")]}".contains(it));
                if deep == 0 || deep == 1 && it == ',' {
                        out.push(&text[from..at]);
                        from = at + 1;
                }
                if deep == 0 {
                        break;
                }
        }
        out
}

fn _bound(part: &str) -> &str {
        let name = part.trim().trim_start_matches("...").split(" = ").next().unwrap_or("");
        name.rsplit(": ").next().unwrap_or("")
}

pub(crate) fn names(line: &str) -> Vec<&str> {
        let Some(rest) = _HEADS.iter().find_map(|head| line.trim_start().strip_prefix(head)) else { return vec![] };
        let is_word = |it: &&str| !it.is_empty() && it.chars().all(|it| it.is_alphanumeric() || it == '_');
        if !rest.starts_with(['{', '[']) {
                return name(line.trim_start()).into_iter().filter(is_word).collect();
        }
        _parts(rest).into_iter().map(_bound).filter(is_word).collect()
}

pub(crate) fn is_method(line: &str) -> bool {
        let line = line.trim().trim_start_matches("async ");
        let is_word = line.split('(').next().is_some_and(|it| !it.is_empty() && it.chars().all(char::is_alphanumeric));
        line.ends_with(") {") && is_word || line.split_once(": ").is_some_and(|it| is_function(&format!(" = {}", it.1)))
}

pub(crate) fn uses(line: &str, name: &str) -> usize {
        let is_word = |it: char| it.is_alphanumeric() || "_$.".contains(it);
        let is_use = |at: usize| {
                let end = line[at + name.len()..].chars().next().unwrap_or(' ');
                !line[..at].ends_with(is_word) && !is_word(end) && end != ':'
        };
        line.match_indices(name).filter(|it| is_use(it.0)).count()
}

pub(crate) fn is_given(line: &str, name: &str) -> bool {
        let is_part = |at: usize| {
                let (before, after) = (line[..at].trim_end(), line[at + name.len()..].trim_start());
                let is_open = before.is_empty()
                        || before.ends_with(['{', ',', ':'])
                        || before.ends_with("return")
                        || before.ends_with("Object.assign(");
                is_open && (after.is_empty() || after.starts_with([',', '}', ')']))
        };
        line.match_indices(name).any(|it| is_part(it.0))
}
