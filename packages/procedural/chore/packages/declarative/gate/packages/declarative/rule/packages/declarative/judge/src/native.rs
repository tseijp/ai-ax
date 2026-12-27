use ai_ax_chore_gate_rule_share::Part;

const _LOOSE: &str = "[lints";

const _OUTSIDE: &str = "dependencies";

const _WORDS: [&str; 7] =
        ["unsafe", "extern crate std", "static mut ", "pub mod ", "pub static ", "include!", "#[path"];

const _PASSED: [&str; 4] = ["fn(", "Fn(", "FnMut(", "FnOnce("];

const _OWN: [&str; 4] = ["const fn ", "const ", "static ", "fn "];

const _PORT: &str = "macro_rules! port";

fn _banned(body: &str) -> Vec<String> {
        let is_in =
                |word: &&&str| body.lines().any(|line| line.contains(**word) && !line.trim_start().starts_with("//"));
        let heads = body.split("pub fn ").skip(1).map(|it| it.split(['{', ';']).next().unwrap_or(""));
        let passed = heads.filter(|head| _PASSED.iter().any(|it| head.contains(it)));
        let words = _WORDS.iter().filter(is_in).map(|word| word.trim().to_string());
        words.chain(passed.map(|head| format!("a function passed: {}", head.trim()))).collect()
}

fn _plain(body: &str) -> Vec<String> {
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

pub(crate) fn text(it: &Part) -> Vec<String> {
        let own = it
                .sources()
                .flat_map(|file| _plain(&file.1).into_iter().map(move |text| format!("{} has {text}", file.0)));
        let mut out: Vec<String> = own.collect();
        if it.file("manifest.toml").contains(_LOOSE) {
                out.push("manifest.toml must not have [lints]".into());
        }
        if it.is_tool() {
                return out;
        }
        if it.file("manifest.toml").contains(_OUTSIDE) {
                out.push("manifest.toml must not have dependencies (only packages/procedural/chore may)".into());
        }
        if !it.file("src/lib.rs").starts_with("#![no_std]") {
                out.push("src/lib.rs must start with #![no_std]".into());
        }
        for (path, body) in it.sources().filter(|file| !file.1.contains(_PORT)) {
                out.extend(_banned(body).iter().map(|word| format!("{path} has {word}")));
        }
        out
}
