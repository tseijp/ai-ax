use crate::fact::Facts;
use crate::rank::{dated, narrow};
use crate::whole::is_in;
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _tight(text: &str) -> (String, bool) {
        let mut parts: Vec<String> = [String::new()].into();
        let mut rest = text.chars();
        while let Some(it) = rest.next() {
                if it != '"' {
                        parts.last_mut().unwrap_or(&mut String::new()).extend((!it.is_whitespace()).then_some(it));
                        continue;
                }
                let mut own = String::from('"');
                while let Some(it) = rest.next() {
                        own.push(it);
                        own.extend((it == '\\').then(|| rest.next()).flatten());
                        if it == '"' {
                                break;
                        }
                }
                parts.extend([own, String::new()]);
        }
        let outer: String = parts.iter().step_by(2).map(|it| format!("{it}_")).collect();
        let size = parts.len() / 2;
        let is_list = if size == 0 { outer == "[]_" } else { outer == format!("[_{}]_", ",_".repeat(size - 1)) };
        (parts.concat(), is_list && parts.iter().skip(1).step_by(2).all(|it| it.len() > 1 && it.ends_with('"')))
}

fn _split(text: &Json) -> Json {
        let Some(own) = text.text().filter(|it| !it.is_empty()) else { return text.clone() };
        let (tight, is_list) = _tight(own);
        if is_list {
                return tight.into();
        }
        let bare = own.trim_start_matches('[').trim_end_matches(']');
        let is_bare =
                own.len() == bare.len() + 2 && own.starts_with('[') && bare.contains(',') && !bare.contains(['[', ']']);
        let own = if is_bare { bare } else { own }.replace(char::is_control, " ");
        let by = if own.contains(',') { "," } else { "、，،" };
        let mut items: Vec<String> = Vec::new();
        for it in own.split(|it| by.contains(it)).map(str::trim).filter(|it| !it.is_empty()) {
                let it = it.replace('\\', r"\\").replace('"', r#"\""#);
                items.extend((!items.contains(&it)).then_some(it));
        }
        if items.is_empty() { Json::Null } else { format!(r#"["{}"]"#, items.join(r#"",""#)).into() }
}

fn _thin(text: &Json) -> Json {
        let wide = "０１２３４５６７８９．，＋－−ー％＄";
        let to = |it: char| wide.chars().position(|on| on == it).map_or(it, |at| char::from(b"0123456789.,+---%$"[at]));
        let made: String = text.text().unwrap_or("").chars().map(to).collect();
        let is_plain = made.chars().all(|it| "0123456789+-,.%¥￥$円 ".contains(it));
        if is_plain && made.contains(|it: char| it.is_ascii_digit()) { made.into() } else { text.clone() }
}

pub(crate) fn listed(op: &Json, facts: &Facts) -> Json {
        let is_kind = |it: &&Vec<String>| {
                it[0] == "style" && it[2] == "0" && it[4] == "kind" && it[1].eq_ignore_ascii_case(op.str("page"))
        };
        let kinds: Vec<(&String, &Json)> = facts.keys().filter(is_kind).map(|it| (&it[3], &facts[it])).collect();
        let kind_of = |col: &str| {
                let own = kinds.iter().find(|it| it.0.eq_ignore_ascii_case(col));
                own.and_then(|it| it.1.text()).unwrap_or("")
        };
        let one = |col: &str, it: &Json| match kind_of(col) {
                "multi" => _split(it),
                "number" => _thin(it),
                "date" => dated(it, op.str("now")),
                _ => it.clone(),
        };
        let cols = if op.part("cols").is_true() { op.part("cols") } else { op.part("names") };
        let cell = |(at, it): (usize, &Json)| one(cols.part(&format!("{at}")).text().unwrap_or(""), it);
        let line = |it: &Json| it.list().iter().enumerate().map(cell).collect::<Vec<Json>>().into();
        let (rows, was, col) =
                (op.part("rows").list().iter().map(line).collect::<Vec<Json>>(), op.part("was"), op.str("col"));
        let was = match kind_of(col) {
                "multi" if was.is_true() => was.clone().with("text", _split(was.part("text"))),
                "" | "text" | "multi" | "table" | "created" | "updated" => was.clone(),
                _ => Json::Null,
        };
        let next = op
                .clone()
                .with("text", one(col, op.part("text")))
                .with("rows", rows)
                .with("was", was)
                .with("kind", Json::word(kind_of(col)));
        let Json::Map(own) = op.part("cells") else { return next };
        next.with("cells", Json::Map(own.iter().map(|it| (it.0.clone(), one(&it.0, &it.1))).collect()))
}

pub(crate) fn is_mixed(op: &Json, at: [&str; 3], sides: [&Facts; 2]) -> bool {
        let key = [&["cell"][..], &at].concat().into_iter().map(String::from).collect::<Vec<_>>();
        let [Some(was), Some(now)] = sides.map(|it| it.get(&key)) else { return true };
        let held = if op.str("kind") == "multi" { _split(was) } else { was.clone() };
        let [base, mine, was, now] = [op.part("was").part("text"), op.part("text"), &held, now]
                .map(|it| narrow(it.text().unwrap_or("")).replace(['−', 'ー'], "-"));
        let is_kept = |from: &str| from.chars().all(|it| base.contains(it) || now.contains(it));
        let is_frame = |it: char| now.starts_with("[\"") && "[\",\\] ".contains(it);
        let is_known = now.chars().all(|it| mine.contains(it) || was.contains(it) || is_frame(it));
        if was == base { now == mine } else { is_known && is_kept(&mine) && is_kept(&was) }
}

pub(crate) fn titled(op: &Json) -> Json {
        let Json::Map(names) = op.part("names") else { return op.clone() };
        let to = |it: &Json| names.iter().find(|on| it.text() == Some(&*on.0)).map_or(it.clone(), |on| on.1.clone());
        let view = op.part("view").clone();
        let view = if view.is_true() { view.clone().with("by", to(view.part("by"))) } else { view };
        op.clone().with("cols", op.part("cols").list().iter().map(to).collect::<Vec<Json>>()).with("view", view)
}

pub(crate) fn is_headed(facts: &Facts, op: &Json, col: &str) -> bool {
        let (page, Json::Map(styles)) = (op.str("page"), op.part("styles")) else { return false };
        let key = |name: &str| ["style", page, "0", col, name].map(String::from).to_vec();
        let seen = |name: &str| facts.get(&key(name)).unwrap_or(&Json::Null);
        is_in(facts, page, 3, col) && styles.iter().all(|it| seen(&it.0) == &it.1)
}
