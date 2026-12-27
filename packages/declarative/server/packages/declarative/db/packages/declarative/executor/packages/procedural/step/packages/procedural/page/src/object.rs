use crate::head::{build, shown};
use crate::lz::pack;
use crate::state::{Flight, Pages, SIZE, SPAN, Slot};
use ai_ax_server_db_share::{IMAGE, Json};
use alloc::collections::BTreeSet;
use alloc::vec::Vec;

fn _num(value: usize) -> Json {
        Json::Num(value as f64)
}

fn _some(value: Option<usize>) -> Json {
        value.map_or(Json::Null, _num)
}

impl Pages {
        fn _whole(&self, index: usize) -> Vec<u8> {
                let pages = index * SPAN + 1..=self.count.min((index + 1) * SPAN);
                let mut out = Vec::with_capacity(SPAN * SIZE);
                for at in pages {
                        let found = self.find(at).unwrap_or(&[]);
                        out.extend_from_slice(found);
                        out.resize(out.len() + SIZE - found.len(), 0);
                }
                out
        }
        fn _frames(&self, all: BTreeSet<usize>) -> Vec<u8> {
                let frame = |at: usize| [&(at as u32).to_be_bytes(), self.find(at).unwrap_or(&[])].concat();
                all.into_iter().map(frame).collect::<Vec<_>>().concat()
        }
        pub fn pack(
                &mut self,
                [kind, gen_at]: [u32; 2],
                base: &str,
                target: Option<(usize, Json)>,
                tail: &[u8],
        ) -> Json {
                let is_image = kind == IMAGE;
                let wholes = (0..if is_image { self.count.div_ceil(SPAN) } else { 0 }).map(|it| self._whole(it));
                let frames = (!is_image)
                        .then(|| self._frames(self.saved.keys().chain(self.dirty.keys()).copied().collect()));
                let packed = wholes.chain(frames).map(|it| pack(&it)).collect();
                let (head, object) = build([kind, gen_at + 1, self.count as u32], base, packed, tail);
                let out = Json::map(shown(&head));
                self.object = object;
                if let Some((slot, tag)) = target {
                        let dirty = core::mem::take(&mut self.dirty);
                        self.flight = Some(Flight { head, slot, tag, dirty, low: self.count });
                }
                out
        }
        pub fn sizes(&self) -> Json {
                Json::List(self.object.iter().map(|it| _num(it.len())).collect())
        }
        pub fn piece(&mut self, at: usize) -> Vec<u8> {
                self.object.get_mut(at).map(core::mem::take).unwrap_or_default()
        }
        pub fn adopt(&mut self, slot: usize, tag: Json) {
                let Some(mut it) = self.flight.take() else { return };
                self.slots[slot] = Slot { tag, body: Vec::new() };
                self.commit = it.head.pages as usize;
                self.saved.append(&mut it.dirty);
                if it.head.kind == IMAGE {
                        self.base.split_off(&(self.kept + 1));
                        self.base.append(&mut self.saved);
                        self.ready = (0..self.commit.div_ceil(SPAN)).map(|_| true).collect();
                        self.kept = it.low;
                        self.image = Some((slot, it.head.clone()));
                }
                self.head = Some((slot, it.head));
        }
        pub fn lose(&mut self) {
                let Some(mut it) = self.flight.take() else { return };
                it.dirty.append(&mut self.dirty);
                self.dirty = it.dirty;
        }
        pub fn stat(&self) -> Json {
                let slot = self.head.as_ref().map(|it| it.0);
                let flown = self.flight.iter().flat_map(|it| it.dirty.keys());
                let fresh = self.dirty.keys().chain(flown).filter(|at| !self.saved.contains_key(at)).count();
                let doubt = |it: &Flight| {
                        let [gen_at, _, _, sum, _] = shown(&it.head);
                        Json::map([("slot", _num(it.slot)), ("tag", it.tag.clone()), gen_at, sum])
                };
                Json::map([
                        ("dirty", _num(if self.is_idle() { 0 } else { fresh.max(1) })),
                        ("next", _num(self.saved.len() + fresh)),
                        ("pages", _num(self.count)),
                        ("base", _num(self.image.as_ref().map_or(0, |it| it.1.pages as usize))),
                        ("kind", self.head.as_ref().map_or(Json::Null, |it| Json::Num(f64::from(it.1.kind)))),
                        ("gen", _num(self.head.as_ref().map_or(0, |it| it.1.gen_at as usize))),
                        ("head", _num(slot.unwrap_or(0))),
                        ("tag", slot.map_or(Json::Null, |it| self.tag(it))),
                        ("other", _num(1 - slot.unwrap_or(1))),
                        ("spare", self.tag(1 - slot.unwrap_or(1))),
                        ("image", _some(self.image.as_ref().map(|it| it.0))),
                        ("root", self.root().into()),
                        ("lack", _num(self.lack().len())),
                        ("doubt", self.flight.as_ref().map_or(Json::Null, doubt)),
                ])
        }
}
