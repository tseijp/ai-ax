use crate::stmt::{all, say};
use ai_ax_share_engine_port::Json;
use rusqlite::Connection;
use rusqlite::hooks::{AuthAction, AuthContext, Authorization};
use rusqlite::limits::Limit;
use std::time::{Duration, Instant};

const _WRITES: [i32; 3] = [9, 18, 23];
const _PRAGMA: i32 = 19;
const _PATTERN: i32 = 256;
const _STEPS: i32 = 10;
const _LONG: Duration = Duration::from_secs(5);

fn _act(action: AuthAction<'_>) -> (i32, &str) {
        match action {
                AuthAction::Delete { table_name } => (_WRITES[0], table_name),
                AuthAction::Insert { table_name } => (_WRITES[1], table_name),
                AuthAction::Update { table_name, .. } => (_WRITES[2], table_name),
                AuthAction::Pragma { pragma_name, .. } => (_PRAGMA, pragma_name),
                AuthAction::Read { table_name, .. } => (20, table_name),
                AuthAction::Select => (21, ""),
                AuthAction::Function { .. } => (31, ""),
                AuthAction::Recursive => (33, ""),
                _ => (0, ""),
        }
}

fn _judge(action: AuthAction<'_>, codes: &[i32], own: &[String]) -> Authorization {
        let (code, name) = _act(action);
        let name = name.to_lowercase();
        let is_own = _WRITES.contains(&code) && own.iter().any(|it| name.starts_with(it));
        let is_shut = code == _PRAGMA && name != "table_info";
        if is_own || is_shut || !codes.contains(&code) { Authorization::Deny } else { Authorization::Allow }
}

fn _bound(db: &Connection, room: i32) -> rusqlite::Result<[(Limit, i32); 2]> {
        let (length, like) = (Limit::SQLITE_LIMIT_LENGTH, Limit::SQLITE_LIMIT_LIKE_PATTERN_LENGTH);
        Ok([(length, db.set_limit(length, room)?), (like, db.set_limit(like, _PATTERN)?)])
}

pub(crate) fn read(db: &mut Connection, args: &[Json]) -> Result<Json, String> {
        let [Json::Text(text), Json::List(limits), codes, own] = args else {
                return Err("invalid read".into());
        };
        let [Json::Num(most), Json::Num(mut left), Json::Num(room)] = limits[..] else {
                return Err("invalid read".into());
        };
        let codes: Vec<i32> = codes.list().iter().filter_map(Json::num).map(|it| it as i32).collect();
        let own: Vec<String> = own.list().iter().filter_map(Json::text).map(String::from).collect();
        let until = Instant::now() + _LONG;
        let tick = move || {
                left -= f64::from(_STEPS);
                left < 0.0 || until < Instant::now()
        };
        db.authorizer(Some(move |it: AuthContext<'_>| _judge(it.action, &codes, &own))).map_err(say)?;
        db.progress_handler(_STEPS, Some(tick)).map_err(say)?;
        let old = _bound(db, room as i32).map_err(say)?;
        let out = all(db, text, &[], most as usize, room as usize);
        old.into_iter().for_each(|it| _ = db.set_limit(it.0, it.1));
        db.authorizer(None::<fn(AuthContext<'_>) -> Authorization>).map_err(say)?;
        db.progress_handler(0, None::<fn() -> bool>).map_err(say)?;
        out.map(|(names, rows)| Json::List([vec![Json::List(names)], rows].concat()))
}
