use crate::mark::Side;
use crate::wear::{Unit, dressed};
use ai_ax_share_engine_port_code_text_span::{Hunk, hunks};
use alloc::vec::Vec;
use core::ops::Range;

fn _kept(all: &[Hunk], size: usize, full: usize) -> Vec<Option<usize>> {
        let (mut out, mut last) = (Vec::with_capacity(size + 1), [0, 0]);
        for [from, to, _, stop] in all.iter().copied().chain([[size + 1, size + 1, full + 1, full + 1]]) {
                out.extend((last[0]..from).map(|it| Some(it - last[0] + last[1])));
                out.extend((from..to).map(|_| None));
                last = [to, stop];
        }
        out
}

fn _put(all: &[Hunk], spot: usize) -> Range<usize> {
        all.binary_search_by_key(&spot, |it| it[0]).map_or(0..0, |at| all[at][2]..all[at][3])
}

fn _threaded(base: &[u16], sides: [&[u16]; 2]) -> Vec<Unit> {
        let all = sides.map(|it| hunks(base, it, 1));
        let kept = [0, 1].map(|it| _kept(&all[it], base.len(), sides[it].len()));
        let mut out = Vec::with_capacity(sides[0].len() + sides[1].len() + 1);
        for (spot, unit) in base.iter().chain([&0]).enumerate() {
                let [own, other] = [&all[0], &all[1]].map(|it| _put(it, spot));
                let is_same = sides[0][own.clone()] == sides[1][other.clone()];
                out.extend(own
                        .enumerate()
                        .map(|(nth, it)| (sides[0][it], [None, Some(it), is_same.then_some(other.start + nth)])));
                out.extend(other.filter(|_| !is_same).map(|it| (sides[1][it], [None, None, Some(it)])));
                if let [Some(own), Some(other)] = [kept[0][spot], kept[1][spot]] {
                        out.push((*unit, [Some(spot), Some(own), Some(other)]));
                }
        }
        out
}

pub fn blended<T: PartialEq + Clone>(
        all: [&Side<T>; 3],
        ends: [usize; 2],
        is_line: impl Fn(&T) -> bool,
) -> (Side<T>, [usize; 2]) {
        let units = _threaded(&all[0].text, [&all[1].text, &all[2].text]);
        let put = |at: usize| units.iter().rposition(|it| it.1[1].is_some_and(|it| it < at)).map_or(0, |it| it + 1);
        let text = units[..units.len() - 1].iter().map(|it| it.0).collect();
        (Side { text, marks: dressed(&units, all, is_line) }, ends.map(put))
}
