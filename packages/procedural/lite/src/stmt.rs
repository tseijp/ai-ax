use crate::ffi::*;
use ai_ax_share::Json;
use std::ffi::{CStr, CString, c_int, c_void};

const _ROW: c_int = 100;
const _DONE: c_int = 101;
const _KEEP: isize = 0;

type Found = Result<(Vec<Json>, Vec<Json>), String>;

pub fn error(db: Any) -> String {
        unsafe { CStr::from_ptr(sqlite3_errmsg(db)) }.to_string_lossy().into_owned()
}

fn _bind(stmt: Any, params: &[Json]) {
        let count = unsafe { sqlite3_bind_parameter_count(stmt) } as usize;
        for (at, value) in params.iter().enumerate().take(count) {
                let at = at as c_int + 1;
                unsafe {
                        match value {
                                Json::Num(it) if *it == (*it as i64) as f64 => sqlite3_bind_int64(stmt, at, *it as i64),
                                Json::Num(it) => sqlite3_bind_double(stmt, at, *it),
                                Json::Text(it) => {
                                        sqlite3_bind_text(stmt, at, it.as_ptr().cast(), it.len() as c_int, _KEEP)
                                }
                                Json::Bytes(it) => sqlite3_bind_blob(
                                        stmt,
                                        at,
                                        it.as_ptr().cast::<c_void>(),
                                        it.len() as c_int,
                                        _KEEP,
                                ),
                                _ => sqlite3_bind_null(stmt, at),
                        };
                }
        }
}

fn _bytes(stmt: Any, at: c_int) -> Vec<u8> {
        let data = unsafe { sqlite3_column_blob(stmt, at) };
        let size = unsafe { sqlite3_column_bytes(stmt, at) } as usize;
        if data.is_null() { Vec::new() } else { unsafe { std::slice::from_raw_parts(data, size) }.to_vec() }
}

fn _string(bytes: Vec<u8>) -> String {
        String::from_utf8(bytes).unwrap_or_else(|it| String::from_utf8_lossy(it.as_bytes()).into_owned())
}

fn _cell(stmt: Any, at: c_int) -> Json {
        match unsafe { sqlite3_column_type(stmt, at) } {
                1 | 2 => Json::Num(unsafe { sqlite3_column_double(stmt, at) }),
                3 => _string(_bytes(stmt, at)).into(),
                4 => Json::Bytes(_bytes(stmt, at)),
                _ => Json::Null,
        }
}

fn _size(cell: &Json) -> usize {
        match cell {
                Json::Text(it) => it.len(),
                Json::Bytes(it) => it.len(),
                _ => 8,
        }
}

fn _names(stmt: Any) -> Vec<Json> {
        let name = |at: c_int| unsafe { CStr::from_ptr(sqlite3_column_name(stmt, at)) }.to_string_lossy().into_owned();
        (0..unsafe { sqlite3_column_count(stmt) }).map(|at| name(at).into()).collect()
}

fn _rows(db: Any, stmt: Any, most: usize, room: usize) -> Result<Vec<Json>, String> {
        let (mut rows, mut left) = (vec![], room);
        while rows.len() < most {
                let code = unsafe { sqlite3_step(stmt) };
                if code == _DONE {
                        break;
                }
                if code != _ROW {
                        return Err(error(db));
                }
                let size = unsafe { sqlite3_column_count(stmt) };
                let row: Vec<Json> = (0..size).map(|at| _cell(stmt, at)).collect();
                left = left.checked_sub(row.iter().map(_size).sum()).ok_or("too large")?;
                rows.push(row.into());
        }
        Ok(rows)
}

pub fn step(db: Any, stmt: Any, params: &[Json], most: usize, room: usize) -> Result<Vec<Json>, String> {
        _bind(stmt, params);
        let out = _rows(db, stmt, most, room);
        unsafe {
                sqlite3_reset(stmt);
                sqlite3_clear_bindings(stmt);
        }
        out
}

pub fn all(db: Any, text: &str, params: &[Json], most: usize, room: usize) -> Found {
        let text = CString::new(text).map_err(|it| it.to_string())?;
        let mut rest = text.as_ptr();
        let mut out = Ok((vec![], vec![]));
        while unsafe { *rest } != 0 && out.is_ok() {
                let mut stmt: Any = std::ptr::null_mut();
                if unsafe { sqlite3_prepare_v2(db, rest, -1, &raw mut stmt, &raw mut rest) } != 0 {
                        return Err(error(db));
                }
                if !stmt.is_null() {
                        out = step(db, stmt, params, most, room).map(|it| (_names(stmt), it));
                }
                unsafe { sqlite3_finalize(stmt) };
        }
        out
}
