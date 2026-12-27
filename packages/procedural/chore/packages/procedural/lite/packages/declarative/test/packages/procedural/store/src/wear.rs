use alloc::vec::Vec;

const _HEADER: u32 = 32;

const _IMAGE: u32 = 1;

const _CHUNK: u32 = 512;

const _HEAD: usize = 48;

pub(crate) fn headed(body: &[u8]) -> usize {
        let word = |at: usize| body[at * 4..].first_chunk::<4>().map_or(0, |it| u32::from_be_bytes(*it));
        let start = _HEADER + word(7);
        let own = if word(4) > word(3).div_ceil(_CHUNK) { word(start as usize / 4) } else { 0 };
        if word(1) == _IMAGE { (start + word(4) * 8 + own) as usize } else { body.len() }
}

pub(crate) fn rotted(body: &mut Vec<u8>, nth: usize, is_cut: bool) {
        if is_cut {
                return body.truncate(nth * 7919 % body.len());
        }
        let most = if nth.is_multiple_of(2) { body.len() } else { body.len().min(_HEAD) };
        body[nth * 7919 % most] ^= 1 << (nth % 8);
}
