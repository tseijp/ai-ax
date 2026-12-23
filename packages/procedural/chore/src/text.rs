const _WORDS: [&str; 7] =
        ["unsafe", "extern crate std", "static mut ", "pub mod ", "pub static ", "include!", "#[path"];

const _PASSED: [&str; 4] = ["fn(", "Fn(", "FnMut(", "FnOnce("];

const _OWN: [&str; 4] = ["const fn ", "const ", "static ", "fn "];

fn _heads(body: &str) -> impl Iterator<Item = &str> {
        body.split("pub fn ").skip(1).map(|it| it.split(['{', ';']).next().unwrap_or(""))
}

pub(crate) fn banned(body: &str) -> Vec<String> {
        let is_in =
                |word: &&&str| body.lines().any(|line| line.contains(**word) && !line.trim_start().starts_with("//"));
        let words = _WORDS.iter().filter(is_in).map(|word| word.trim().to_string());
        let passed = _heads(body).filter(|head| _PASSED.iter().any(|it| head.contains(it)));
        words.chain(passed.map(|head| format!("a function passed: {}", head.trim()))).collect()
}

pub(crate) fn plain(body: &str) -> Vec<String> {
        let (mut is_own, mut out) = (true, vec![]);
        for line in body.lines() {
                let is_impl = line.trim_start().starts_with("impl");
                if is_impl || !line.starts_with([' ', '}']) && !line.is_empty() {
                        is_own = !line.contains("trait ") && !(is_impl && line.contains(" for "));
                }
                let name = _OWN.iter().find_map(|it| line.trim_start().strip_prefix(it)).unwrap_or("_");
                if is_own && !name.starts_with('_') && !name.starts_with("main()") {
                        out.push(format!("private without _: {}", name.split(['(', ':', '<']).next().unwrap_or("")));
                }
        }
        out
}
