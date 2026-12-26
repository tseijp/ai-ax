use crate::check::gap;
use crate::world::{Node, World, plain};
use ai_ax_chore_lite_test_scene::{boot, dated, made};
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::vec::Vec;

const _WHOLE: usize = 4;

const _SPAN: usize = 2 << 20;

const _HALF: usize = 500;

const _IDLE: usize = 1100;

impl<N: Node> World<N> {
        fn _heap(&mut self) {
                let row = |at: usize| {
                        let cells = Json::map([("name", format!("h{at}").into())]);
                        made("row.add", [("id", "ann".into()), ("page", "Sheet".into()), ("cells", cells)].into())
                };
                for size in [_HALF, _HALF + self.rand.below(2)] {
                        let found = self.run(&(0..size).map(row).collect::<Vec<Json>>());
                        self.report.is("kept", found.is_ok(), || format!("{size} rows {:?}", found.err()));
                }
                let idle = if self.rand.is_one_in(2) { _IDLE } else { 0 };
                (0..idle).for_each(|_| _ = self.run(&[plain("undo").with("id", "nobody")]));
        }
        pub(crate) fn boot(&mut self) {
                let found = self.run(&[plain("open")]);
                self.report.is("open", found.is_ok(), || format!("{found:?}"));
                let ops = [boot(&mut self.rand, &self.region, 1), dated(&mut self.rand)];
                let found = self.run(&ops);
                self.report.is("kept", found.is_ok(), || format!("{:?}", found.err()));
                if self.region.uses == "long" && self.region.bulk == 0 {
                        self._heap();
                }
                (self.now, self.is_edited) = (self.shot(), true);
        }
        pub(crate) fn reopen(&mut self) {
                self.node = N::default();
                self.store.is_short = self.rand.is_one_in(2);
                self.store.is_worn = false;
                self.seen.clear();
                self.windows.clear();
                let gets = self.store.gets;
                let found = self.run(&[plain("open")]);
                let gets = self.store.gets - gets;
                self.report.is("open", found.is_ok(), || format!("{found:?}"));
                let is_part = self.store.is_short || self.store.is_worn;
                let sizes = self.store.slots[0].iter().flatten().map(|it| it.1.len().div_ceil(_SPAN));
                let most = _WHOLE.max(sizes.max().unwrap_or(0) + 2);
                self.report.is("count", gets <= most || is_part, || format!("open get {gets} of {most}"));
        }
        pub(crate) fn sleep(&mut self) {
                let is_small = self.region.bulk < 2 && self.region.text < 3;
                let is_due = self.region.event != "fault" && is_small && self.rand.is_one_in(4);
                let puts = self.store.puts;
                if is_due && self.save() && self.store.puts > puts {
                        self.reopen();
                }
        }
        pub(crate) fn crash(&mut self) {
                if self.region.is_noted {
                        (self.acked, self.maybe) = (core::mem::take(&mut self.now), None);
                }
                self.reopen();
                self.now = self.shot();
                let maybe = self.maybe.take().filter(|it| *it == self.now);
                self.acked = maybe.unwrap_or_else(|| core::mem::take(&mut self.acked));
                let is_same = self.acked == self.now;
                self.report.is("durable", is_same, || gap(&self.acked.facts, &self.now.facts));
                self.is_edited = self.store.notes.as_ref().is_some_and(|it| !it.is_empty());
                (0..2 * self.rand.below(2)).for_each(|_| self.window());
        }
        pub(crate) fn event(&mut self) {
                match self.region.event {
                        "crash" => self.crash(),
                        "restart" => {
                                self.save();
                                self.crash();
                        }
                        "rival" => self.rival(),
                        "fault" => {
                                let is_down = self.save() && self.rand.is_one_in(2);
                                if is_down {
                                        self.crash();
                                }
                        }
                        _ => {}
                }
        }
        pub(crate) fn finish(&mut self) {
                self.region.event = "none";
                self.save();
                self.crash();
                let found = self.run(&[plain("verify")]);
                let is_whole = found == Ok([[Json::from("ok")].into()].into());
                self.report.is("intact", is_whole, || format!("{found:?}"));
        }
}
