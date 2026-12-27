use ai_ax_share_engine_port_code_text_span::{LETTER, hunks};
use alloc::vec::Vec;

pub type Mark<T> = ([usize; 2], Vec<T>);

pub struct Side<T> {
        pub text: Vec<u16>,
        pub marks: Vec<Mark<T>>,
}

pub(crate) const BREAK: u16 = 0x0A;

pub fn is_block(name: &str) -> bool {
        ["heading", "align", "list", "indent", "spacing"].contains(&name)
}

pub fn carried<T: Clone>(marks: &[Mark<T>], old: &[u16], new: &[u16]) -> Vec<Mark<T>> {
        let (all, full) = (hunks(old, new, 3 * LETTER), old.len());
        let line = |at: usize| new[..at].iter().rposition(|it| *it == BREAK).map_or(0, |it| it + 1);
        let is_head = |at: usize| at == 0 || old[at - 1] == BREAK;
        let to = |at: usize, is_start: bool| match all.iter().rev().find(|it| it[0] < at || (is_start && it[0] == at)) {
                Some([from, was, start, _]) if is_start && at == *from && from < was => *start,
                Some([from, _, start, now]) if is_start && at == *from && is_head(at) => line(*now).max(*start),
                Some([_, was, _, now]) if at >= *was => at - was + now,
                Some([_, _, _, now]) if is_start => *now,
                Some([_, _, start, _]) => *start,
                None => at,
        };
        let one = |([from, stop], rest): &Mark<T>| {
                let is_whole = *from == 0 && *stop >= full;
                let ends = if is_whole { [0, stop - full + new.len()] } else { [to(*from, true), to(*stop, false)] };
                (ends[0] < ends[1]).then(|| (ends, rest.clone()))
        };
        marks.iter().filter_map(one).collect()
}
