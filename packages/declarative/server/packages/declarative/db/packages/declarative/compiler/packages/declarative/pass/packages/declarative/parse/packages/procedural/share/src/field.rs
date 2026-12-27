use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _LONG: usize = 64;

pub const COLS: usize = 500;

const _WORD: &str = "constructor";

const _TAKEN: [&str; 4] = ["json_each", "json_tree", "pragma_", "sqlite_"];

pub fn bad<T>(key: &str) -> Result<T, String> {
        Err(format!("invalid {key}"))
}

pub fn name_of(value: &Json) -> Option<&str> {
        let name = value.text()?;
        let head = name.to_ascii_lowercase();
        let is_long = name.chars().count() > _LONG || name.is_empty();
        let is_taken = name.starts_with('_') || name == _WORD || _TAKEN.iter().any(|it| head.starts_with(it));
        (!is_long && !is_taken && !name.chars().any(char::is_control)).then_some(name)
}

pub fn names_of(value: &Json) -> Option<Vec<String>> {
        let given = value.list();
        let names: Vec<String> = given.iter().take(COLS).filter_map(name_of).map(String::from).collect();
        let is_twice = |at: usize| names[..at].iter().any(|it| it.eq_ignore_ascii_case(&names[at]));
        let is_whole = !names.is_empty() && names.len() == given.len() && !(0..names.len()).any(is_twice);
        is_whole.then_some(names)
}

pub fn each(value: &Json) -> &[Json] {
        if let Json::List(items) = value { items } else { core::slice::from_ref(value) }
}

pub fn count(op: &Json, key: &str, other: f64) -> f64 {
        op.part(key).num().unwrap_or(other)
}

pub fn filled(value: &Json) -> Json {
        if value.text() == Some("") { Json::Null } else { value.clone() }
}

pub fn rows(op: &Json, size: usize) -> Result<Vec<Json>, String> {
        let rows = op.part("rows").list();
        let is_over = |row: &Json| row.list().iter().skip(size).any(Json::is_true);
        if let Some(at) = rows.iter().position(is_over) {
                let (kind, count) = (op.str("type"), rows[at].list().len());
                return Err(format!("invalid {kind}.rows: rows[{at}] has {count} values for {size} names"));
        }
        let cell = |row: &Json, at: usize| row.list().get(at).map(filled).unwrap_or_default();
        Ok(rows.iter().map(|row| Json::List((0..size).map(|at| cell(row, at)).collect())).collect())
}
