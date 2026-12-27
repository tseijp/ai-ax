use crate::image::lost;
use crate::names::{Names, is_tree};
use crate::note::Note;
use crate::spot::Spots;
use crate::stack::{Stack, shown, sized, trim};
use ai_ax_server_db_share::{Json, Op, Text};
use alloc::collections::BTreeMap;
use alloc::vec::Vec;

const _ALL: &str = "";

#[derive(Default)]
pub struct Undos {
        pub(crate) stacks: BTreeMap<Text, Stack>,
        pub(crate) spots: Spots,
        pub(crate) names: Names,
        _held: Option<(Text, bool, Vec<Note>)>,
        pub(crate) nth: u32,
        pub(crate) lost: u32,
}

impl Undos {
        fn _log(&mut self, args: Json) {
                let Ok([Json::Text(origin), key, from, to, turn]) = <[Json; 5]>::try_from(args.items()) else { return };
                if from == to {
                        return;
                }
                let mut note = sized(self.nth, [self.names.marked(key), from, to]);
                note.placed(&mut self.spots);
                let is_hit = |it: &Text| origin == _ALL || it == _ALL || *it == origin;
                self.stacks.iter_mut().filter(|it| is_hit(it.0)).for_each(|it| it.1.sides[1].clear());
                self.stacks.entry(origin).or_default().push(note, &turn);
                trim(&mut self.stacks, self.nth);
        }
        fn _all(&mut self) -> impl Iterator<Item = &mut Note> {
                self.stacks.values_mut().flat_map(|it| it.sides.iter_mut().flatten())
        }
        fn _paged(&mut self, old: &Json, new: &Json) {
                self.spots.rename(old, new);
                self._all().for_each(|it| it.paged(old, new));
        }
        fn _slide(&mut self, args: &Json) {
                self.lost += 1;
                if matches!((args.str("0"), args.list().len()), ("page", 3) | ("col", 4)) {
                        let notes = self.stacks.values_mut().flat_map(|it| it.sides.iter_mut().flatten()).collect();
                        self.names.push(args, notes);
                }
                let lost = lost(self.lost, args.list().last().unwrap_or(&Json::Null));
                match (args.str("0"), args.list()) {
                        ("page", [_, old, new]) => self._paged(old, new),
                        ("lose", [_, on]) => self._paged(on, &lost),
                        ("col", [_, on, old, new]) => self._all().for_each(|it| it.named(on, [old, new])),
                        ("lose", [_, on, col]) => self._all().for_each(|it| it.named(on, [col, &lost])),
                        ("forget", _) => self.stacks.clear(),
                        _ => self.spots.slide(args),
                }
        }
        fn _mixed(&mut self, args: &Json) {
                let Some((_, is_redo, notes)) = &mut self._held else { return };
                let Some(it) = args.part("0").num().and_then(|it| notes.get_mut(it as usize)) else { return };
                let sides = if *is_redo { [&mut it.from, &mut it.to] } else { [&mut it.to, &mut it.from] };
                sides.into_iter().zip(["1", "2"]).for_each(|(side, key)| side.clone_from(args.part(key)));
        }
        fn _blended(&mut self, args: &Json) {
                let [Json::Text(origin), Json::Bool(is_redo), Json::List(given)] = args.list() else { return };
                let side = usize::from(!is_redo);
                let own = self.stacks.iter_mut().filter(|it| it.0 == origin || it.0 == _ALL);
                let own = own.map(|it| &mut it.1.sides[side]);
                let Some(notes) = own.max_by_key(|it| it.last().map(|it| it.nth)) else { return };
                let nth = notes.last().map(|it| it.nth);
                let trees = notes.iter_mut().filter(|it| Some(it.nth) == nth && is_tree(&it.key));
                for (note, given) in trees.zip(given) {
                        let Json::Map(pairs) = given else { continue };
                        let [key, mut from, mut to] =
                                [&mut note.key, &mut note.from, &mut note.to].map(core::mem::take);
                        for (path, pair) in pairs {
                                let [old, new] = if *is_redo { ["0", "1"] } else { ["1", "0"] };
                                from = from.with(path.clone(), pair.part(old).clone());
                                to = to.with(path.clone(), pair.part(new).clone());
                        }
                        *note = sized(note.nth, [key, from, to]);
                }
        }
        fn _keep(&mut self, is_done: bool) {
                let Some((origin, is_redo, notes)) = self._held.take().filter(|_| is_done) else { return };
                let notes = notes.into_iter().map(|it| sized(self.nth, [it.key, it.from, it.to]));
                self.stacks.entry(origin).or_default().sides[usize::from(!is_redo)].extend(notes);
                trim(&mut self.stacks, self.nth);
        }
        pub fn commit(&mut self, notes: Vec<(Op, Json)>) {
                self.nth += 1;
                for (op, args) in notes {
                        match op {
                                Op::Log => self._log(args),
                                Op::Keep if args.part("0").num().is_some() => self._mixed(&args),
                                Op::Keep if args.list().len() == 3 => self._blended(&args),
                                Op::Keep => self._keep(args.is_true()),
                                _ => self._slide(&args),
                        }
                }
                if self.spots.is_wide() {
                        let held: Vec<u32> = self._held.iter().flat_map(|it| &it.2).flat_map(Note::ids).collect();
                        let used = self._all().flat_map(|it| it.ids()).chain(held).collect();
                        self.spots.keep(&used);
                }
        }
        pub fn back(&mut self) {
                let Some((origin, is_redo, notes)) = self._held.take() else { return };
                self.stacks.entry(origin).or_default().sides[usize::from(is_redo)].extend(notes.into_iter().rev());
        }
        pub fn turn(&mut self, args: &Json) -> Json {
                let [Json::Text(origin), Json::Bool(is_redo)] = args.list() else { return Json::Null };
                let side = usize::from(*is_redo);
                let nth = |it: &Text| self.stacks.get(it).and_then(|it| it.sides[side].last()).map(|it| it.nth);
                let all = Text::from(_ALL);
                let from = if nth(origin) < nth(&all) { &all } else { origin };
                let Some(notes) = self.stacks.get_mut(from).map(|it| it.pop(side)) else { return Json::Null };
                if notes.is_empty() {
                        return Json::Null;
                }
                let shown = shown(notes.clone(), *is_redo, self.spots.clone());
                let shown: Vec<Json> = shown.into_iter().map(|it| self.names.told(it)).collect();
                self._held = Some((from.clone(), *is_redo, notes));
                Json::map([("type", "echo".into()), ("notes", shown.into())])
        }
}
