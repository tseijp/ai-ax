use crate::note::{Note, Stack};
use crate::spot::Spots;
use ai_ax_server_db_share::{Json, Op, Text};
use alloc::collections::BTreeMap;
use alloc::vec::Vec;

const _DEEP: usize = 1000;

const _OFTEN: u32 = 1024;

#[derive(Default)]
pub struct Undos {
        _stacks: BTreeMap<Text, Stack>,
        _spots: Spots,
        _held: Option<(Text, bool, Vec<Note>)>,
        _nth: u32,
}

impl Undos {
        fn _log(&mut self, args: &Json) {
                let [Json::Text(origin), key, from, to] = args.list() else { return };
                if from == to {
                        return;
                }
                let mut note = Note { nth: self._nth, key: key.clone(), from: from.clone(), to: to.clone() };
                if let Some((page, num)) = note.spot() {
                        let id = self._spots.mark(page, num.into());
                        note.key.at(2).into_iter().for_each(|it| *it = id.into());
                }
                let stack = self._stacks.entry(origin.clone()).or_default();
                stack.redos.clear();
                stack.undos.push(note);
                let first = stack.undos[0].nth;
                if stack.undos.len() > _DEEP && first != self._nth {
                        stack.undos.retain(|it| it.nth != first);
                }
        }
        fn _all(&mut self) -> impl Iterator<Item = &mut Vec<Note>> {
                self._stacks.values_mut().flat_map(|it| [&mut it.undos, &mut it.redos])
        }
        fn _slide(&mut self, args: &Json) {
                let [Json::Text(kind), on, rest @ ..] = args.list() else { return };
                let Json::Text(page) = on else { return };
                match (&**kind, rest) {
                        ("row", [Json::Num(at)]) => self._spots.push(page, *at),
                        ("turn", [Json::Num(id)]) => self._spots.flip(page, *id as u32),
                        ("page", [Json::Text(new)]) => {
                                self._spots.rename(page, new);
                                self._all().flatten().filter(|it| it.is_on(on)).for_each(|it| it.paged(&rest[0]));
                        }
                        ("gone", []) => {
                                self._spots.drop(page);
                                self._all().for_each(|it| it.retain(|it| !it.is_on(on)));
                        }
                        ("gone", [col]) => {
                                let is_left = |it: &Note| !it.is_on(on) || it.key.get("3") != Some(col);
                                self._all().for_each(|it| it.retain(is_left));
                                let all = self._all().flatten().filter(|it| it.is_on(on));
                                all.for_each(|it| it.named(col, &Json::Null));
                        }
                        ("col", [old, new]) => {
                                self._all().flatten().filter(|it| it.is_on(on)).for_each(|it| it.named(old, new));
                        }
                        _ => {}
                }
        }
        fn _keep(&mut self, is_done: bool) {
                let Some((origin, is_redo, notes)) = self._held.take().filter(|_| is_done) else { return };
                self._stacks.entry(origin).or_default().side(!is_redo).extend(notes);
        }
        pub fn commit(&mut self, notes: Vec<(Op, Json)>) {
                self._nth += 1;
                for (op, args) in notes {
                        match op {
                                Op::Log => self._log(&args),
                                Op::Keep => self._keep(args.is_true()),
                                _ => self._slide(&args),
                        }
                }
                if self._nth.is_multiple_of(_OFTEN) {
                        let held: Vec<u32> = self._held.iter().flat_map(|it| &it.2).filter_map(Note::row).collect();
                        let used = self._all().flatten().filter_map(|it| it.row()).chain(held).collect();
                        self._spots.keep(&used);
                }
        }
        pub fn back(&mut self) {
                let Some((origin, is_redo, notes)) = self._held.take() else { return };
                self._stacks.entry(origin).or_default().side(is_redo).extend(notes.into_iter().rev());
        }
        pub fn turn(&mut self, args: &Json) -> Json {
                let [Json::Text(origin), Json::Bool(is_redo)] = args.list() else { return Json::Null };
                let Some(left) = self._stacks.get_mut(origin).map(|it| it.side(*is_redo)) else { return Json::Null };
                let Some(nth) = left.last().map(|it| it.nth) else { return Json::Null };
                let at = left.iter().rposition(|it| it.nth != nth).map_or(0, |it| it + 1);
                let mut notes = left.split_off(at);
                notes.reverse();
                let mut spots = self._spots.clone();
                let shown: Vec<Json> = notes.iter().map(|it| it.shown(*is_redo, &mut spots)).collect();
                self._held = Some((origin.clone(), *is_redo, notes));
                Json::map([
                        ("type", "echo".into()),
                        ("id", args.list()[0].clone()),
                        ("is_redo", (*is_redo).into()),
                        ("nth", nth.into()),
                        ("notes", shown.into()),
                ])
        }
}
