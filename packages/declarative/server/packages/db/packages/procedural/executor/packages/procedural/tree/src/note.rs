use crate::spot::Spots;
use ai_ax_server_db_share::{Json, Text};
use alloc::vec::Vec;

pub(crate) struct Note {
        pub(crate) nth: u32,
        pub(crate) key: Json,
        pub(crate) from: Json,
        pub(crate) to: Json,
}

#[derive(Default)]
pub(crate) struct Stack {
        pub(crate) undos: Vec<Note>,
        pub(crate) redos: Vec<Note>,
}

fn _swap(value: &mut Json, old: &Json, new: &Json) {
        if value == old {
                value.clone_from(new);
        }
}

fn _named(value: &mut Json, old: &Json, new: &Json) {
        let Json::List(parts) = value else { return };
        let Some(([Json::List(names), _], [Json::List(marks), Json::List(styles)])) = parts.split_at_mut_checked(2)
        else {
                return;
        };
        names.iter_mut().for_each(|it| _swap(it, old, new));
        for it in marks.iter_mut().chain(styles) {
                let Json::List(row) = it else { continue };
                row.first_mut().into_iter().for_each(|it| _swap(it, old, new));
        }
}

impl Note {
        pub(crate) fn is_on(&self, page: &Json) -> bool {
                self.key.get("1") == Some(page)
        }
        pub(crate) fn spot(&self) -> Option<(&Text, u32)> {
                let [_, Json::Text(page), Json::Num(id), ..] = self.key.list() else { return None };
                (*id > 0.0).then_some((page, *id as u32))
        }
        pub(crate) fn row(&self) -> Option<u32> {
                self.spot().map(|it| it.1)
        }
        pub(crate) fn paged(&mut self, new: &Json) {
                self.key.at(1).into_iter().for_each(|it| it.clone_from(new));
        }
        pub(crate) fn named(&mut self, old: &Json, new: &Json) {
                self.key.at(3).into_iter().for_each(|it| _swap(it, old, new));
                [&mut self.from, &mut self.to].into_iter().for_each(|it| _named(it, old, new));
        }
        pub(crate) fn shown(&self, is_redo: bool, spots: &mut Spots) -> Json {
                let mut key = self.key.list().to_vec();
                if let Some((page, id)) = self.spot() {
                        let (num, is_gone) = spots.find(page, id);
                        let is_gap = key[0].text() == Some("gap");
                        key[2] = if is_gone && !is_gap { Json::Null } else { num };
                        if is_gap {
                                spots.flip(page, id);
                                key.push(id.into());
                        }
                }
                let (from, to) = if is_redo { (&self.from, &self.to) } else { (&self.to, &self.from) };
                Json::map([("key", key.into()), ("from", from.clone()), ("to", to.clone())])
        }
}

impl Stack {
        pub(crate) fn side(&mut self, is_redo: bool) -> &mut Vec<Note> {
                if is_redo { &mut self.redos } else { &mut self.undos }
        }
}
