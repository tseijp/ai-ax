use ai_ax_server_db_share::{HEADER, IMAGE};
use alloc::vec::Vec;

const _HEAD: usize = 48;

pub(crate) fn headed(body: &[u8]) -> usize {
        let word = |at: usize| body[at * 4..].first_chunk::<4>().map_or(0, |it| u32::from_be_bytes(*it));
        if word(1) == IMAGE { (HEADER + word(7) + word(4) * 8) as usize } else { body.len() }
}

pub(crate) fn rotted(body: &mut Vec<u8>, nth: usize, is_cut: bool) {
        if is_cut {
                return body.truncate(nth * 7919 % body.len());
        }
        let most = if nth.is_multiple_of(2) { body.len() } else { body.len().min(_HEAD) };
        body[nth * 7919 % most] ^= 1 << (nth % 8);
}
