use crate::ffi::{Any, File, Methods, Vfs};
use ai_ax_server_db::Pages;
use ai_ax_server_db::PAGE;
use std::ffi::{c_int, c_void};
use std::slice;

const _OK: c_int = 0;
const _IOERR: c_int = 10;
const _NOTFOUND: c_int = 12;
const _SHORT: c_int = 522;

fn _pages<'a>(file: *mut File) -> Option<&'a mut Pages> {
        unsafe { (*(*file).data.cast::<Vfs>()).data.cast::<Pages>().as_mut() }
}

extern "C" fn _read(file: *mut File, out: Any, size: c_int, from: i64) -> c_int {
        let out = unsafe { slice::from_raw_parts_mut(out.cast::<u8>(), size as usize) };
        match _pages(file).and_then(|it| it.read(from as usize, out)) {
                Some(true) => _OK,
                Some(false) => _SHORT,
                None => _IOERR,
        }
}

extern "C" fn _write(file: *mut File, data: *const c_void, size: c_int, from: i64) -> c_int {
        let Some(pages) = _pages(file) else { return _IOERR };
        pages.write(from as usize, unsafe { slice::from_raw_parts(data.cast::<u8>(), size as usize) });
        _OK
}

extern "C" fn _cut(file: *mut File, size: i64) -> c_int {
        _pages(file).map_or(_IOERR, |it| {
                it.cut(size as usize);
                _OK
        })
}

extern "C" fn _size(file: *mut File, out: *mut i64) -> c_int {
        _pages(file).map_or(_IOERR, |it| {
                unsafe { *out = it.size() as i64 };
                _OK
        })
}

extern "C" fn _reserved(_: *mut File, out: *mut c_int) -> c_int {
        unsafe { *out = 0 };
        _OK
}

extern "C" fn _done(_: *mut File) -> c_int {
        _OK
}

extern "C" fn _pass(_: *mut File, _: c_int) -> c_int {
        _OK
}

extern "C" fn _control(_: *mut File, _: c_int, _: Any) -> c_int {
        _NOTFOUND
}

extern "C" fn _sector(_: *mut File) -> c_int {
        PAGE as c_int
}

pub static METHODS: Methods = Methods {
        version: 1,
        close: _done,
        read: _read,
        write: _write,
        cut: _cut,
        sync: _pass,
        size: _size,
        lock: _pass,
        unlock: _pass,
        reserved: _reserved,
        control: _control,
        sector: _sector,
        device: _done,
};
