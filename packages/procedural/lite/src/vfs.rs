use crate::ffi::{File, Str, Vfs};
use crate::file::METHODS;
use std::ffi::{c_char, c_int};

const _OK: c_int = 0;
const _CANTOPEN: c_int = 14;
const _MAIN: c_int = 0x100;

extern "C" fn _open(vfs: *mut Vfs, _: Str, file: *mut File, flags: c_int, out: *mut c_int) -> c_int {
        let is_main = flags & _MAIN != 0;
        unsafe {
                (*file).methods = if is_main { &METHODS } else { std::ptr::null() };
                (*file).data = vfs.cast();
                if !out.is_null() {
                        *out = flags;
                }
        }
        if is_main { _OK } else { _CANTOPEN }
}

extern "C" fn _delete(_: *mut Vfs, _: Str, _: c_int) -> c_int {
        _OK
}

extern "C" fn _access(_: *mut Vfs, _: Str, _: c_int, out: *mut c_int) -> c_int {
        unsafe { *out = 0 };
        _OK
}

extern "C" fn _full(_: *mut Vfs, name: Str, size: c_int, out: *mut c_char) -> c_int {
        let text = unsafe { std::ffi::CStr::from_ptr(name) }.to_bytes_with_nul();
        if text.len() > size as usize {
                return _CANTOPEN;
        }
        unsafe { std::ptr::copy_nonoverlapping(text.as_ptr().cast(), out, text.len()) };
        _OK
}

extern "C" fn _random(_: *mut Vfs, size: c_int, out: *mut c_char) -> c_int {
        unsafe { std::ptr::write_bytes(out, 7, size as usize) };
        size
}

extern "C" fn _sleep(_: *mut Vfs, _: c_int) -> c_int {
        _OK
}

extern "C" fn _time(_: *mut Vfs, out: *mut f64) -> c_int {
        unsafe { *out = 2_460_000.5 };
        _OK
}

pub fn vfs(name: Str) -> Vfs {
        Vfs {
                version: 1,
                file: size_of::<File>() as c_int,
                path: 64,
                next: std::ptr::null_mut(),
                name,
                data: std::ptr::null_mut(),
                open: _open,
                delete: _delete,
                access: _access,
                full: _full,
                links: [std::ptr::null_mut(); 4],
                random: _random,
                sleep: _sleep,
                time: _time,
                error: std::ptr::null_mut(),
        }
}
