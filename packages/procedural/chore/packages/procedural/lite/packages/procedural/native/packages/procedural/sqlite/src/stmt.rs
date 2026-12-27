use ai_ax_share_engine_port::{Json, print};
use rusqlite::fallible_iterator::FallibleIterator;
use rusqlite::types::{Null, ValueRef};
use rusqlite::{Batch, Connection, Error, Statement};

type Found = Result<(Vec<Json>, Vec<Json>), String>;

pub(crate) fn say(error: Error) -> String {
        match error {
                Error::SqliteFailure(_, Some(text)) => text,
                it => it.to_string(),
        }
}

fn _bind(stmt: &mut Statement<'_>, at: usize, value: &Json) -> rusqlite::Result<()> {
        match value {
                Json::Num(it) if *it == (*it as i64) as f64 => stmt.raw_bind_parameter(at, *it as i64),
                Json::Num(it) => stmt.raw_bind_parameter(at, *it),
                Json::Text(it) => stmt.raw_bind_parameter(at, &**it),
                Json::Bytes(it) => stmt.raw_bind_parameter(at, it.as_slice()),
                Json::List(_) | Json::Map(_) => stmt.raw_bind_parameter(at, print(value)),
                _ => stmt.raw_bind_parameter(at, Null),
        }
}

fn _cell(cell: ValueRef<'_>) -> Json {
        match cell {
                ValueRef::Null => Json::Null,
                ValueRef::Integer(it) => Json::Num(it as f64),
                ValueRef::Real(it) => Json::Num(it),
                ValueRef::Text(it) => String::from_utf8_lossy(it).into_owned().into(),
                ValueRef::Blob(it) => Json::Bytes(it.to_vec()),
        }
}

fn _size(cell: &Json) -> usize {
        match cell {
                Json::Text(it) => it.len(),
                Json::Bytes(it) => it.len(),
                _ => 8,
        }
}

fn _names(stmt: &Statement<'_>) -> Vec<Json> {
        stmt.column_names().map(|it| it.to_string().into()).collect()
}

pub(crate) fn step(stmt: &mut Statement<'_>, params: &[Json], most: usize, room: usize) -> Result<Vec<Json>, String> {
        for (at, value) in params.iter().enumerate().take(stmt.parameter_count()) {
                _bind(stmt, at + 1, value).map_err(say)?;
        }
        let (mut rows, mut out, mut left) = (stmt.raw_query(), vec![], room);
        while out.len() < most {
                let Some(row) = rows.next().map_err(say)? else { break };
                let size = row.as_ref().column_count();
                let row: Vec<Json> = (0..size).map(|at| _cell(row.get_ref_unwrap(at))).collect();
                left = left.checked_sub(row.iter().map(_size).sum()).ok_or("too large")?;
                out.push(row.into());
        }
        Ok(out)
}

pub(crate) fn all(db: &Connection, text: &str, params: &[Json], most: usize, room: usize) -> Found {
        let (mut batch, mut out) = (Batch::new(db, text), (vec![], vec![]));
        while let Some(mut stmt) = batch.next().map_err(say)? {
                let rows = step(&mut stmt, params, most, room)?;
                out = (_names(&stmt), rows);
        }
        Ok(out)
}
