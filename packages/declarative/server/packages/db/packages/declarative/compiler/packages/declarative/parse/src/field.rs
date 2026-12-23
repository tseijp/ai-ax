use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _LONG: usize = 64;

pub(crate) const COLS: usize = 500;

const _TAKEN: [&str; 4] = ["json_each", "json_tree", "pragma_", "sqlite_"];

pub(crate) fn bad<T>(key: &str) -> Result<T, String> {
        Err(format!("invalid {key}"))
}

pub(crate) fn name_of(value: &Json) -> Option<&str> {
        let name = value.text()?;
        let head = name.to_ascii_lowercase();
        let is_long = name.chars().count() > _LONG || name.is_empty();
        let is_taken = name.starts_with('_') || _TAKEN.iter().any(|it| head.starts_with(it));
        (!is_long && !is_taken && !name.chars().any(char::is_control)).then_some(name)
}

pub(crate) fn names_of(value: &Json) -> Option<Vec<String>> {
        let given = value.list();
        let names: Vec<String> = given.iter().take(COLS).filter_map(name_of).map(String::from).collect();
        let is_twice = |at: usize| names[..at].iter().any(|it| it.eq_ignore_ascii_case(&names[at]));
        let is_whole = !names.is_empty() && names.len() == given.len() && !(0..names.len()).any(is_twice);
        is_whole.then_some(names)
}

pub(crate) fn count(op: &Json, key: &str, other: f64) -> f64 {
        op.part(key).num().unwrap_or(other)
}

pub(crate) fn rows(op: &Json, size: usize) -> Result<Vec<Json>, String> {
        let rows = op.part("rows").list();
        let is_over = |row: &Json| row.list().iter().skip(size).any(Json::is_true);
        if rows.iter().any(is_over) {
                return bad("import.rows");
        }
        let cell = |row: &Json, at: usize| row.list().get(at).cloned().unwrap_or_default();
        Ok(rows.iter().map(|row| Json::List((0..size).map(|at| cell(row, at)).collect())).collect())
}
