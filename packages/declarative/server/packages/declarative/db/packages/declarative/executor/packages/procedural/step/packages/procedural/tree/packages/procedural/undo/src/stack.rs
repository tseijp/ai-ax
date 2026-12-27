use crate::note::Note;
use crate::spot::Spots;
use ai_ax_server_db_share::{Json, Text};
use alloc::collections::BTreeMap;
use alloc::vec::Vec;

const _DEEP: usize = 1000;

const _WIDE: usize = 1 << 24;

const _HEAD: usize = 16;

#[derive(Default)]
pub(crate) struct Stack {
        pub(crate) sides: [Vec<Note>; 2],
        _turn: Json,
}

fn _last(side: &[Note]) -> usize {
        let nth = side.last().map(|it| it.nth);
        side.iter().rposition(|it| Some(it.nth) != nth).map_or(0, |it| it + 1)
}

fn _weight(value: &Json) -> usize {
        let inner = match value {
                Json::Text(it) => _HEAD + it.len(),
                Json::Bytes(it) => it.len(),
                Json::List(items) => items.iter().map(_weight).sum(),
                Json::Map(items) => items.iter().map(|it| it.0.len() + _weight(&it.1)).sum(),
                _ => 0,
        };
        size_of::<Json>() + inner
}

pub(crate) fn sized(nth: u32, [key, from, to]: [Json; 3]) -> Note {
        Note { nth, size: [&key, &from, &to].map(_weight).iter().sum(), key, from, to }
}

pub(crate) fn trim(stacks: &mut BTreeMap<Text, Stack>, nth: u32) {
        loop {
                let all = stacks.values().flat_map(|it| it.sides.iter().flatten());
                let (count, size) = all.fold((0, 0), |sum, it| (sum.0 + 1, sum.1 + it.size));
                let sides = stacks.values_mut().flat_map(|it| &mut it.sides);
                let Some(side) = sides.filter(|it| !it.is_empty()).min_by_key(|it| it[0].nth) else { return };
                let first = side[0].nth;
                if first == nth || (count <= _DEEP && size <= _WIDE) {
                        return;
                }
                side.retain(|it| it.nth != first);
        }
}

pub(crate) fn shown(mut notes: Vec<Note>, is_redo: bool, mut spots: Spots) -> Vec<Json> {
        let mut out = Vec::new();
        let mut left = &mut notes[..];
        while let Some((it, rest)) = left.split_first_mut() {
                out.push(it.shown(rest, is_redo, &mut spots));
                left = rest;
        }
        out
}

impl Stack {
        pub(crate) fn push(&mut self, note: Note, turn: &Json) {
                let undos = &mut self.sides[0];
                let from = if *turn != Json::Null && self._turn == *turn { _last(undos) } else { undos.len() };
                undos[from..].iter_mut().for_each(|it| it.nth = note.nth);
                undos.push(note);
                self._turn.clone_from(turn);
        }
        pub(crate) fn pop(&mut self, side: usize) -> Vec<Note> {
                self._turn = Json::Null;
                let at = _last(&self.sides[side]);
                self.sides[side].drain(at..).rev().collect()
        }
}
