use crate::{gz, lz};
use ai_ax_server_db_share::{CHUNK, HEADER, IMAGE, Json, PATCH};
use alloc::string::String;
use alloc::vec::Vec;

const _MAGIC: u32 = 0x4158_4442;

const _START: usize = HEADER as usize;

const _ROW: usize = 8;

pub(crate) type Parts = Vec<Vec<u8>>;

#[derive(Clone, Default)]
pub(crate) struct Head {
        pub(crate) kind: u32,
        pub(crate) gen_at: u32,
        pub(crate) pages: u32,
        pub(crate) size: u32,
        pub(crate) sum: u32,
        pub(crate) base: String,
        pub(crate) table: Vec<(u32, u32)>,
        pub(crate) tail: Option<(u32, u32)>,
        pub(crate) row: usize,
}

pub(crate) fn sum(bytes: &[u8]) -> u32 {
        let (words, rest) = bytes.as_chunks::<8>();
        let tail = rest.iter().fold(bytes.len() as u64, |sum, byte| sum << 8 ^ sum >> 56 ^ u64::from(*byte));
        let step = |sum: u64, word: u64| (sum ^ word).wrapping_mul(0x9e37_79b9_7f4a_7c15).rotate_left(29);
        let all = step(words.iter().map(|it| u64::from_le_bytes(*it)).fold(0xcbf2_9ce4_8422_2325, step) ^ tail, 0);
        (all ^ all >> 32) as u32
}

fn _word(bytes: &[u8], at: usize) -> Option<u32> {
        bytes.get(at * 4..)?.first_chunk::<4>().map(|it| u32::from_be_bytes(*it))
}

fn _words<const N: usize>(bytes: &[u8]) -> Option<[u32; N]> {
        (bytes.len() >= N * 4).then(|| core::array::from_fn(|at| _word(bytes, at).unwrap_or(0)))
}

fn _table(head: &Head) -> Vec<u8> {
        head.tail.iter().chain(&head.table).flat_map(|it| [it.0.to_be_bytes(), it.1.to_be_bytes()].concat()).collect()
}

fn _sum(head: &Head) -> u32 {
        let words = [head.kind, head.gen_at, head.pages, head.size].map(u32::to_be_bytes).concat();
        sum(&[words.as_slice(), head.base.as_bytes(), &_table(head)].concat())
}

pub(crate) fn body_at(head: &Head) -> usize {
        let (count, size) = head.tail.map_or((0, 0), |it| (1, it.0 as usize));
        _START + head.base.len() + (head.table.len() + count) * head.row + size
}

pub(crate) fn part_at(head: &Head, index: usize) -> usize {
        body_at(head) + head.table[..index].iter().map(|it| it.0 as usize).sum::<usize>()
}

pub(crate) fn build([kind, gen_at, pages]: [u32; 3], base: &str, packed: Parts, tail: &[u8]) -> (Head, Parts) {
        let own = (!tail.is_empty()).then(|| lz::pack(tail));
        let row = |it: &Vec<u8>| (it.len() as u32, sum(it));
        let (tail, table) = (own.as_ref().map(row), packed.iter().map(row).collect());
        let mut head = Head { kind, gen_at, pages, base: base.into(), table, tail, row: _ROW, ..Head::default() };
        head.size = part_at(&head, head.table.len()) as u32;
        head.sum = _sum(&head);
        let count = packed.len() + own.iter().len();
        let words = [_MAGIC, kind, gen_at, pages, count as u32, head.size, head.sum, base.len() as u32];
        let start = [&words.map(u32::to_be_bytes).concat(), base.as_bytes(), &_table(&head)].concat();
        (head, [start].into_iter().chain(own).chain(packed).collect())
}

pub(crate) fn brief(bytes: &[u8]) -> Option<Head> {
        let [magic, kind, gen_at, pages, _, size, sum, _] = _words(bytes)?;
        let is_own = magic == _MAGIC && (kind == IMAGE || kind == PATCH);
        is_own.then(|| Head { kind, gen_at, pages, size, sum, ..Head::default() })
}

fn _filled(bytes: &[u8], row: usize, count: usize) -> Option<Head> {
        let mut head = Head { row, ..brief(bytes)? };
        let end = _START + _word(bytes, 7)? as usize;
        let table = bytes.get(end..end + count.checked_mul(row)?)?;
        head.base = String::from_utf8(bytes.get(_START..end)?.into()).ok()?;
        let part = |it: &[u8]| Some((_word(it, 0)?, _word(it, 1).unwrap_or(0)));
        head.table = table.chunks_exact(row.max(1)).filter_map(part).collect();
        let most = if head.kind == IMAGE { head.pages.div_ceil(CHUNK) } else { 1 };
        head.tail = (count > most as usize).then(|| head.table.remove(0));
        Some(head)
}

fn _old(bytes: &[u8]) -> Option<Head> {
        let is_image = _word(bytes, 1)? == IMAGE;
        let (row, count) = if is_image { (4, _word(bytes, 4)? as usize) } else { (0, 0) };
        let mut head = _filled(bytes, row, count)?;
        (head.sum, head.size) = (head.size, head.sum);
        if !is_image {
                head.table.push((head.size.checked_sub(body_at(&head) as u32)?, 0));
        }
        (part_at(&head, head.table.len()) == head.size as usize).then_some(head)
}

pub(crate) fn full(bytes: &[u8]) -> Option<Head> {
        let head = _filled(bytes, _ROW, _word(bytes, 4)? as usize).filter(|it| _sum(it) == it.sum);
        head.or_else(|| _old(bytes))
}

pub(crate) fn opened(head: &Head, index: usize, part: &[u8]) -> Option<Vec<u8>> {
        let (size, check) = *head.table.get(index)?;
        if head.row != _ROW {
                return gz::unpack(part).filter(|_| part.len() == size as usize);
        }
        (part.len() == size as usize && sum(part) == check).then(|| lz::unpack(part))?
}

pub(crate) fn tailed(head: &Head, body: &[u8]) -> Option<Vec<u8>> {
        let ((size, check), end) = (head.tail?, body_at(head));
        lz::unpack(body.get(end - size as usize..end).filter(|it| sum(it) == check)?)
}

pub(crate) fn shown(head: &Head) -> [(&'static str, Json); 5] {
        [
                ("gen", head.gen_at.into()),
                ("pages", head.pages.into()),
                ("size", head.size.into()),
                ("sum", head.sum.into()),
                ("kind", head.kind.into()),
        ]
}
