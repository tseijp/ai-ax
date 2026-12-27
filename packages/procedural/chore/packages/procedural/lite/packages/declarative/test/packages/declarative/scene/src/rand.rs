use alloc::string::String;
use alloc::vec::Vec;

const _PLAIN: u64 = 240;

const _TASTES: [usize; 4] = [0, 1, 1, 6];

pub struct Rand {
        _state: u64,
        _taste: u64,
}

fn _mixed(state: u64) -> u64 {
        let mixed = (state ^ state >> 30).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        let mixed = (mixed ^ mixed >> 27).wrapping_mul(0x94d0_49bb_1331_11eb);
        mixed ^ mixed >> 31
}

pub fn rand(seed: u64) -> Rand {
        Rand { _state: seed.wrapping_mul(0x9e37_79b9_7f4a_7c15) ^ 0x5851_f42d_4c95_7f2d, _taste: seed / _PLAIN }
}

const _WORDS: [&[&str]; 4] = [
        &[
                "alpha",
                "Beta",
                "gamma 12",
                "7",
                "10",
                "-3.5",
                "delta",
                "ALPHA",
                "x",
                "1,200",
                "¥95",
                "8%",
                "30円",
                "0",
                "9/1",
                "2026/9/1",
                "2026/10/1 9:00",
                "2026/10/1 10:00",
                "2026-08-03",
                "8-3",
                "2028/2/29",
                "2100/2/29",
        ],
        &[
                "予定",
                "会議 十二月",
                "資料",
                "東京都",
                "あいうえお",
                "ア",
                "🍣と🍺",
                "Ａ",
                "１，２００",
                "－３",
                "2026年9月15日",
                "１２月３日 10:00",
                "2028年2月29日",
        ],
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
                "[x]",
                "[p, q]",
        ],
        &[
                "lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua",
        ],
];

impl Rand {
        pub fn drawn(&mut self) -> u64 {
                self._state = self._state.wrapping_add(0x9e37_79b9_7f4a_7c15);
                _mixed(self._state)
        }
        pub fn below(&mut self, size: usize) -> usize {
                (self.drawn() % size.max(1) as u64) as usize
        }
        pub fn is_one_in(&mut self, size: usize) -> bool {
                self.below(size) == 0
        }
        pub fn pick<'a, T>(&mut self, items: &'a [T]) -> Option<&'a T> {
                items.get(self.below(items.len()))
        }
        pub fn weigh(&mut self, items: &[(usize, &'static str)]) -> &'static str {
                let mut left = self.below(items.iter().map(|it| it.0).sum());
                for (weight, name) in items {
                        if left < *weight {
                                return name;
                        }
                        left -= weight;
                }
                ""
        }
        pub fn swarm(&mut self, items: &[(usize, &'static str)]) -> &'static str {
                let taste = |at: usize| _TASTES[_mixed(self._taste * 64 + at as u64) as usize % 4];
                let own = items.iter().enumerate().map(|(at, it)| (it.0 * taste(at), it.1));
                let own: Vec<(usize, &'static str)> = own.collect();
                let is_plain = self._taste == 0 || own.iter().all(|it| it.0 == 0);
                self.weigh(if is_plain { items } else { &own })
        }
        pub fn text(&mut self, kind: usize) -> String {
                let count = 1 + self.below(if kind == 3 { 8 } else { 2 });
                let words: Vec<&str> = (0..count).filter_map(|_| self.pick(_WORDS[kind]).copied()).collect();
                words.join(" ")
        }
}
