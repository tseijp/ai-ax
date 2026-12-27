#![no_std]

extern crate alloc;

use alloc::collections::BTreeMap;
use alloc::vec::Vec;
use core::cell::Cell;

pub type Hunk = [usize; 4];

const _LARGE: usize = 1 << 22;

const _WORK: usize = 1 << 23;

pub const LETTER: usize = 4;

fn _same<'a, T: PartialEq + 'a>(a: impl Iterator<Item = &'a T>, b: impl Iterator<Item = &'a T>) -> usize {
        a.zip(b).take_while(|it| it.0 == it.1).count()
}

pub fn spanned<T: PartialEq>(old: &[T], new: &[T]) -> [usize; 3] {
        let head = _same(old.iter(), new.iter());
        let most = old.len().min(new.len()) - head;
        let tail = _same(old.iter().rev().take(most), new.iter().rev().take(most));
        [head, old.len() - tail, new.len() - tail]
}

fn _heavy(it: &u16) -> usize {
        if [0x0A, 0x20, 0x3000].contains(it) { 1 } else { LETTER }
}

fn _longest<T: PartialEq>(old: &[T], new: &[T], heavy: impl Fn(&T) -> usize, work: &Cell<usize>) -> [usize; 4] {
        let (mut best, mut row) = ([0; 4], Vec::from_iter(core::iter::repeat_n([0; 2], new.len() + 1)));
        let is_small = old.len() * new.len() < _LARGE;
        let is_paid = |_: &(usize, &T)| is_small && work.replace(work.get().saturating_sub(new.len())) > 0;
        for (at, it) in old.iter().enumerate().take_while(is_paid) {
                let weight = heavy(it);
                for to in (0..new.len()).rev() {
                        row[to + 1] = if *it == new[to] { [row[to][0] + 1, row[to][1] + weight] } else { [0; 2] };
                        if row[to + 1][1] > best[3] {
                                let [size, sum] = row[to + 1];
                                best = [at + 1 - size, to + 1 - size, size, sum];
                        }
                }
        }
        best
}

fn _split<T: PartialEq>(
        old: &[T],
        new: &[T],
        [at, to, least]: [usize; 3],
        heavy: fn(&T) -> usize,
        work: &Cell<usize>,
) -> Vec<Hunk> {
        let [head, was, now] = spanned(old, new);
        let (old, new, at, to) = (&old[head..was], &new[head..now], at + head, to + head);
        let [left, right, size, sum] = _longest(old, new, heavy, work);
        if sum < least {
                let is_changed = !old.is_empty() || !new.is_empty();
                return is_changed.then(|| [at, at + old.len(), to, to + new.len()]).into_iter().collect();
        }
        let (next, rest) = (left + size, right + size);
        let ends = _split(&old[next..], &new[rest..], [at + next, to + rest, least], heavy, work);
        [_split(&old[..left], &new[..right], [at, to, least], heavy, work), ends].concat()
}

fn _parts<'a>(old: &'a [u16], new: &'a [u16], is_end: impl Fn(&u16) -> bool, work: &Cell<usize>) -> Vec<Hunk> {
        let [was, now] = [old, new].map(|it| it.split_inclusive(&is_end).collect::<Vec<&[u16]>>());
        let mut seen: BTreeMap<&[u16], usize> = BTreeMap::new();
        let mut named = |it: &&'a [u16]| {
                let next = seen.len();
                (*seen.entry(*it).or_insert(next), it.iter().map(_heavy).sum::<usize>())
        };
        let [ids, more] = [&was, &now].map(|it| it.iter().map(&mut named).collect::<Vec<(usize, usize)>>());
        let sum = |parts: &[&[u16]]| parts.iter().map(|it| it.len()).sum::<usize>();
        let whole = |[a, b, c, d]: Hunk| [sum(&was[..a]), sum(&was[..b]), sum(&now[..c]), sum(&now[..d])];
        _split(&ids, &more, [0, 0, LETTER], |it| it.1, work).into_iter().map(whole).collect()
}

fn _within(old: &[u16], new: &[u16], [from, to, at, end]: Hunk, least: usize, work: &Cell<usize>) -> Vec<Hunk> {
        let is_low = |it: Option<&u16>| usize::from(it.is_some_and(|it| (0xDC00..0xE000).contains(it)));
        let mut out: Vec<Hunk> = Vec::new();
        for [from, to, at, end] in _split(&old[from..to], &new[at..end], [from, at, least], _heavy, work) {
                let [head, tail] = [is_low(old.get(from)) | is_low(new.get(at)), is_low(old.get(to))];
                match out.last_mut().filter(|it| it[1] + head >= from) {
                        Some(last) => (last[1], last[3]) = (to + tail, end + tail),
                        None => out.push([from - head, to + tail, at - head, end + tail]),
                }
        }
        out
}

pub fn hunks(old: &[u16], new: &[u16], least: usize) -> Vec<Hunk> {
        let work = Cell::new(_WORK);
        let is_phrase = |it: &u16| [0x20, 0x3001, 0x3002].contains(it);
        let fine = |it: Hunk| {
                let [was, now] = [&old[it[0]..it[1]], &new[it[2]..it[3]]];
                if was.len() * now.len() < _LARGE {
                        return _within(old, new, it, least, &work);
                }
                let parts = _parts(was, now, is_phrase, &work).into_iter();
                parts.flat_map(|[a, b, c, d]| {
                        _within(old, new, [it[0] + a, it[0] + b, it[2] + c, it[2] + d], least, &work)
                })
                .collect()
        };
        _parts(old, new, |it| *it == 0x0A, &work).into_iter().flat_map(fine).collect()
}
