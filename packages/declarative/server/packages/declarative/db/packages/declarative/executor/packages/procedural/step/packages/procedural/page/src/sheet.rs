use crate::state::{Pages, SIZE, SPAN};
use ai_ax_server_db_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

const _COUNTERS: [core::ops::Range<usize>; 2] = [24..28, 92..100];

fn _hidden(page: &[u8]) -> Vec<u8> {
        let mut out = page.to_vec();
        _COUNTERS.into_iter().for_each(|it| out[it].fill(0));
        out
}

impl Pages {
        pub(crate) fn clean(&self, at: usize) -> Option<&[u8]> {
                let flown = self.flight.as_ref().and_then(|it| it.dirty.get(&at));
                if let Some(found) = flown.or_else(|| self.saved.get(&at)) {
                        return Some(found);
                }
                if at > self.kept {
                        return Some(&[]);
                }
                self.ready.get((at - 1) / SPAN).filter(|it| **it)?;
                Some(self.base.get(&at).map_or(&[], Vec::as_slice))
        }
        pub(crate) fn find(&self, at: usize) -> Option<&[u8]> {
                self.dirty.get(&at).map(Vec::as_slice).or_else(|| self.clean(at))
        }
        pub fn read(&mut self, from: usize, out: &mut [u8]) -> Option<bool> {
                let at = from / SIZE + 1;
                out.fill(0);
                if at > self.count {
                        return Some(false);
                }
                let Some(found) = self.find(at) else {
                        self.faults.push((at - 1) / SPAN);
                        return None;
                };
                if !found.is_empty() {
                        out.copy_from_slice(&found[from % SIZE..from % SIZE + out.len()]);
                }
                Some(true)
        }
        pub fn write(&mut self, from: usize, data: &[u8]) {
                let at = from / SIZE + 1;
                self.count = self.count.max(at);
                self.fresh.iter_mut().for_each(|it| _ = it.insert(at));
                if self.clean(at).is_some_and(|it| it == data) {
                        self.dirty.remove(&at);
                        return;
                }
                self.dirty.insert(at, data.to_vec());
        }
        pub fn cut(&mut self, size: usize) {
                let count = size / SIZE;
                self.count = count;
                self.low = Some(self.low.map_or(count, |it| it.min(count)));
                self.fresh.iter_mut().for_each(|it| it.retain(|at| *at <= count));
                self.kept = self.kept.min(count);
                self.dirty.retain(|at, _| *at <= count);
                self.saved.retain(|at, _| *at <= count);
                if let Some(it) = &mut self.flight {
                        it.low = it.low.min(count);
                        it.dirty.retain(|at, _| *at <= count);
                }
        }
        pub fn size(&self) -> usize {
                self.count * SIZE
        }
        pub(crate) fn is_idle(&self) -> bool {
                if self.flight.is_some() || self.count != self.commit || self.dirty.len() > 1 {
                        return false;
                }
                let Some(page) = self.dirty.get(&1) else { return self.dirty.is_empty() };
                self.clean(1).is_some_and(|it| !it.is_empty() && _hidden(it) == _hidden(page))
        }
        pub(crate) fn lack(&self) -> Vec<usize> {
                (0..self.kept.div_ceil(SPAN)).filter(|at| self.ready.get(*at) != Some(&true)).collect()
        }
        pub fn fault(&mut self) -> Option<usize> {
                let found = self.faults.pop()?;
                self.faults.clear();
                self.lack().contains(&found).then_some(found)
        }
        pub(crate) fn tag(&self, slot: usize) -> Json {
                self.slots[slot].tag.clone()
        }
        pub(crate) fn root(&self) -> String {
                self.image.as_ref().map_or(String::new(), |it| self.slots[it.0].tag.text().unwrap_or("").into())
        }
}
