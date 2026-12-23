use crate::head::{body_at, brief, full, part_at, shown, sum};
use crate::lz::unpack;
use crate::state::{Pages, SIZE, Slot};
use ai_ax_server_db_share::{HEADER, IMAGE, Json, PATCH};
use alloc::vec::Vec;

fn _parsed(bytes: &[u8], tag: &Json) -> Json {
        let mut out = Vec::from([("tag", tag.clone())]);
        let head = full(bytes).or_else(|| brief(bytes).filter(|_| bytes.len() == HEADER as usize));
        out.extend(head.iter().flat_map(shown));
        out.extend(head.map(|it| ("base", it.base.into())));
        Json::Map(out.into_iter().map(|it| (it.0.into(), it.1)).collect())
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
                let (size, check) = *self.image.as_ref()?.1.table.get(index)?;
                let is_whole = part.len() == size as usize && sum(part) == check;
                self.chunks[index] = Some(is_whole.then(|| unpack(part))??);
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
                        self.chunks = head.table.iter().map(|_| None).collect();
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
                let part = body.get(body_at(&head)..).filter(|it| (it.len() as u32, sum(it)) == head.table[0]);
                let Some(frames) = part.and_then(unpack) else { return false };
                for it in frames.chunks_exact(SIZE + 4) {
                        let at = it.first_chunk::<4>().map_or(0, |it| u32::from_be_bytes(*it));
                        self.saved.insert(at as usize, it[4..].to_vec());
                }
                self.count = head.pages as usize;
                self.commit = self.count;
                self.kept = self.kept.min(self.count);
                self.head = Some((slot, head));
                true
        }
}
