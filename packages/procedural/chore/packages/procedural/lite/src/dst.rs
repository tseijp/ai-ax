use ai_ax_chore_lite_native::Native;
use ai_ax_chore_lite_test::{AXES, EVENTS, Node, Report, USES, play, region};
use ai_ax_share_engine_port::{Json, print};
use std::collections::BTreeMap;
use std::env::args;
use std::process::ExitCode;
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

type Counts = BTreeMap<&'static str, [usize; 2]>;

#[derive(Default)]
struct Sum {
        axes: Counts,
        used: Counts,
        sizes: [usize; 4],
        told: Vec<(u64, Report)>,
}

const _MOST: usize = 1500;

fn _add(sum: &mut Counts, more: &Counts) {
        for (name, count) in more {
                let it = sum.entry(name).or_default();
                *it = [it[0] + count[0], it[1] + count[1]];
        }
}

fn _tell(seed: u64, report: &Report, is_long: bool) {
        println!("{} seed {seed} {:?}", if report.fails.is_empty() { "OK" } else { "NG" }, region(seed, 0));
        let short = |it: &String| it.chars().take(_MOST).collect::<String>();
        report.fails.iter().take(if is_long { 9 } else { 1 }).for_each(|it| println!("  {}", short(it)));
        if is_long {
                report.ops.iter().enumerate().for_each(|it| println!("  > {} {}", it.0 + 1, it.1));
        }
}

fn _vacuous(sum: &Sum) -> Vec<&'static str> {
        let is_rare = |name: &str, [ok, bad]: [usize; 2]| if name == "shut" { ok > 0 } else { ok * 3 < bad };
        let rare = sum.used.iter().filter(|it| is_rare(it.0, *it.1)).map(|it| *it.0);
        sum.axes.iter().filter(|it| *it.1 == [0, 0]).map(|it| *it.0).chain(rare).collect()
}

fn _space() -> Json {
        let axes: Vec<Json> = AXES.iter().map(|it| [Json::word(it.0), Json::word(it.1)].into()).collect();
        let [uses, events] =
                [&USES[..], &EVENTS[..]].map(|it| it.iter().map(|it| Json::word(it)).collect::<Vec<Json>>());
        Json::map([("axes", axes.into()), ("uses", uses.into()), ("events", events.into())])
}

fn main() -> ExitCode {
        if args().nth(1).is_some_and(|it| it == "docs") {
                println!("{}", print(&_space()));
                return ExitCode::SUCCESS;
        }
        let nums: Vec<u64> = args().skip(1).filter_map(|it| it.parse().ok()).collect();
        let [from, to, turns, jobs] = [0, 1, 2, 3].map(|at| nums.get(at).copied().unwrap_or([0, 240, 40, 1][at]));
        let (next, all, is_long) = (AtomicU64::new(from), Mutex::new(Sum::default()), to - from == 1);
        let work = || {
                while let Some(seed) = Some(next.fetch_add(1, Ordering::Relaxed)).filter(|it| *it < to) {
                        let report = play::<Own>(&region(seed, turns as usize));
                        let mut all = all.lock().unwrap();
                        _add(&mut all.axes, &report.axes);
                        _add(&mut all.used, &report.used);
                        let sizes = [report.steps, report.gets, report.puts, report.bytes];
                        (0..4).for_each(|at| all.sizes[at] += sizes[at]);
                        if !report.fails.is_empty() || is_long {
                                all.told.push((seed, report));
                        }
                }
        };
        thread::scope(|scope| (0..jobs).for_each(|_| _ = scope.spawn(work)));
        let mut sum = all.into_inner().unwrap();
        sum.told.sort_by_key(|it| it.0);
        sum.told.iter().for_each(|it| _tell(it.0, &it.1, is_long));
        let bad = sum.told.iter().filter(|it| !it.1.fails.is_empty()).count();
        let [steps, gets, puts, bytes] = sum.sizes;
        println!("seeds {} ng {bad} steps {steps} get {gets} put {puts} bytes {bytes}", to - from);
        println!("judged [yes, no] {:?}\nused [ok, refused] {:?}\nvacuous {:?}", sum.axes, sum.used, _vacuous(&sum));
        ExitCode::from(u8::from(bad > 0))
}
