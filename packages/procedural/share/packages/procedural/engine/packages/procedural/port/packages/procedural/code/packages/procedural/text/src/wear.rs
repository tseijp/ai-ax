use crate::mark::{BREAK, Mark, Side};
use alloc::vec::Vec;

pub(crate) type Unit = (u16, [Option<usize>; 3]);

type Worn<'a, T> = Vec<Option<&'a Vec<T>>>;

fn _worn<'a, T: PartialEq>(side: &'a Side<T>, name: Option<&T>, is_line: bool) -> Worn<'a, T> {
        let mut out: Worn<'a, T> = Vec::from_iter((0..=side.text.len()).map(|_| None));
        for ([from, stop], rest) in side.marks.iter().filter(|it| it.1.first() == name) {
                let stop = (*stop).min(out.len());
                out[(*from).min(stop)..stop].fill(Some(rest));
        }
        for at in (1..out.len()).filter(|at| is_line && side.text[at - 1] != BREAK) {
                out[at] = out[at - 1];
        }
        out
}

fn _picked<V: PartialEq>([base, own, other]: [Option<V>; 3]) -> Option<V> {
        match (own, other) {
                (own, None) => own,
                (None, other) => other,
                (own, other) if own == base => other,
                (own, _) => own,
        }
}

fn _near(all: &[bool]) -> Vec<Option<usize>> {
        let mut last = None;
        let step = |(at, is_kept): (usize, &bool)| {
                last = if *is_kept { Some(at) } else { last };
                last
        };
        all.iter().enumerate().map(step).collect()
}

fn _runs<T: PartialEq + Clone>(units: &[Unit], worn: &[Worn<'_, T>; 3]) -> Vec<Mark<T>> {
        let on = |at: usize, side: usize| units[at].1[side].map(|it| worn[side][it]);
        let pick = |at: usize| _picked([0, 1, 2].map(|it| on(at, it))).flatten();
        let mut kept: Vec<bool> = units.iter().map(|it| it.1[0].is_some()).collect();
        let before = _near(&kept);
        kept.reverse();
        let after = _near(&kept);
        let value = |at: usize| {
                let side = usize::from(units[at].1[1].is_none()) + 1;
                let [Some(from), Some(to)] = [before[at], after[units.len() - 1 - at].map(|it| units.len() - 1 - it)]
                else {
                        return pick(at);
                };
                let is_in = from < to && pick(from) == pick(to) && on(at, side) == on(from, side);
                pick(if is_in { from } else { at })
        };
        let mut out: Vec<Mark<T>> = Vec::new();
        for (at, rest) in (0..units.len()).filter_map(|at| Some((at, value(at)?))) {
                match out.last_mut().filter(|it| it.0[1] == at && it.1 == *rest) {
                        Some(last) => last.0[1] = at + 1,
                        None => out.push(([at, at + 1], Vec::clone(rest))),
                }
        }
        out
}

fn _lines<T: PartialEq + Clone>(units: &[Unit], worn: &[Worn<'_, T>; 3]) -> Vec<Mark<T>> {
        let mut from = 0;
        let one = |line: &[Unit]| {
                let ends = [from, from + (line.len() - 1).max(1)];
                from += line.len();
                let on = |side: usize| line.iter().find_map(|it| it.1[side]).map(|it| worn[side][it]);
                _picked([0, 1, 2].map(on)).flatten().map(|it| (ends, Vec::clone(it)))
        };
        units.split_inclusive(|it| it.0 == BREAK).filter_map(one).collect()
}

pub(crate) fn dressed<T: PartialEq + Clone>(
        units: &[Unit],
        all: [&Side<T>; 3],
        is_line: impl Fn(&T) -> bool,
) -> Vec<Mark<T>> {
        let mut names: Vec<Option<&T>> = Vec::new();
        for name in [all[1], all[2]].iter().flat_map(|it| &it.marks).map(|it| it.1.first()) {
                names.extend((!names.contains(&name)).then_some(name));
        }
        let one = |name: &Option<&T>| {
                let is_block = name.is_some_and(&is_line);
                let worn = all.map(|it| _worn(it, *name, is_block));
                if is_block { _lines(units, &worn) } else { _runs(units, &worn) }
        };
        names.iter().flat_map(one).collect()
}
