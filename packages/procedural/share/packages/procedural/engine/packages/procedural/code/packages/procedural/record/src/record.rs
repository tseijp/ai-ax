use crate::json::{Json, Text};
use alloc::string::String;
use alloc::vec::Vec;

const _NULL: u64 = 0;
const _TRUE: u64 = 1;
const _FALSE: u64 = 2;
const _WHOLE: u64 = 4;
const _REF: u64 = 5;
const _REAL: u64 = 7;
const _ZERO: u64 = 8;
const _ONE: u64 = 9;
const _LIST: u64 = 10;
const _MAP: u64 = 11;
const _BLOB: u64 = 12;
const _TEXT: u64 = 13;

fn _size(out: &mut Vec<u8>, value: u64) {
        let size = (64 - value.max(1).leading_zeros()).div_ceil(7);
        for at in (0..size).rev() {
                out.push((value >> (at * 7)) as u8 & 127 | if at > 0 { 128 } else { 0 });
        }
}

fn _blob(out: &mut Vec<u8>, kind: u64, bytes: &[u8]) {
        _size(out, bytes.len() as u64 * 2 + kind);
        out.extend_from_slice(bytes);
}

fn _num(out: &mut Vec<u8>, value: f64) {
        if value == 0.0 || value == 1.0 {
                return _size(out, _ZERO + value as u64);
        }
        let whole = value as i32;
        if f64::from(whole) == value {
                _size(out, _WHOLE);
                return out.extend_from_slice(&whole.to_be_bytes());
        }
        _size(out, _REAL);
        out.extend_from_slice(&value.to_be_bytes());
}

pub fn write(out: &mut Vec<u8>, value: &Json) {
        match value {
                Json::Null => _size(out, _NULL),
                Json::Bool(is_true) => _size(out, if *is_true { _TRUE } else { _FALSE }),
                Json::Num(it) => _num(out, *it),
                Json::Text(it) => _blob(out, _TEXT, it.as_bytes()),
                Json::Bytes(it) => _blob(out, _BLOB, it),
                Json::Ref(it) => {
                        _size(out, _REF);
                        _blob(out, 0, it.as_bytes());
                }
                Json::List(items) => {
                        _size(out, _LIST);
                        _size(out, items.len() as u64);
                        items.iter().for_each(|it| write(out, it));
                }
                Json::Map(items) => {
                        _size(out, _MAP);
                        _size(out, items.len() as u64);
                        items.iter().for_each(|(key, it)| {
                                _blob(out, 0, key.as_bytes());
                                write(out, it);
                        });
                }
        }
}

pub fn join(items: &[&Json]) -> Vec<u8> {
        let mut out = Vec::new();
        _size(&mut out, _LIST);
        _size(&mut out, items.len() as u64);
        items.iter().for_each(|it| write(&mut out, it));
        out
}

fn _take<const N: usize>(bytes: &mut &[u8]) -> Option<[u8; N]> {
        let (head, tail) = bytes.split_first_chunk::<N>()?;
        *bytes = tail;
        Some(*head)
}

fn _seen(bytes: &mut &[u8]) -> Option<u64> {
        let mut value = 0;
        loop {
                let [byte] = _take(bytes)?;
                value = value << 7 | u64::from(byte & 127);
                if byte < 128 {
                        return Some(value);
                }
        }
}

fn _body<'a>(bytes: &mut &'a [u8], size: u64) -> Option<&'a [u8]> {
        let (body, tail) = bytes.split_at_checked(usize::try_from(size).ok()?)?;
        *bytes = tail;
        Some(body)
}

fn _text(bytes: &mut &[u8], size: u64) -> Option<Text> {
        String::from_utf8(_body(bytes, size)?.into()).ok().map(Text::Owned)
}

fn _word(bytes: &mut &[u8]) -> Option<Text> {
        let size = _seen(bytes)? / 2;
        _text(bytes, size)
}

pub fn read(bytes: &mut &[u8]) -> Option<Json> {
        match _seen(bytes)? {
                _NULL => Some(Json::Null),
                _TRUE => Some(Json::Bool(true)),
                _FALSE => Some(Json::Bool(false)),
                _WHOLE => _take(bytes).map(|it| Json::Num(f64::from(i32::from_be_bytes(it)))),
                _REF => _word(bytes).map(Json::Ref),
                _REAL => _take(bytes).map(|it| Json::Num(f64::from_be_bytes(it))),
                _ZERO => Some(Json::Num(0.0)),
                _ONE => Some(Json::Num(1.0)),
                _LIST => (0.._seen(bytes)?).map(|_| read(bytes)).collect::<Option<_>>().map(Json::List),
                _MAP => (0.._seen(bytes)?)
                        .map(|_| Some((_word(bytes)?, read(bytes)?)))
                        .collect::<Option<_>>()
                        .map(Json::Map),
                kind if kind < _BLOB => None,
                kind if kind % 2 == 0 => _body(bytes, (kind - _BLOB) / 2).map(|it| Json::Bytes(it.into())),
                kind => _text(bytes, (kind - _TEXT) / 2).map(Json::Text),
        }
}
