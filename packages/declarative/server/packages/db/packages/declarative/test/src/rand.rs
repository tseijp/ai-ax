use alloc::string::String;
use alloc::vec::Vec;

const _PLAIN: u64 = 240;

const _TASTES: [usize; 4] = [0, 1, 1, 6];

pub(crate) struct Rand {
        _state: u64,
        _taste: u64,
}

fn _mixed(state: u64) -> u64 {
        let mixed = (state ^ state >> 30).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        let mixed = (mixed ^ mixed >> 27).wrapping_mul(0x94d0_49bb_1331_11eb);
        mixed ^ mixed >> 31
}

pub(crate) fn rand(seed: u64) -> Rand {
        Rand { _state: seed.wrapping_mul(0x9e37_79b9_7f4a_7c15) ^ 0x5851_f42d_4c95_7f2d, _taste: seed / _PLAIN }
}

const _WORDS: [&[&str]; 4] = [
        &["alpha", "Beta", "gamma 12", "7", "10", "-3.5", "delta", "ALPHA", "x"],
        &["予定", "会議 十二月", "資料", "東京都", "あいうえお", "ア", "🍣と🍺", "Ａ"],
        &[
                "it's",
                "\"q\"",
                "a\\b",
                "%_$page",
                "'; drop table x; --",
                "\u{1}\n\t",
                "👨‍👩‍👧",
                "É",
                "{\"$reg\":\"1\"}",
                "null",
        ],
        &[
                "lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua",
        ],
];

impl Rand {
        pub(crate) fn next(&mut self) -> u64 {
                self._state = self._state.wrapping_add(0x9e37_79b9_7f4a_7c15);
                _mixed(self._state)
        }
        pub(crate) fn below(&mut self, size: usize) -> usize {
                (self.next() % size.max(1) as u64) as usize
        }
        pub(crate) fn is_one_in(&mut self, size: usize) -> bool {
                self.below(size) == 0
        }
        pub(crate) fn pick<'a, T>(&mut self, items: &'a [T]) -> Option<&'a T> {
                items.get(self.below(items.len()))
        }
        pub(crate) fn weigh(&mut self, items: &[(usize, &'static str)]) -> &'static str {
                let mut left = self.below(items.iter().map(|it| it.0).sum());
                for (weight, name) in items {
                        if left < *weight {
                                return name;
                        }
                        left -= weight;
                }
                ""
        }
        pub(crate) fn swarm(&mut self, items: &[(usize, &'static str)]) -> &'static str {
                let taste = |at: usize| _TASTES[_mixed(self._taste * 64 + at as u64) as usize % 4];
                let own = items.iter().enumerate().map(|(at, it)| (it.0 * taste(at), it.1));
                let own: Vec<(usize, &'static str)> = own.collect();
                let is_plain = self._taste == 0 || own.iter().all(|it| it.0 == 0);
                self.weigh(if is_plain { items } else { &own })
        }
        pub(crate) fn text(&mut self, kind: usize) -> String {
                let count = 1 + self.below(if kind == 3 { 8 } else { 2 });
                let words: Vec<&str> = (0..count).filter_map(|_| self.pick(_WORDS[kind]).copied()).collect();
                words.join(" ")
        }
}
