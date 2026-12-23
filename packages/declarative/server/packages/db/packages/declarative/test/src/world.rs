use crate::book::Book;
use crate::check::Report;
use crate::rand::{Rand, rand};
use crate::space::Region;
use crate::store::{Fault, Store, store};
use ai_ax_server_db_share::{Json, print};
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub trait Node: Default {
        fn start(&mut self, ops: &[Json]) -> Json;
        fn answer(&mut self, reply: Result<Json, String>) -> Json;
        fn changes(&mut self) -> Json;
}

const _STEPS: [(usize, &str); 6] =
        [(56, "edit"), (14, "undo"), (12, "window"), (8, "save"), (2, "publish"), (10, "event")];

type Reply = Result<Json, String>;

pub(crate) struct World<N: Node> {
        pub(crate) region: Region,
        pub(crate) rand: Rand,
        pub(crate) book: Book,
        pub(crate) acked: Book,
        pub(crate) maybe: Option<Book>,
        pub(crate) is_edited: bool,
        pub(crate) store: Store,
        pub(crate) node: N,
        pub(crate) seen: BTreeMap<String, Json>,
        pub(crate) windows: Vec<Json>,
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
                self.report.ops.push(format!("{} {line}", if out.is_ok() { "ok" } else { "err" }));
                for it in self.node.changes().list() {
                        let (key, row) = (it.str("0").into(), it.part("1").clone());
                        _ = if row == Json::Null { self.seen.remove(&key) } else { self.seen.insert(key, row) };
                }
                out
        }
        pub(crate) fn step(&mut self) {
                match self.rand.weigh(&_STEPS) {
                        "edit" => self.edit(),
                        "undo" => self.turn(),
                        "window" => self.window(),
                        "save" => _ = self.save(),
                        "publish" => self.publish(),
                        _ => self.event(),
                }
                self.look();
        }
}

pub fn play<N: Node>(region: &Region) -> Report {
        let mut it: World<N> = World {
                region: region.clone(),
                rand: rand(region.seed),
                book: Book::default(),
                acked: Book::default(),
                maybe: None,
                is_edited: false,
                store: store(),
                node: N::default(),
                seen: BTreeMap::new(),
                windows: Vec::new(),
                report: Report::default(),
        };
        it.store.fault = Fault::None;
        it.boot();
        for at in 0..region.turns {
                it.step();
                if at % 8 == 7 {
                        it.dump("model");
                }
        }
        it.finish();
        it.report.gets = it.store.gets;
        it.report.puts = it.store.puts;
        it.report.bytes = it.store.bytes;
        it.report
}
