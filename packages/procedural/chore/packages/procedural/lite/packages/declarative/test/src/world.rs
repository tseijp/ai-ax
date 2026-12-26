use crate::check::{Report, report};
use ai_ax_chore_lite_test_scene::{Rand, Region, Shot, asks, heads, rand, read, shot};
use ai_ax_chore_lite_test_store::{Fault, Store, store};
use ai_ax_share_engine_port::{Json, print};
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub trait Node: Default {
        fn start(&mut self, ops: &[Json]) -> Json;
        fn answer(&mut self, reply: Result<Json, String>) -> Json;
        fn changes(&mut self) -> Json;
}

pub(crate) type Reply = Result<Json, String>;

const _STEPS: [(usize, &str); 6] =
        [(56, "edit"), (14, "undo"), (12, "window"), (8, "save"), (2, "publish"), (10, "event")];

pub(crate) struct World<N: Node> {
        pub(crate) region: Region,
        pub(crate) rand: Rand,
        pub(crate) now: Shot,
        pub(crate) acked: Shot,
        pub(crate) maybe: Option<Shot>,
        pub(crate) is_edited: bool,
        pub(crate) store: Store,
        pub(crate) node: N,
        pub(crate) seen: BTreeMap<String, Json>,
        pub(crate) windows: Vec<(Json, Vec<String>)>,
        pub(crate) report: Report,
}

pub(crate) fn plain(kind: &str) -> Json {
        Json::map([("type", Json::word(kind))])
}

pub(crate) fn drive<N: Node>(node: &mut N, store: &mut Store, ops: &[Json]) -> Reply {
        let mut ask = node.start(ops);
        loop {
                match ask.get("0").and_then(Json::text) {
                        Some("done") => return Ok(ask.part("1").clone()),
                        Some("fail") => return Err(ask.str("1").into()),
                        _ => ask = node.answer(store.answer(&ask)),
                }
        }
}

pub(crate) fn snap<N: Node>(node: &mut N, store: &mut Store) -> Result<Shot, String> {
        let pages = read(&drive(node, store, &[heads()])?);
        let found: Result<Vec<Json>, String> = asks(&pages).into_iter().map(|it| drive(node, store, &[it])).collect();
        Ok(shot(pages, &found?))
}

impl<N: Node> World<N> {
        fn _hurt(&mut self, ops: &[Json]) -> Option<Reply> {
                let is_hurt = self.region.event == "fault" && self.store.fault == Fault::None && self.rand.is_one_in(2);
                if !is_hurt {
                        return None;
                }
                self.store.fault = [Fault::Read, Fault::Rot, Fault::Cut][self.rand.below(3)];
                self.store.wait = self.rand.below(3);
                let gets = self.store.gets;
                let out = drive(&mut self.node, &mut self.store, ops);
                let is_met = core::mem::replace(&mut self.store.fault, Fault::None) == Fault::None;
                if out.is_ok() || !is_met {
                        _ = drive(&mut self.node, &mut self.store, &[]);
                        return Some(out);
                }
                self.store.gets = gets;
                let is_still = self.node.changes().list().is_empty();
                self.report.is("lost", is_still, || format!("{ops:?} {out:?} still {is_still}"));
                None
        }
        pub(crate) fn run(&mut self, ops: &[Json]) -> Reply {
                let out = self._hurt(ops).unwrap_or_else(|| drive(&mut self.node, &mut self.store, ops));
                self.report.steps += 1;
                let line = print(&Json::List(ops.to_vec()));
                let head = out.as_ref().err().map_or("ok".into(), |it| format!("err ({it})"));
                self.report.ops.push(format!("{head} {line}"));
                for it in self.node.changes().list() {
                        let (key, row) = (it.str("0").into(), it.part("1").clone());
                        _ = if row == Json::Null { self.seen.remove(&key) } else { self.seen.insert(key, row) };
                }
                out
        }
        pub(crate) fn shot(&mut self) -> Shot {
                let found = snap(&mut self.node, &mut self.store);
                self.report.is("open", found.is_ok(), || format!("read {:?}", found.as_ref().err()));
                let found = found.unwrap_or_default();
                let is_moved = |it: &(Json, Vec<String>)| {
                        found.pages.iter().any(|on| on.name == it.0.str("page") && on.cols != it.1)
                };
                self.windows.iter_mut().filter(|it| is_moved(it)).for_each(|it| it.1.clear());
                found
        }
}

pub fn play<N: Node>(region: &Region) -> Report {
        let mut it: World<N> = World {
                region: region.clone(),
                rand: rand(region.seed),
                now: Shot::default(),
                acked: Shot::default(),
                maybe: None,
                is_edited: false,
                store: store(region.is_noted),
                node: N::default(),
                seen: BTreeMap::new(),
                windows: Vec::new(),
                report: report(),
        };
        it.boot();
        for _ in 0..region.turns {
                match it.rand.weigh(&_STEPS) {
                        "edit" => it.edit(),
                        "undo" => it.turn(),
                        "window" => it.window(),
                        "save" => _ = it.save(),
                        "publish" => it.publish(),
                        _ => it.event(),
                }
                it.look();
        }
        it.finish();
        (it.report.gets, it.report.puts, it.report.bytes) = (it.store.gets, it.store.puts, it.store.bytes);
        it.report
}
