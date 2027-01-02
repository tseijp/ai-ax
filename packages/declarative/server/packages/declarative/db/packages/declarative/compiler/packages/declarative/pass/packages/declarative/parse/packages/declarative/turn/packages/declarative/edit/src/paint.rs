use ai_ax_server_db_compiler_pass_parse_share::{Json, Scope, each, misworn, need, page, pick, say, seen, texts};
use ai_ax_server_db_compiler_pass_parse_turn_edit_image::{ORDER, dressed, log, paint_put, paint_seen, painted, words};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _FILL: &str = "fill";

pub(crate) fn none_of(op: &Json) -> String {
        let ids = each(op.part("row"))
                .iter()
                .filter_map(Json::num)
                .map(|it| format!("{}", it as i64))
                .collect::<Vec<String>>()
                .join(", ");
        if ids.is_empty() { "no rows match the view".into() } else { format!("no row: {ids}") }
}

pub(crate) fn looks(op: &Json, names: &[String], rows: &[Json], is_text: bool) -> Json {
        let num = |it: &Json, at: &str| it.part(at).num().unwrap_or(0.0);
        let tail = |it: &Json| it.list()[it.list().len() - 2..].to_vec();
        // @MEMO mark の終端は、末尾が改行の文字列では文字数 + 1 まで認めること (cell.put が保存する終端と同じにする)
        let size = |it: &Json| {
                let text = rows.get(num(it, "0") as usize)?.list().get(num(it, "1") as usize)?.text()?;
                Some((text.encode_utf16().count() + usize::from(text.ends_with('\n'))) as f64)
        };
        let line = |it: &Json| {
                let on = [it.part("0").clone(), Json::word(names.get(num(it, "1") as usize)?)];
                let stop = if is_text { num(it, "3").min(size(it)?) } else { 1.0 };
                let ends = if is_text { Vec::from([it.part("2").clone(), stop.into()]) } else { Vec::new() };
                (num(it, "2") < stop).then(|| Json::List([&on[..], &ends, &tail(it)].concat()))
        };
        let mut out: Vec<Json> = op
                .part("looks")
                .list()
                .iter()
                .filter(|it| (it.list().len() == 6) == is_text)
                .filter_map(line)
                .collect();
        let key = |it: &Json| {
                (
                        num(it, "0") as u32,
                        String::from(it.str("1")),
                        num(it, "2") as u32,
                        String::from(tail(it)[0].text().unwrap_or("")),
                )
        };
        out.sort_by_cached_key(key);
        out.dedup_by_key(|it| key(it));
        out.into()
}

pub(crate) fn worn(op: &Json, page: &str, names: &[String], (looks, size): (&Json, f64), is_text: bool) -> Vec<Json> {
        let (none, on, ids) = (|| Json::Null, texts(words(names)), seen("4"));
        let key = ["paint".into(), Json::word(page), none(), none(), none(), is_text.into()].into();
        let made = dressed(&key, &ids, looks, size);
        if is_text {
                return made.into();
        }
        let side = |it: &'static str| Json::from([on.clone(), ids.clone(), seen(it)]);
        let mut out = Vec::from([paint_seen(7, &key, [&on, &ids])]);
        out.extend(paint_put(&key, [&on, &ids, &Vec::new().into()]));
        out.extend(made);
        out.extend([paint_seen(9, &key, [&on, &ids]), log(op, key, side("7"), side("9"))]);
        out
}

pub(crate) fn paint(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let (page, value) = (page(scope, op.str("page"))?, op.part("value"));
        let is_text = op.part("text").is_true() || (*op.part("text") == Json::Null && op.str("name") != _FILL);
        let is_whole = op.str("name").is_empty() && !(is_text && *value == Json::Null);
        if is_whole || op.str("name") == ORDER {
                return Err("a value needs the name of the format (name)".into());
        }
        if let Some(text) = misworn(&[[op.part("name").clone(), value.clone()].into()].into()) {
                return Err(text);
        }
        let name = |it: &Json| page.col(it.text().unwrap_or("")).map(|it| Json::word(&it.name));
        let names = op.part("cols").list().iter().map(name).collect::<Result<Vec<Json>, String>>()?.into();
        let blank = || Json::Null;
        let key = ["paint".into(), Json::word(&page.name), blank(), blank(), op.part("name").clone(), is_text.into()]
                .into();
        let (ids, none) = (seen("1"), Vec::new().into());
        let mut out = Vec::from([pick(1, op.part("on").clone())]);
        out.extend((*op.part("row") != Json::Null).then(|| need("1.0", none_of(op))));
        out.push(paint_seen(2, &key, [&names, &ids]));
        out.extend(paint_put(&key, [&names, &ids, &none]));
        out.extend(Some(value).filter(|it| it.is_true()).into_iter().flat_map(|it| painted(&key, [&names, &ids], it)));
        out.push(paint_seen(5, &key, [&names, &ids]));
        let side = |it: &'static str| Json::from([names.clone(), ids.clone(), seen(it)]);
        out.extend([log(op, key.clone(), side("2"), side("5")), say(ids.clone())]);
        Ok(out)
}
