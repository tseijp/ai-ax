use alloc::string::String;
use alloc::vec::Vec;

fn _nibble(byte: u8) -> Option<u8> {
        char::from(byte).to_digit(16).and_then(|it| u8::try_from(it).ok())
}

pub(crate) fn decoded(text: &str) -> Option<String> {
        let mut bytes = text.bytes();
        let mut out = Vec::new();
        while let Some(it) = bytes.next() {
                let made = if it == b'%' { _nibble(bytes.next()?)? << 4 | _nibble(bytes.next()?)? } else { it };
                out.push(made);
        }
        String::from_utf8(out).ok()
}

pub(crate) fn is_under(path: &str, head: &str) -> bool {
        path.strip_prefix(head).is_some_and(|rest| rest.is_empty() || head.ends_with('/') || rest.starts_with('/'))
}
