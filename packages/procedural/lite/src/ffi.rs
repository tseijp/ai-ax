use std::ffi::{c_char, c_int, c_void};

pub type Any = *mut c_void;
pub type Str = *const c_char;
pub type Guard = extern "C" fn(Any, c_int, Str, Str, Str, Str) -> c_int;
pub type Tick = extern "C" fn(Any) -> c_int;

#[repr(C)]
pub struct Vfs {
        pub version: c_int,
        pub file: c_int,
        pub path: c_int,
        pub next: *mut Vfs,
        pub name: Str,
        pub data: Any,
        pub open: extern "C" fn(*mut Vfs, Str, *mut File, c_int, *mut c_int) -> c_int,
        pub delete: extern "C" fn(*mut Vfs, Str, c_int) -> c_int,
        pub access: extern "C" fn(*mut Vfs, Str, c_int, *mut c_int) -> c_int,
        pub full: extern "C" fn(*mut Vfs, Str, c_int, *mut c_char) -> c_int,
        pub links: [Any; 4],
        pub random: extern "C" fn(*mut Vfs, c_int, *mut c_char) -> c_int,
        pub sleep: extern "C" fn(*mut Vfs, c_int) -> c_int,
        pub time: extern "C" fn(*mut Vfs, *mut f64) -> c_int,
        pub error: Any,
}

#[repr(C)]
pub struct File {
        pub methods: *const Methods,
        pub data: Any,
}

#[repr(C)]
pub struct Methods {
        pub version: c_int,
        pub close: extern "C" fn(*mut File) -> c_int,
        pub read: extern "C" fn(*mut File, Any, c_int, i64) -> c_int,
        pub write: extern "C" fn(*mut File, *const c_void, c_int, i64) -> c_int,
        pub cut: extern "C" fn(*mut File, i64) -> c_int,
        pub sync: extern "C" fn(*mut File, c_int) -> c_int,
        pub size: extern "C" fn(*mut File, *mut i64) -> c_int,
        pub lock: extern "C" fn(*mut File, c_int) -> c_int,
        pub unlock: extern "C" fn(*mut File, c_int) -> c_int,
        pub reserved: extern "C" fn(*mut File, *mut c_int) -> c_int,
        pub control: extern "C" fn(*mut File, c_int, Any) -> c_int,
        pub sector: extern "C" fn(*mut File) -> c_int,
        pub device: extern "C" fn(*mut File) -> c_int,
}

#[link(name = "sqlite3")]
unsafe extern "C" {
        pub fn sqlite3_vfs_register(vfs: *mut Vfs, is_default: c_int) -> c_int;
        pub fn sqlite3_vfs_unregister(vfs: *mut Vfs) -> c_int;
        pub fn sqlite3_open_v2(name: Str, db: *mut Any, flags: c_int, vfs: Str) -> c_int;
        pub fn sqlite3_close_v2(db: Any) -> c_int;
        pub fn sqlite3_prepare_v2(db: Any, text: Str, size: c_int, stmt: *mut Any, tail: *mut Str) -> c_int;
        pub fn sqlite3_bind_parameter_count(stmt: Any) -> c_int;
        pub fn sqlite3_bind_null(stmt: Any, at: c_int) -> c_int;
        pub fn sqlite3_bind_int64(stmt: Any, at: c_int, value: i64) -> c_int;
        pub fn sqlite3_bind_double(stmt: Any, at: c_int, value: f64) -> c_int;
        pub fn sqlite3_bind_text(stmt: Any, at: c_int, text: Str, size: c_int, free: isize) -> c_int;
        pub fn sqlite3_bind_blob(stmt: Any, at: c_int, data: *const c_void, size: c_int, free: isize) -> c_int;
        pub fn sqlite3_step(stmt: Any) -> c_int;
        pub fn sqlite3_reset(stmt: Any) -> c_int;
        pub fn sqlite3_clear_bindings(stmt: Any) -> c_int;
        pub fn sqlite3_finalize(stmt: Any) -> c_int;
        pub fn sqlite3_column_count(stmt: Any) -> c_int;
        pub fn sqlite3_column_name(stmt: Any, at: c_int) -> Str;
        pub fn sqlite3_column_type(stmt: Any, at: c_int) -> c_int;
        pub fn sqlite3_column_double(stmt: Any, at: c_int) -> f64;
        pub fn sqlite3_column_bytes(stmt: Any, at: c_int) -> c_int;
        pub fn sqlite3_column_blob(stmt: Any, at: c_int) -> *const u8;
        pub fn sqlite3_errmsg(db: Any) -> Str;
        pub fn sqlite3_limit(db: Any, kind: c_int, value: c_int) -> c_int;
        pub fn sqlite3_hard_heap_limit64(size: i64) -> i64;
        pub fn sqlite3_set_authorizer(db: Any, guard: Option<Guard>, data: Any) -> c_int;
        pub fn sqlite3_progress_handler(db: Any, steps: c_int, tick: Option<Tick>, data: Any);
}
