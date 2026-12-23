use crate::head::{build, shown};
use crate::state::{Flight, Pages, SIZE, SPAN, Slot};
use ai_ax_server_db_share::{IMAGE, Json};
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
        fn _frames(&self) -> Vec<u8> {
                let mut all: Vec<usize> = self.saved.keys().chain(self.dirty.keys()).copied().collect();
                all.sort_unstable();
                all.dedup();
                let frame = |at: usize| [&(at as u32).to_be_bytes(), self.find(at).unwrap_or(&[])].concat();
                all.into_iter().map(frame).collect::<Vec<_>>().concat()
        }
        pub fn pack(&mut self, kind: u32, gen_at: u32, base: &str, target: Option<(usize, Json)>) -> Json {
                let is_image = kind == IMAGE;
                let count = if is_image { self.count.div_ceil(SPAN) } else { 0 };
                let chunks: Vec<Vec<u8>> = (0..count).map(|it| self._whole(it)).collect();
                let frames = if is_image { Vec::new() } else { Vec::from([self._frames()]) };
                let parts = if is_image { &chunks } else { &frames };
                let (head, object) = build(kind, gen_at + 1, self.count as u32, base, parts);
                let out = Json::map(shown(&head));
                self.object = object;
                if let Some((slot, tag)) = target {
                        let dirty = core::mem::take(&mut self.dirty);
                        self.flight = Some(Flight { head, slot, tag, dirty, chunks, low: self.count });
                }
                out
        }
        pub fn object(&mut self) -> Vec<u8> {
                core::mem::take(&mut self.object)
        }
        pub fn adopt(&mut self, slot: usize, tag: Json) {
                let Some(mut it) = self.flight.take() else { return };
                self.slots[slot] = Slot { tag, body: Vec::new() };
                self.commit = it.head.pages as usize;
                self.saved.append(&mut it.dirty);
                if it.head.kind == IMAGE {
                        self.chunks = it.chunks.into_iter().map(Some).collect();
                        self.saved.clear();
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
