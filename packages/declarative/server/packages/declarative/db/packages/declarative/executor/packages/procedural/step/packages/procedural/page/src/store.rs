use crate::head::{body_at, brief, full, opened, part_at, shown, sum, tailed, words};
use crate::lz::unpack;
use crate::state::{Pages, SIZE, SPAN, Slot};
use ai_ax_server_db_share::{HEADER, IMAGE, Json, PATCH};
use alloc::collections::BTreeSet;
use alloc::vec::Vec;

fn _parsed(bytes: &[u8], tag: &Json) -> Json {
        let mut out = Vec::from([("tag", tag.clone())]);
        let head = full(bytes).or_else(|| brief(bytes).filter(|_| bytes.len() == HEADER as usize));
        out.extend(head.iter().flat_map(shown));
        out.extend(head.map(|it| ("base", it.base.into())));
        Json::Map(out.into_iter().map(|it| (it.0.into(), it.1)).collect())
}

struct Jot {
        stamp: [u32; 2],
        low: usize,
        count: usize,
        frames: Vec<u8>,
}

fn _jot(bytes: &Json) -> Option<Jot> {
        let Json::Bytes(bytes) = bytes else { return None };
        let [check, gen_at, all, low, count] = words(bytes)?;
        let is_whole = sum(&bytes[4..]) == check;
        is_whole.then(|| {
                Some(Jot {
                        stamp: [gen_at, all],
                        low: low as usize,
                        count: count as usize,
                        frames: unpack(&bytes[20..])?,
                })
        })?
}

impl Pages {
        pub fn got(&mut self, slot: Option<usize>, from: usize, tag: Json, bytes: Vec<u8>) -> Json {
                let Some(slot) = slot else { return _parsed(&bytes, &tag) };
                if from == 0 {
                        self.slots[slot] = Slot { tag, body: bytes };
                        return _parsed(&self.slots[slot].body, &self.slots[slot].tag);
                }
                if self.slots[slot].tag != tag {
                        return Json::Null;
                }
                self.slots[slot].body.extend_from_slice(&bytes);
                Json::Bool(true)
        }
        fn _reset(&mut self) {
                let slots = core::mem::take(&mut self.slots);
                *self = Pages { slots, ..Pages::default() };
        }
        fn _place(&mut self, index: usize, part: &[u8]) -> Option<()> {
                let whole = opened(&self.image.as_ref()?.1, index, part)?;
                *self.ready.get_mut(index)? = true;
                self.base.extend((index * SPAN + 1..).zip(whole.as_chunks::<SIZE>().0.iter().map(|it| it.to_vec())));
                Some(())
        }
        pub fn load(&mut self, slot: Option<usize>, is_fill: bool) -> bool {
                let Some(slot) = slot else { return (self._reset(), true).1 };
                let body = core::mem::take(&mut self.slots[slot].body);
                let Some(head) = full(&body).filter(|it| it.kind == IMAGE) else { return false };
                if !is_fill {
                        self._reset();
                        (self.count, self.kept, self.commit) =
                                (head.pages as usize, head.pages as usize, head.pages as usize);
                        self.ready = head.table.iter().map(|_| false).collect();
                        self.stamp = [head.gen_at, head.sum];
                        self.tail = tailed(&head, &body).unwrap_or_default();
                        self.head = Some((slot, head.clone()));
                        self.image = Some((slot, head.clone()));
                }
                let (need, count) = (self.lack(), self.lack().len());
                let part = |index: usize| body.get(part_at(&head, index)..part_at(&head, index + 1));
                let found: Vec<(usize, &[u8])> = need.into_iter().filter_map(|it| Some((it, part(it)?))).collect();
                let is_whole = !is_fill || found.len() == count;
                is_whole && found.into_iter().all(|(index, part)| self._place(index, part).is_some())
        }
        pub fn part(&self, index: usize) -> Option<(usize, usize, usize)> {
                let (slot, head) = self.image.as_ref()?;
                Some((*slot, part_at(head, index), head.table.get(index)?.0 as usize))
        }
        pub fn mend(&mut self, index: usize, tag: &Json, bytes: &[u8]) -> bool {
                let is_same = self.image.as_ref().is_some_and(|it| self.slots[it.0].tag == *tag);
                is_same && self._place(index, bytes).is_some()
        }
        pub fn patch(&mut self, slot: usize) -> bool {
                let body = core::mem::take(&mut self.slots[slot].body);
                let Some(head) = full(&body).filter(|it| it.kind == PATCH && it.table.len() == 1) else { return false };
                let part = body.get(body_at(&head)..);
                let Some(frames) = part.and_then(|it| opened(&head, 0, it)) else { return false };
                for it in frames.as_chunks::<{ SIZE + 4 }>().0 {
                        let at = it.first_chunk::<4>().map_or(0, |it| u32::from_be_bytes(*it));
                        self.saved.insert(at as usize, it[4..].to_vec());
                }
                self.count = head.pages as usize;
                self.commit = self.count;
                self.kept = self.kept.min(self.count);
                self.tail = tailed(&head, &body).unwrap_or_default();
                self.stamp = [head.gen_at, head.sum];
                self.head = Some((slot, head));
                true
        }
        pub fn tail(&mut self) -> Vec<u8> {
                core::mem::take(&mut self.tail)
        }
        pub fn replay(&mut self, given: &Json) -> bool {
                let Json::List(list) = given else { return true };
                let all = list.iter().map_while(_jot).skip_while(|it| it.stamp != self.stamp);
                for it in all.collect::<Vec<_>>() {
                        self.cut(it.low * SIZE);
                        for frame in it.frames.as_chunks::<{ SIZE + 4 }>().0 {
                                let at = frame.first_chunk::<4>().map_or(0, |it| u32::from_be_bytes(*it));
                                self.write((at as usize - 1) * SIZE, &frame[4..]);
                        }
                        self.count = it.count;
                }
                if !self.is_idle() {
                        self.tail.clear();
                }
                (self.fresh, self.low) = (Some(BTreeSet::new()), None);
                true
        }
}
