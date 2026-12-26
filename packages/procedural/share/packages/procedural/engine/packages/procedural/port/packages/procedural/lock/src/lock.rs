use alloc::vec::Vec;

pub struct Locks<N> {
        _held: Vec<(u32, Vec<N>)>,
        _line: Vec<(u32, Vec<N>)>,
        _woken: Vec<u32>,
}

fn _is_met<N: PartialEq>(names: &[N], others: &[N]) -> bool {
        names == others || names.iter().any(|it| others.contains(it))
}

fn _is_busy<N: PartialEq>(list: &[(u32, Vec<N>)], names: &[N]) -> bool {
        list.iter().any(|it| _is_met(&it.1, names))
}

impl<N> Default for Locks<N> {
        fn default() -> Locks<N> {
                Locks { _held: Vec::new(), _line: Vec::new(), _woken: Vec::new() }
        }
}

impl<N: PartialEq> Locks<N> {
        pub fn take(&mut self, at: u32, names: Vec<N>) -> bool {
                let is_mine = |it: &(u32, Vec<N>)| it.0 == at;
                if self._held.iter().chain(&self._line).any(is_mine) {
                        return self._held.iter().any(is_mine);
                }
                let is_free = !_is_busy(&self._held, &names) && !_is_busy(&self._line, &names);
                let list = if is_free { &mut self._held } else { &mut self._line };
                list.push((at, names));
                is_free
        }
        pub fn free(&mut self, at: u32) {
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
        pub fn woken(&mut self) -> Vec<u32> {
                core::mem::take(&mut self._woken)
        }
}
