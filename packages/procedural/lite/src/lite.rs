use crate::ffi::*;
use crate::read::read;
use crate::stmt::{all, error, step};
use crate::vfs::vfs;
use ai_ax_server_db::Pages;
use ai_ax_share::Json;
use std::collections::HashMap;
use std::ffi::{CString, c_int};
use std::sync::atomic::{AtomicUsize, Ordering};

const _OPEN: c_int = 0x2 | 0x4 | 0x8000;
const _MANY: usize = 128;
const _HEAP: i64 = 256 << 20;

static _COUNT: AtomicUsize = AtomicUsize::new(0);

pub struct Lite {
        _db: Any,
        _vfs: *mut Vfs,
        _stmts: HashMap<String, Any>,
}

impl Lite {
        pub fn new() -> Lite {
                let name = CString::new(format!("page{}", _COUNT.fetch_add(1, Ordering::Relaxed))).unwrap();
                let vfs = Box::into_raw(Box::new(vfs(name.into_raw())));
                unsafe {
                        sqlite3_hard_heap_limit64(_HEAP);
                        sqlite3_vfs_register(vfs, 0);
                }
                Lite { _db: std::ptr::null_mut(), _vfs: vfs, _stmts: HashMap::new() }
        }
        fn _lent<T>(&mut self, pages: &mut Pages, turn: impl FnOnce(&mut Lite) -> T) -> T {
                unsafe { (*self._vfs).data = (&raw mut *pages).cast() };
                let out = turn(self);
                unsafe { (*self._vfs).data = std::ptr::null_mut() };
                out
        }
        fn _open(&mut self) -> Result<Json, String> {
                self._close();
                let code = unsafe { sqlite3_open_v2(c"db".as_ptr(), &raw mut self._db, _OPEN, (*self._vfs).name) };
                if code == 0 { Ok(Json::Null) } else { Err(error(self._db)) }
        }
        fn _close(&mut self) {
                self._stmts.drain().for_each(|it| _ = unsafe { sqlite3_finalize(it.1) });
                unsafe { sqlite3_close_v2(self._db) };
        }
        fn _kept(&mut self, text: &str) -> Option<Any> {
                if let Some(stmt) = self._stmts.get(text) {
                        return Some(*stmt);
                }
                let mut stmt: Any = std::ptr::null_mut();
                let mut rest: Str = std::ptr::null();
                let (from, size) = (text.as_ptr().cast(), text.len() as c_int);
                let code = unsafe { sqlite3_prepare_v2(self._db, from, size, &raw mut stmt, &raw mut rest) };
                let is_one = code == 0 && !stmt.is_null() && unsafe { rest.offset_from(from) } == size as isize;
                if !is_one {
                        unsafe { sqlite3_finalize(stmt) };
                        return None;
                }
                if self._stmts.len() == _MANY {
                        self._stmts.drain().for_each(|it| _ = unsafe { sqlite3_finalize(it.1) });
                }
                self._stmts.insert(text.into(), stmt);
                Some(stmt)
        }
        fn _sql(&mut self, text: &str, params: &[Json]) -> Result<Json, String> {
                let Some(stmt) = self._kept(text) else {
                        return all(self._db, text, params, usize::MAX, usize::MAX).map(|it| Json::List(it.1));
                };
                step(self._db, stmt, params, usize::MAX, usize::MAX).map(Json::List)
        }
        pub fn open(&mut self, pages: &mut Pages) -> Result<Json, String> {
                self._lent(pages, Lite::_open)
        }
        pub fn sql(&mut self, pages: &mut Pages, text: &str, params: &[Json]) -> Result<Json, String> {
                self._lent(pages, |it| it._sql(text, params))
        }
        pub fn read(&mut self, pages: &mut Pages, args: &[Json]) -> Result<Json, String> {
                self._lent(pages, |it| read(it._db, args))
        }
}

impl Default for Lite {
        fn default() -> Lite {
                Lite::new()
        }
}

impl Drop for Lite {
        fn drop(&mut self) {
                self._close();
                unsafe {
                        sqlite3_vfs_unregister(self._vfs);
                        let vfs = Box::from_raw(self._vfs);
                        drop(CString::from_raw(vfs.name.cast_mut()));
                }
        }
}
