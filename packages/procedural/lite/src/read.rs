use crate::ffi::*;
use crate::stmt::all;
use ai_ax_share::Json;
use std::ffi::{CStr, c_int};
use std::time::{Duration, Instant};

const _WRITES: [c_int; 3] = [9, 18, 23];
const _PRAGMA: c_int = 19;
const _LENGTH: c_int = 0;
const _LIKE: c_int = 8;
const _PATTERN: c_int = 256;
const _STEPS: c_int = 10;
const _LONG: Duration = Duration::from_secs(5);

struct Rule {
        codes: Vec<c_int>,
        own: Vec<String>,
        left: f64,
        until: Instant,
}

extern "C" fn _guard(data: Any, code: c_int, one: Str, _: Str, _: Str, _: Str) -> c_int {
        let rule = unsafe { &*data.cast::<Rule>() };
        let name = if one.is_null() { c"" } else { unsafe { CStr::from_ptr(one) } }.to_string_lossy().to_lowercase();
        let is_own = _WRITES.contains(&code) && rule.own.iter().any(|it| name.starts_with(it));
        let is_shut = code == _PRAGMA && name != "table_info";
        c_int::from(is_own || is_shut || !rule.codes.contains(&code))
}

extern "C" fn _tick(data: Any) -> c_int {
        let rule = unsafe { &mut *data.cast::<Rule>() };
        rule.left -= f64::from(_STEPS);
        c_int::from(rule.left < 0.0 || rule.until < Instant::now())
}

pub fn read(db: Any, args: &[Json]) -> Result<Json, String> {
        let [Json::Text(text), Json::List(limits), codes, own] = args else {
                return Err("invalid read".into());
        };
        let [Json::Num(most), Json::Num(left), Json::Num(room)] = limits[..] else {
                return Err("invalid read".into());
        };
        let codes = codes.list().iter().filter_map(Json::num).map(|it| it as c_int).collect();
        let own = own.list().iter().filter_map(Json::text).map(String::from).collect();
        let until = Instant::now() + _LONG;
        let mut rule = Rule { codes, own, left, until };
        let data: Any = (&raw mut rule).cast();
        let old = unsafe {
                sqlite3_set_authorizer(db, Some(_guard), data);
                sqlite3_progress_handler(db, _STEPS, Some(_tick), data);
                [(_LENGTH, room as c_int), (_LIKE, _PATTERN)].map(|it| (it.0, sqlite3_limit(db, it.0, it.1)))
        };
        let out = all(db, text, &[], most as usize, room as usize);
        unsafe {
                old.into_iter().for_each(|it| _ = sqlite3_limit(db, it.0, it.1));
                sqlite3_set_authorizer(db, None, std::ptr::null_mut());
                sqlite3_progress_handler(db, 0, None, std::ptr::null_mut());
        }
        out.map(|(names, rows)| Json::List([vec![Json::List(names)], rows].concat()))
}
