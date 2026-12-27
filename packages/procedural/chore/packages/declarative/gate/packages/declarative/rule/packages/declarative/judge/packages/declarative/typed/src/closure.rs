use crate::line::{deep, is_function, is_given, is_method, names, uses};

const _TAB: usize = 8;

fn _closure(lines: &[&str], at: usize) -> Option<[usize; 2]> {
        let own = deep(lines[at]) + _TAB;
        let is_head = lines[at].trim_start().trim_start_matches("export ").starts_with("const ")
                && lines[at].ends_with("=> {");
        let end = at + 1 + lines[at + 1..].iter().take_while(|it| it.is_empty() || deep(it) >= own).count();
        let mine = |nth: &usize| deep(lines[*nth]) == own;
        let back = (at + 1..end).filter(mine).rfind(|nth| lines[*nth].trim_start().starts_with("return "))?;
        let given = lines[back].trim_start().trim_start_matches("return ").trim_start_matches("Object.assign(");
        let held = format!("const {}", given.split([',', ')']).next().unwrap_or(""));
        let is_held = |nth: &usize| lines[*nth].trim_start().starts_with(&held) && lines[*nth].ends_with(" = {");
        let from = (at + 1..back).filter(mine).find(is_held).unwrap_or(back);
        let is_open = (at + 1..back).filter(mine).any(|nth| is_function(lines[nth]))
                || lines[from..end].iter().any(|it| is_method(it));
        let is_made = from < back || is_function(&format!(" = {given}")) || given.starts_with('{') && is_open;
        (is_head && is_made).then_some([from, end])
}

pub(crate) fn bare<'a>(lines: &[&'a str], at: usize) -> Vec<&'a str> {
        let Some([from, end]) = _closure(lines, at) else { return vec![] };
        let own = deep(lines[at]) + _TAB;
        let is_out = |name: &str| lines[from..end].iter().any(|it| is_given(it, name));
        let named = (at + 1..end).flat_map(|nth| names(lines[nth]).into_iter().map(move |it| (nth, it)));
        let is_bare = |it: &(usize, &str)| !it.1.starts_with('_') && (deep(lines[it.0]) > own || !is_out(it.1));
        let shown = lines[from..end].iter().filter(|it| deep(it) == own + _TAB && lines[from].ends_with('{'));
        let key = |it: &&'a str| {
                it.trim_start()
                        .split_once([':', '('])
                        .map(|it| it.0)
                        .filter(|it| it.starts_with('_') && !it.contains(' '))
        };
        let keys = shown.filter_map(key).filter(|_| lines[from].ends_with(" {") && !lines[from].ends_with("=> {"));
        named.filter(is_bare).map(|it| it.1).chain(keys).collect()
}

pub(crate) fn only_returned<'a>(lines: &[&'a str], at: usize) -> Option<&'a str> {
        let (own, line) = (deep(lines[at]), lines[at].trim_start());
        let name = names(line).into_iter().next().filter(|it| own > 0 && is_function(line) && !it.starts_with('_'))?;
        let scope: Vec<&str> =
                lines[at + 1..].iter().copied().take_while(|it| it.is_empty() || deep(it) >= own).collect();
        let back = scope.iter().rposition(|it| deep(it) == own && it.trim_start().starts_with("return {"))?;
        let [inner, given] =
                [&scope[..back], &scope[back..]].map(|all| all.iter().map(|it| uses(it, name)).sum::<usize>());
        (inner == 0 && given == 1).then_some(name)
}
