use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
pub(crate) struct Cut {
        _line: Vec<u8>,
        _data: String,
}

impl Cut {
        fn _lined(&mut self) -> Option<String> {
                let line = String::from_utf8_lossy(&self._line).into_owned();
                self._line.clear();
                let line = line.trim_end_matches('\r');
                if line.is_empty() {
                        return Some(core::mem::take(&mut self._data)).filter(|it| !it.is_empty());
                }
                let data = line.strip_prefix("data:")?;
                self._data.push_str(if self._data.is_empty() { "" } else { "\n" });
                self._data.push_str(data.strip_prefix(' ').unwrap_or(data));
                None
        }
        pub(crate) fn feed(&mut self, bytes: &[u8]) -> Vec<String> {
                let mut out = Vec::new();
                for part in bytes.split_inclusive(|it| *it == b'\n') {
                        self._line.extend_from_slice(part.strip_suffix(b"\n").unwrap_or(part));
                        if part.ends_with(b"\n") {
                                out.extend(self._lined());
                        }
                }
                out
        }
}
