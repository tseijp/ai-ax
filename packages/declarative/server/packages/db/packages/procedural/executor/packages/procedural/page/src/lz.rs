use alloc::vec;
use alloc::vec::Vec;

const _LEAST: usize = 4;

const _FAR: usize = 65535;

const _BITS: u32 = 15;

fn _word(bytes: &[u8], at: usize) -> u32 {
        bytes[at..].first_chunk::<4>().map_or(0, |it| u32::from_le_bytes(*it))
}

fn _count(out: &mut Vec<u8>, size: usize) {
        let mut rest = size;
        while rest >= 255 {
                out.push(255);
                rest -= 255;
        }
        out.push(rest as u8);
}

fn _part(out: &mut Vec<u8>, plain: &[u8], far: usize, size: usize) {
        let more = size.saturating_sub(_LEAST);
        out.push((plain.len().min(15) << 4 | more.min(15)) as u8);
        if plain.len() >= 15 {
                _count(out, plain.len() - 15);
        }
        out.extend_from_slice(plain);
        if size == 0 {
                return;
        }
        out.extend_from_slice(&(far as u16).to_le_bytes());
        if more >= 15 {
                _count(out, more - 15);
        }
}

pub(crate) fn pack(bytes: &[u8]) -> Vec<u8> {
        let mut out = Vec::with_capacity(bytes.len() / 2 + 16);
        let mut seen = vec![0u32; 1 << _BITS];
        let (mut at, mut from) = (0, 0);
        out.extend_from_slice(&(bytes.len() as u32).to_be_bytes());
        while at + _LEAST <= bytes.len() {
                let word = _word(bytes, at);
                let slot = &mut seen[(word.wrapping_mul(2_654_435_761) >> (32 - _BITS)) as usize];
                let old = *slot as usize;
                *slot = at as u32 + 1;
                if old == 0 || at + 1 - old > _FAR || _word(bytes, old - 1) != word {
                        at += 1 + ((at - from) >> 6);
                        continue;
                }
                let rest = &bytes[at + _LEAST..];
                let more = rest.iter().zip(&bytes[old - 1 + _LEAST..]).position(|(left, right)| left != right);
                let size = _LEAST + more.unwrap_or(rest.len());
                _part(&mut out, &bytes[from..at], at + 1 - old, size);
                at += size;
                from = at;
        }
        _part(&mut out, &bytes[from..], 0, 0);
        out
}

fn _take<'a>(bytes: &mut &'a [u8], size: usize) -> Option<&'a [u8]> {
        let (head, tail) = bytes.split_at_checked(size)?;
        *bytes = tail;
        Some(head)
}

fn _size(bytes: &mut &[u8], short: usize) -> Option<usize> {
        let mut size = short;
        while short == 15 {
                let byte = _take(bytes, 1)?[0];
                size += usize::from(byte);
                if byte < 255 {
                        break;
                }
        }
        Some(size)
}

pub(crate) fn unpack(bytes: &[u8]) -> Option<Vec<u8>> {
        let mut rest = bytes;
        let full = u32::from_be_bytes(_take(&mut rest, 4)?.try_into().ok()?) as usize;
        let mut out: Vec<u8> = Vec::with_capacity(full.min(bytes.len() * 255));
        while !rest.is_empty() {
                let token = usize::from(_take(&mut rest, 1)?[0]);
                let plain = _size(&mut rest, token >> 4)?;
                out.extend_from_slice(_take(&mut rest, plain)?);
                if rest.is_empty() {
                        break;
                }
                let far = usize::from(u16::from_le_bytes(_take(&mut rest, 2)?.try_into().ok()?));
                let mut size = _size(&mut rest, token & 15)? + _LEAST;
                let from = out.len().checked_sub(far).filter(|_| far > 0 && out.len() + size <= full)?;
                while size > 0 {
                        let step = size.min(out.len() - from);
                        out.extend_from_within(from..from + step);
                        size -= step;
                }
        }
        (out.len() == full).then_some(out)
}
