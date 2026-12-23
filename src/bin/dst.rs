use ai_ax_lite::Native;
use ai_ax_share::Json;
use ai_ax_server_db_test::{Node, play, region};
use std::collections::BTreeMap;
use std::env::args;
use std::sync::Mutex;
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

#[derive(Default)]
struct Own(Native);

impl Node for Own {
        fn start(&mut self, ops: &[Json]) -> Json {
                self.0.start(ops)
        }
        fn answer(&mut self, reply: Result<Json, String>) -> Json {
                self.0.answer(reply)
        }
        fn changes(&mut self) -> Json {
                self.0.changes()
        }
}

fn main() {
        let nums: Vec<u64> = args().skip(1).filter_map(|it| it.parse().ok()).collect();
        let [from, to, turns, jobs] = [0, 1, 2, 3].map(|at| nums.get(at).copied().unwrap_or([0, 240, 40, 8][at]));
        let (next, all) = (AtomicU64::new(from), Mutex::new((BTreeMap::new(), [0usize; 4], vec![])));
        thread::scope(|scope| {
                for _ in 0..jobs {
                        scope.spawn(|| {
                                loop {
                                        let seed = next.fetch_add(1, Ordering::Relaxed);
                                        if seed >= to {
                                                break;
                                        }
                                        let report = play::<Own>(&region(seed, turns as usize));
                                        let mut all = all.lock().unwrap();
                                        for (axis, count) in &report.axes {
                                                let sum: &mut [usize; 2] = all.0.entry(*axis).or_default();
                                                (sum[0], sum[1]) = (sum[0] + count[0], sum[1] + count[1]);
                                        }
                                        let sums = [report.steps, report.gets, report.puts, report.bytes];
                                        (0..4).for_each(|at| all.1[at] += sums[at]);
                                        if !report.fails.is_empty() || to - from == 1 {
                                                all.2.push((seed, report));
                                        }
                                }
                        });
                }
        });
        let (axes, sums, mut fails) = all.into_inner().unwrap();
        fails.sort_by_key(|it| it.0);
        for (seed, report) in &fails {
                let head = if report.fails.is_empty() { "OK" } else { "NG" };
                println!("{head} seed {seed} {:?}", region(*seed, 0));
                report.fails
                        .iter()
                        .take(if to - from == 1 { 9 } else { 1 })
                        .for_each(|it| println!("  {}", it.chars().take(1500).collect::<String>()));
                if to - from == 1 {
                        report.ops
                                .iter()
                                .enumerate()
                                .filter(|it| !it.1.contains("query"))
                                .for_each(|it| println!("  > {} {}", it.0 + 1, it.1));
                }
        }
        println!(
                "seeds {} ng {} steps {} get {} put {} bytes {} {axes:?}",
                to - from,
                fails.iter().filter(|it| !it.1.fails.is_empty()).count(),
                sums[0],
                sums[1],
                sums[2],
                sums[3]
        );
}
