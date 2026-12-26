#[derive(Clone, Debug)]
pub struct Region {
        pub seed: u64,
        pub turns: usize,
        pub uses: &'static str,
        pub event: &'static str,
        pub bulk: usize,
        pub text: usize,
        pub is_noted: bool,
}

pub const USES: [&str; 4] = ["calm", "crowd", "long", "bulk"];

pub const EVENTS: [&str; 5] = ["none", "crash", "fault", "rival", "restart"];

const _LONG: [usize; 3] = [40, 10, 1];

pub fn region(seed: u64, turns: usize) -> Region {
        let at = seed as usize % 240;
        let (uses, event) = (USES[at % 4], EVENTS[at / 4 % 5]);
        let bulk = at / 20 % 3;
        let is_noted = event != "rival" && seed / 240 % 2 == 1;
        Region { seed, turns: turns * _LONG[bulk], uses, event, bulk, text: at / 60 % 4, is_noted }
}
