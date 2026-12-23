use crate::json::Json;
use alloc::vec::Vec;

#[derive(Default)]
pub(crate) struct Locks {
        _held: Vec<(u32, Json)>,
        _line: Vec<(u32, Json)>,
        _woken: Vec<u32>,
}

fn _is_met(names: &Json, others: &Json) -> bool {
        names == others || names.list().iter().any(|it| others.list().contains(it))
}

fn _is_busy(list: &[(u32, Json)], names: &Json) -> bool {
        list.iter().any(|it| _is_met(&it.1, names))
}

impl Locks {
        pub(crate) fn take(&mut self, at: u32, names: Json) -> bool {
                let is_mine = |it: &(u32, Json)| it.0 == at;
                if self._held.iter().chain(&self._line).any(is_mine) {
                        return self._held.iter().any(is_mine);
                }
                let is_free = !_is_busy(&self._held, &names) && !_is_busy(&self._line, &names);
                let list = if is_free { &mut self._held } else { &mut self._line };
                list.push((at, names));
                is_free
        }
        pub(crate) fn free(&mut self, at: u32) {
                let count = self._held.len();
                self._held.retain(|it| it.0 != at);
                if self._held.len() == count {
                        return;
                }
                let mut left = Vec::new();
                for (at, names) in core::mem::take(&mut self._line) {
                        if _is_busy(&self._held, &names) || _is_busy(&left, &names) {
                                left.push((at, names));
                                continue;
                        }
                        self._held.push((at, names));
                        self._woken.push(at);
                }
                self._line = left;
        }
        pub(crate) fn woken(&mut self) -> Vec<u32> {
                core::mem::take(&mut self._woken)
        }
}
