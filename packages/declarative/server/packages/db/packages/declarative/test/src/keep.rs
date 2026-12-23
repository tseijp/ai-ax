use crate::store::Fault;
use crate::world::{Node, World, plain};
use alloc::format;

impl<N: Node> World<N> {
        pub(crate) fn publish(&mut self) {
                let found = self.run(&[plain("publish")]);
                self.report.is("public", found.is_ok(), || format!("{found:?}"));
                let image = [[self.store.slots[1][0].clone(), None], [None, None]];
                let slots = core::mem::replace(&mut self.store.slots, image);
                let node = core::mem::replace(&mut self.node, N::default());
                let seen = core::mem::take(&mut self.seen);
                let found = self.run(&[plain("open")]);
                self.report.is("public", found.is_ok(), || format!("{found:?}"));
                self.dump("public");
                (self.node, self.store.slots, self.seen) = (node, slots, seen);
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
                        self.maybe = Some(self.book.clone());
                        return false;
                }
                self.acked = self.book.clone();
                self.maybe = None;
                self.is_edited = false;
                true
        }
}
