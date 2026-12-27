const _MADE: [(&str, char); 3] = [("q.set('", '\''), ("patchOf([", ']'), ("const SITE = [", ']')];

const _MAKER: &str = "src/prepare.tsx";

const _LIBRARY: [&str; 1] = ["span"];

const _UNSEEN: &str = "is written, but nothing outside of prepare.tsx reads it";

fn _names(body: &str) -> Vec<&str> {
        let lists = _MADE
                .iter()
                .flat_map(|(head, end)| body.split(head).skip(1).filter_map(move |it| it.split(*end).next()));
        let mut out: Vec<&str> = lists.flat_map(|it| it.split([',', ' ', '\''])).filter(|it| !it.is_empty()).collect();
        out.sort_unstable();
        out.dedup();
        out
}

fn _is_read(body: &str, name: &str) -> bool {
        body.match_indices(name).any(|(at, _)| {
                let is_end = |it: char| it != '=' && it != '_' && !it.is_alphanumeric();
                body[..at].ends_with(['.', '\'', '/', ' ']) && body[at + name.len()..].starts_with(is_end)
        })
}

pub(crate) fn unseen(files: &[(String, String)]) -> Vec<String> {
        let told = |(path, body): &(String, String)| {
                let home = path.strip_suffix(_MAKER)?;
                let others: Vec<&(String, String)> =
                        files.iter().filter(|it| it.0.starts_with(&format!("{home}src/")) && it.0 != *path).collect();
                let is_lost = |name: &&str| !_LIBRARY.contains(name) && !others.iter().any(|it| _is_read(&it.1, name));
                Some(_names(body).into_iter().filter(is_lost).map(|name| format!("{path}: {name} {_UNSEEN}")).collect())
        };
        files.iter().filter_map(told).collect::<Vec<Vec<String>>>().concat()
}
