use crate::check::gap;
use crate::world::{Node, Reply, World, drive, plain, snap};
use ai_ax_chore_lite_test_scene::{Shot, dates, edit, is_aimed, lasting, merged, moved, undated, user};
use ai_ax_chore_lite_test_store::store;
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) const BARE: [&str; 3] = ["meta", "exec", "shut"];

const _SMALL: [&str; 3] = ["cell", "style", "row.add"];

const _RAW: [&str; 5] = ["no such", "syntax error", "constraint", "has no column", "SQL logic"];

const _USERS: [&str; 2] = ["ann", "bob"];

impl<N: Node> World<N> {
        pub(crate) fn turned(&mut self, user: &str, kind: &str) -> Reply {
                let found = self.run(&[Json::map([("type", Json::word(kind)), ("id", Json::word(user))])]);
                (self.now, self.is_edited) = (self.shot(), true);
                found
        }
        pub(crate) fn made(&mut self, user: &str, count: usize) -> (Vec<&'static str>, Shot, bool) {
                let one = |_| edit(&mut self.rand, &self.region, &self.now.pages, user);
                let (kinds, ops): (Vec<&'static str>, Vec<Json>) = (0..count).map(one).unzip();
                let apart = self._apart(&kinds, &ops);
                let found = self.run(&ops);
                let before = core::mem::take(&mut self.now);
                self.now = self.shot();
                self.is_edited |= found.is_ok() || self.region.bulk > 0;
                self.report.tally(&kinds, found.is_ok());
                let is_typed = kinds.iter().any(|it| BARE.contains(it));
                let is_false = |it: &String| it.contains("no rows chosen") && ops.iter().all(is_aimed);
                let is_told = |it: &String| !is_false(it) && (is_typed || !_RAW.iter().any(|raw| it.contains(raw)));
                self.report.is("said", found.as_ref().err().is_none_or(is_told), || format!("{ops:?} {found:?}"));
                if let (Ok(reply), [kind], [op]) = (&found, &kinds[..], &ops[..]) {
                        self.report.told(kind, [op, reply], [&before.facts, &self.now.facts]);
                }
                let is_still = found.is_ok() || before == self.now;
                self.report.is("half", is_still, || format!("{ops:?}\n    {}", gap(&before.facts, &self.now.facts)));
                if let Some((is_made, want)) = apart {
                        let [want, seen] = lasting([&want.facts, &self.now.facts]);
                        let is_late = |it: &String| {
                                it.contains("changed since") && ops.iter().any(|it| it.part("was").is_true())
                        };
                        let is_fit = is_made == found.is_ok() && (!is_made || want == seen);
                        let is_same = found.as_ref().is_err_and(is_late) || is_fit;
                        let note = || format!("{ops:?} {found:?} apart {is_made}\n    {}", gap(&want, &seen));
                        self.report.is("batch", is_same, note);
                }
                (kinds, before, found.is_ok())
        }
        fn _apart(&mut self, kinds: &[&str], ops: &[Json]) -> Option<(bool, Shot)> {
                let is_plain = ops.len() > 1 && self.region.bulk < 2 && !kinds.iter().any(|it| BARE.contains(it));
                if !is_plain || !self.rand.is_one_in(2) || !self.save() {
                        return None;
                }
                let (mut other, mut store) = (N::default(), store());
                store.slots = self.store.slots.clone();
                let mut run = |op: &Json| drive(&mut other, &mut store, core::slice::from_ref(op)).is_ok();
                let is_made = run(&plain("open")) && ops.iter().all(run);
                snap(&mut other, &mut store).ok().map(|it| (is_made, it))
        }
        pub(crate) fn edit(&mut self) {
                if self.region.uses == "crowd" && self.region.bulk == 0 && self.rand.is_one_in(2) {
                        return self._two();
                }
                if self.both() {
                        return;
                }
                let user = user(&mut self.rand, &self.region);
                let count = if self.rand.is_one_in(4) { 2 + self.rand.below(3) } else { 1 };
                let (kinds, before, is_made) = self.made(user, count);
                let [was, now] = lasting([&before.facts, &self.now.facts]);
                let is_same = was == now || kinds.iter().any(|it| BARE.contains(it));
                if is_made && !is_same && self.rand.is_one_in(3) {
                        self._back(user, &before, &kinds);
                }
        }
        fn _back(&mut self, user: &str, before: &Shot, kinds: &[&str]) {
                let after = self.now.clone();
                for (kind, want) in [("undo", before), ("redo", &after)] {
                        self.sleep();
                        let found = self.turned(user, kind);
                        let is_same = found.is_ok() && want.facts == self.now.facts;
                        let gap = || gap(&want.facts, &self.now.facts);
                        let note = || format!("{kind} of {kinds:?} {found:?}\n    {}", gap());
                        if !self.report.is("undo", is_same, note) {
                                return;
                        }
                }
        }
        fn _two(&mut self) {
                let mut sides = Vec::new();
                for user in _USERS {
                        let (kinds, before, is_made) = self.made(user, 1);
                        if !is_made || !_SMALL.contains(&kinds[0]) {
                                return;
                        }
                        sides.push(before.facts);
                }
                sides.push(self.now.facts.clone());
                sides.iter_mut().for_each(|it| it.retain(|key, _| key[0] != "count"));
                let [mine, other] = [0, 1].map(|at| {
                        let [from, to] = lasting([&sides[at], &sides[at + 1]]);
                        moved(&from, &to)
                });
                let [near, far] = [0, 1].map(|at| moved(&sides[at], &sides[at + 1]));
                let is_new = |it: &[String]| it[0] == "cell" && !sides[0].contains_key(it);
                let is_inked =
                        |to: &[String], it: &[String]| [&*to[0], &*it[0]] == ["cell", "mark"] && to[1..4] == it[1..4];
                let is_near = |to: &[String], it: &[String]| is_new(to) && to[1..3] == it[1..3];
                let is_on = |it: &[String]| near.keys().any(|to| to == it || is_near(to, it) || is_inked(to, it));
                if mine.is_empty() || far.keys().any(|it| is_on(it)) {
                        return;
                }
                let found = self.turned(_USERS[0], "undo");
                let mut now = self.now.facts.clone();
                now.retain(|key, _| key[0] != "count");
                let dated: Vec<_> = sides.iter().chain([&now]).flat_map(dates).collect();
                let [want, seen] = [&merged(&sides[0], other), &now].map(|it| undated(it, &dated));
                let note = || format!("{found:?}\n    {}", gap(&want, &seen));
                self.report.is("two", found.is_ok() && want == seen, note);
        }
}
