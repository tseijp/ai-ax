use crate::check::gap;
use crate::world::{Node, World, drive, plain, snap};
use ai_ax_chore_lite_test_scene::boot;
use ai_ax_chore_lite_test_store::Fault;
use ai_ax_share_engine_port::Json;
use alloc::format;

const _ROOM: usize = 8_000_000;

impl<N: Node> World<N> {
        pub(crate) fn publish(&mut self) {
                let found = self.run(&[plain("publish")]);
                self.report.is("public", found.is_ok(), || format!("{found:?}"));
                let image = [[self.store.slots[1][0].clone(), None], [None, None]];
                let slots = core::mem::replace(&mut self.store.slots, image);
                let mut other = N::default();
                let found = drive(&mut other, &mut self.store, &[plain("open")]);
                self.report.is("public", found.is_ok(), || format!("{found:?}"));
                let seen = snap(&mut other, &mut self.store).unwrap_or_default();
                self.report.is("public", seen == self.now, || gap(&self.now.facts, &seen.facts));
                self.store.slots = slots;
        }
        pub(crate) fn save(&mut self) -> bool {
                let (gets, puts) = (self.store.gets, self.store.puts);
                let is_due = self.is_edited || self.maybe.is_some() || self.store.slots[0][0].is_none();
                let is_faulty = self.region.event == "fault" && self.rand.is_one_in(2);
                let fault = [Fault::Before, Fault::After, Fault::Read, Fault::Rot, Fault::Cut][self.rand.below(5)];
                self.store.fault = if is_faulty { fault } else { Fault::None };
                self.store.wait = 0;
                let found = self.run(&[plain("save")]);
                let is_met = core::mem::replace(&mut self.store.fault, Fault::None) == Fault::None && is_faulty;
                let is_known = !is_met || fault == Fault::Before || fault == Fault::After;
                self.report.is("save", !is_known || found.is_ok() != is_met, || format!("{found:?} met {is_met}"));
                let (gets, puts) = (self.store.gets - gets, self.store.puts - puts);
                self.report.is("count", puts <= usize::from(is_due) && gets <= 2, || {
                        format!("save get {gets} put {puts} due {is_due}")
                });
                if found.is_err() {
                        self.maybe = Some(self.now.clone());
                        return false;
                }
                self.acked = self.now.clone();
                self.maybe = None;
                self.is_edited = false;
                true
        }
        fn _late(&mut self) {
                let was = self.now.clone();
                let found = snap(&mut self.node, &mut self.store);
                let is_past = |it: &str| ["stale", "range"].iter().any(|word| it.contains(word));
                let is_told = found.as_ref().map_or_else(|it| is_past(it), |it| *it == was);
                self.report.is("writer", is_told, || format!("late {:?}", found.err()));
        }
        pub(crate) fn rival(&mut self) {
                if !self.save() {
                        return;
                }
                if self.rand.is_one_in(2) {
                        self.reopen();
                }
                let mut other = N::default();
                let meta = |patch: Json| Json::map([("type", "meta".into()), ("patch", patch)]);
                let op = meta(Json::map([("rival", format!("{}", self.report.steps).into())]));
                let size = self.store.slots.iter().flatten().flatten().map(|it| it.1.len()).max().unwrap_or(0);
                let is_whole = self.region.bulk == 2 && self.rand.is_one_in(2) && size < _ROOM;
                _ = drive(&mut other, &mut self.store, &[plain("open")]);
                if is_whole {
                        _ = drive(&mut other, &mut self.store, &[boot(&mut self.rand, &self.region, 2)]);
                }
                for ops in [plain("save"), op, plain("save")] {
                        let found = drive(&mut other, &mut self.store, &[ops]);
                        self.report.is("writer", found.is_ok(), || format!("rival {found:?}"));
                }
                let next = snap(&mut other, &mut self.store).unwrap_or_default();
                self._late();
                _ = self.run(&[meta(Json::map([("mine", "1".into())]))]);
                let found = self.run(&[plain("save")]);
                let is_told = found.as_ref().is_err_and(|it| it.contains("conflict"));
                self.report.is("writer", is_told, || format!("loser {found:?}"));
                (self.now, self.acked, self.maybe) = (next.clone(), next, None);
                self.crash();
        }
}
