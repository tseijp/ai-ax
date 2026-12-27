use crate::note::Note;
use crate::spot::Spots;
use crate::stack::sized;
use crate::undo::Undos;
use ai_ax_server_db_share::{Json, Text, join, read, write};
use alloc::collections::BTreeSet;
use alloc::vec::Vec;
use core::cmp::Reverse;

const _MOST: usize = 7 << 18;

fn _line((origin, side, it): &(&Text, usize, &Note)) -> Vec<u8> {
        let head = [Json::Text((*origin).clone()), (*side as f64).into(), it.nth.into()].into();
        join(&[&head, &it.key, &it.from, &it.to])
}

fn _num(value: &Json) -> u32 {
        value.num().unwrap_or(0.0) as u32
}

impl Undos {
        pub fn dump(&self) -> Vec<u8> {
                let mut all = Vec::new();
                for (origin, stack) in &self.stacks {
                        for (side, notes) in stack.sides.iter().enumerate() {
                                all.extend(notes.iter().rev().map(|it| (origin, side, it)));
                        }
                }
                all.sort_by_key(|it| Reverse(it.2.nth));
                let (mut body, mut used) = (Vec::new(), BTreeSet::new());
                for step in all.chunk_by(|it, next| it.2.nth == next.2.nth) {
                        let lines = step.iter().map(_line).collect::<Vec<_>>().concat();
                        if body.len() + lines.len() > _MOST {
                                break;
                        }
                        used.extend(step.iter().flat_map(|it| it.2.ids()));
                        body.extend(lines);
                }
                let mut out = Vec::new();
                if !body.is_empty() {
                        write(
                                &mut out,
                                &[
                                        self.nth.into(),
                                        self.lost.into(),
                                        self.spots.dump(&used),
                                        self.names.all.clone().into(),
                                ]
                                .into(),
                        );
                        out.extend(body);
                }
                out
        }
        pub fn load(&mut self, mut bytes: &[u8]) {
                *self = Undos::default();
                let Some(head) = read(&mut bytes) else { return };
                (self.nth, self.lost) = (_num(head.part("0")), _num(head.part("1")));
                self.spots = Spots::load(head.part("2"));
                self.names.all = head.part("3").list().to_vec();
                while let Some(line) = read(&mut bytes) {
                        let Ok([head, key, from, to]) = <[Json; 4]>::try_from(line.items()) else { return };
                        let [Json::Text(origin), side, nth] = head.list() else { return };
                        let sides = &mut self.stacks.entry(origin.clone()).or_default().sides;
                        sides[usize::from(side.is_true())].push(sized(_num(nth), [key, from, to]));
                }
                self.stacks.values_mut().flat_map(|it| &mut it.sides).for_each(|it| it.reverse());
        }
}
