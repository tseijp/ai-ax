use crate::disk::{Slot, open};
use crate::read::read;
use crate::stmt::{all, say, step};
use ai_ax_server_db_executor_step::Pages;
use ai_ax_share_engine_port::Json;
use rusqlite::Connection;
use std::mem::swap;

const _MANY: usize = 128;
const _HEAP: &str = "pragma hard_heap_limit = 268435456";

#[derive(Default)]
pub struct Lite {
        _db: Option<Connection>,
        _slot: Slot,
}

fn _open(slot: &Slot) -> rusqlite::Result<Connection> {
        let db = open(slot)?;
        db.set_prepared_statement_cache_capacity(_MANY);
        db.execute_batch(_HEAP)?;
        Ok(db)
}

fn _sql(db: &Connection, text: &str, params: &[Json]) -> Result<Json, String> {
        let Ok(mut stmt) = db.prepare_cached(text) else {
                return all(db, text, params, usize::MAX, usize::MAX).map(|it| Json::List(it.1));
        };
        step(&mut stmt, params, usize::MAX, usize::MAX).map(Json::List)
}

impl Lite {
        fn _lent<T>(&mut self, pages: &mut Pages, turn: impl FnOnce(&mut Connection) -> T) -> Option<T> {
                swap(pages, &mut self._slot.lock().unwrap());
                let out = self._db.as_mut().map(turn);
                swap(pages, &mut self._slot.lock().unwrap());
                out
        }
        pub fn open(&mut self) -> Result<Json, String> {
                self._db = None;
                self._db = Some(_open(&self._slot).map_err(say)?);
                Ok(Json::Null)
        }
        pub fn sql(&mut self, pages: &mut Pages, text: &str, params: &[Json]) -> Option<Result<Json, String>> {
                self._lent(pages, |db| _sql(db, text, params))
        }
        pub fn read(&mut self, pages: &mut Pages, args: &[Json]) -> Option<Result<Json, String>> {
                self._lent(pages, |db| read(db, args))
        }
}
