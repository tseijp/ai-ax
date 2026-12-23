use crate::field::bad;
use crate::make::{node, texts};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::{String, ToString};
use alloc::vec::Vec;

const _ROWS: f64 = 100.0;

const _STEPS: f64 = 1e7;

const _ROOM: f64 = 8_388_608.0;

const _LOOK: [u8; 5] = [19, 20, 21, 31, 33];

const _EDIT: [u8; 8] = [9, 18, 19, 20, 21, 23, 31, 33];

const _OWN: [&str; 2] = ["_", "sqlite_"];

fn _quoted(name: &str, mark: &str) -> String {
        format!("{mark}{}{mark}", name.replace(mark, &mark.repeat(2)))
}

fn _spread(value: &Json, key: &str) -> Result<String, String> {
        if let Json::Text(name) = value {
                return Ok(_quoted(name, "\""));
        }
        let [Json::List(names), Json::Text(shape)] = value.list() else { return bad(key) };
        let each = |(at, name): (usize, &Json)| {
                let name = name.text()?;
                let fill = |it: char| match it {
                        '#' => _quoted(name, "\""),
                        '%' => _quoted(name, "'"),
                        '@' => at.to_string(),
                        _ => it.to_string(),
                };
                Some(shape.chars().map(fill).collect::<String>())
        };
        names.iter().enumerate().map(each).collect::<Option<String>>().map_or_else(|| bad(key), Ok)
}

fn _named(text: &str, names: &Json) -> Result<String, String> {
        if *names == Json::Null {
                return Ok(text.into());
        }
        let mut parts = text.split("\"$");
        let mut out = String::from(parts.next().unwrap_or(""));
        for part in parts {
                let Some((key, rest)) = part.split_once('"') else { return bad("query.text") };
                out.push_str(&_spread(names.part(key), key)?);
                out.push_str(rest);
        }
        Ok(out)
}

pub(crate) fn query(op: &Json) -> Result<Vec<Json>, String> {
        let text = _named(op.str("text"), op.part("names"))?;
        Ok([node("raw", 0, [text.into(), op.part("params").clone(), false.into(), Json::Null])].into())
}

pub(crate) fn apply(op: &Json) -> Result<Vec<Json>, String> {
        let one = |step: &Json| {
                let text = _named(step.str("0"), step.part("2"))?;
                Ok(node("raw", 0, [text.into(), step.part("1").clone(), true.into(), Json::Null]))
        };
        op.part("steps").list().iter().map(one).collect()
}

pub(crate) fn guarded(op: &Json, is_write: bool) -> Vec<Json> {
        let codes = if is_write { &_EDIT[..] } else { &_LOOK[..] };
        let codes = Json::List(codes.iter().map(|it| (*it).into()).collect());
        let sizes = [_ROWS, _STEPS, _ROOM].map(Json::Num).into();
        let limits = [sizes, codes, texts(_OWN)].into();
        [node("raw", 0, [op.part("text").clone(), Json::Null, is_write.into(), limits])].into()
}
