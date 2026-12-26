use ai_ax_client_db_share_compiler_share::{Json, lines, made, pasted};
use alloc::string::String;
use alloc::vec::Vec;

const _LISTS: [(&str, &str); 3] = [("-", "bullet"), ("*", "bullet"), ("1.", "number")];

const _LINKS: [&str; 2] = ["https://", "http://"];

fn _put(args: &Json, [start, stop]: [f64; 2], text: &str) -> Json {
        let found = Json::map([("text", Json::word(text)), ("marks", Vec::new().into())]);
        pasted(&args.clone().with("start", start).with("stop", stop).with("found", found))
}

fn _turned(now: Json, was: Json, ([from, to], name, value): ([f64; 2], &str, &str)) -> Json {
        let marks = made(now.str("text"), now.part("marks").list(), (from, to), name, Some(&Json::word(value)));
        now.with("marks", marks).with("type", "text").with("was", was)
}

pub(crate) fn typed(args: &Json) -> Option<Json> {
        let start = args.part("start").num().filter(|it| args.part("stop").num() == Some(*it))?;
        let tail = [(" ", " "), ("Enter", "\n")].into_iter().find(|it| it.0 == args.str("key"))?.1;
        let (from, _) = lines(args.str("text")).into_iter().find(|it| it.1 >= start)?;
        let own = args.str("text").encode_utf16().skip(from as usize).take((start - from) as usize);
        let line = String::from_utf16_lossy(&own.collect::<Vec<u16>>());
        let is_on = |name: &str, at: f64| {
                let is_here = |it: &Json| it.part("0").num() <= Some(at) && it.part("1").num() > Some(at);
                args.part("marks").list().iter().any(|it| it.str("2") == name && is_here(it))
        };
        let was = _put(args, [start; 2], tail);
        if let Some((_, list)) = _LISTS
                .into_iter()
                .find(|it| it.0 == line && tail == " " && ![from, start].iter().any(|it| is_on("list", *it)))
        {
                return Some(_turned(_put(args, [from, start], ""), was, ([from; 2], "list", list)));
        }
        let word = line
                .rsplit(char::is_whitespace)
                .next()
                .filter(|it| _LINKS.iter().any(|on| it.len() > on.len() && it.starts_with(on)))?;
        let head = start - word.encode_utf16().count() as f64;
        (!is_on("link", head)).then(|| _turned(was.clone(), was, ([head, start], "link", word)))
}
