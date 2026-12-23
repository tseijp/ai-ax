use crate::{gz, lz};
use ai_ax_server_db_share::{HEADER, IMAGE, Json, PATCH};
use alloc::string::String;
use alloc::vec::Vec;

const _MAGIC: u32 = 0x4158_4442;

const _START: usize = HEADER as usize;

const _ROW: usize = 8;

#[derive(Clone, Default)]
pub(crate) struct Head {
        pub(crate) kind: u32,
        pub(crate) gen_at: u32,
        pub(crate) pages: u32,
        pub(crate) size: u32,
        pub(crate) sum: u32,
        pub(crate) base: String,
        pub(crate) table: Vec<(u32, u32)>,
        pub(crate) row: usize,
}

pub(crate) fn sum(bytes: &[u8]) -> u32 {
        let words = bytes.chunks_exact(8);
        let tail =
                words.remainder().iter().fold(bytes.len() as u64, |sum, byte| sum << 8 ^ sum >> 56 ^ u64::from(*byte));
        let step = |sum: u64, word: &[u8]| {
                let word = word.first_chunk::<8>().map_or(0, |it| u64::from_le_bytes(*it));
                (sum ^ word).wrapping_mul(0x9e37_79b9_7f4a_7c15).rotate_left(29)
        };
        let all = step(words.fold(0xcbf2_9ce4_8422_2325, step) ^ tail, &[]);
        (all ^ all >> 32) as u32
}

fn _word(bytes: &[u8], at: usize) -> Option<u32> {
        bytes.get(at * 4..)?.first_chunk::<4>().map(|it| u32::from_be_bytes(*it))
}

fn _table(head: &Head) -> Vec<u8> {
        head.table.iter().flat_map(|it| [it.0.to_be_bytes(), it.1.to_be_bytes()].concat()).collect()
}

fn _sum(head: &Head) -> u32 {
        let words = [head.kind, head.gen_at, head.pages, head.size].map(u32::to_be_bytes).concat();
        sum(&[words.as_slice(), head.base.as_bytes(), &_table(head)].concat())
}

pub(crate) fn body_at(head: &Head) -> usize {
        _START + head.base.len() + head.table.len() * head.row
}

pub(crate) fn part_at(head: &Head, index: usize) -> usize {
        body_at(head) + head.table[..index].iter().map(|it| it.0 as usize).sum::<usize>()
}

pub(crate) fn build(kind: u32, gen_at: u32, pages: u32, base: &str, parts: &[Vec<u8>]) -> (Head, Vec<u8>) {
        let packed: Vec<Vec<u8>> = parts.iter().map(|it| lz::pack(it)).collect();
        let table = packed.iter().map(|it| (it.len() as u32, sum(it))).collect();
        let mut head = Head { kind, gen_at, pages, size: 0, sum: 0, base: base.into(), table, row: _ROW };
        head.size = (part_at(&head, packed.len())) as u32;
        head.sum = _sum(&head);
        let words = [_MAGIC, kind, gen_at, pages, packed.len() as u32, head.size, head.sum, base.len() as u32];
        let start = [&words.map(u32::to_be_bytes).concat(), base.as_bytes(), &_table(&head)].concat();
        let bytes = [start].into_iter().chain(packed).collect::<Vec<_>>().concat();
        (head, bytes)
}

pub(crate) fn brief(bytes: &[u8]) -> Option<Head> {
        let word = |at: usize| _word(bytes, at);
        let head = Head {
                kind: word(1)?,
                gen_at: word(2)?,
                pages: word(3)?,
                size: word(5)?,
                sum: word(6)?,
                ..Head::default()
        };
        (word(0)? == _MAGIC && (head.kind == IMAGE || head.kind == PATCH) && word(7).is_some()).then_some(head)
}

fn _filled(bytes: &[u8], row: usize, count: usize) -> Option<Head> {
        let mut head = Head { row, ..brief(bytes)? };
        let end = _START + _word(bytes, 7)? as usize;
        let table = bytes.get(end..end + count.checked_mul(row)?)?;
        head.base = String::from_utf8(bytes.get(_START..end)?.into()).ok()?;
        let part = |it: &[u8]| Some((_word(it, 0)?, _word(it, 1).unwrap_or(0)));
        head.table = table.chunks_exact(row.max(1)).filter_map(part).collect();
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

pub(crate) fn shown(head: &Head) -> [(&'static str, Json); 5] {
        let num = |value: u32| Json::Num(f64::from(value));
        [
                ("gen", num(head.gen_at)),
                ("pages", num(head.pages)),
                ("size", num(head.size)),
                ("sum", num(head.sum)),
                ("kind", num(head.kind)),
        ]
}
