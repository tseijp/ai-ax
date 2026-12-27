use ai_ax_share_engine_port_code::{Code, Json, Lane};
use ai_ax_share_engine_port_lock::Locks;
use alloc::collections::BTreeMap;
use alloc::string::String;
use alloc::vec::Vec;

pub enum Step<O> {
        Hop(Code<O>),
        Hold(Json),
        Free,
        Leave(Code<O>),
        Keep(u8, Json),
        Ask(Code<O>, Json),
        Next(Json),
        Fail(String),
}

pub trait Host<O> {
        fn step(&mut self, at: u32, code: Code<O>, reply: Option<Json>) -> Step<O>;
        fn end(&mut self, _at: u32) {}
}

struct Run<O> {
        lane: Lane<O>,
        wait: Option<Code<O>>,
}

pub struct Machine<O, H> {
        _host: H,
        _runs: BTreeMap<u32, Run<O>>,
        _locks: Locks<Json>,
}

impl<O, H: Default> Default for Machine<O, H> {
        fn default() -> Machine<O, H> {
                Machine { _host: H::default(), _runs: BTreeMap::new(), _locks: Locks::default() }
        }
}

impl<O: Copy + TryFrom<u8> + Into<u8>, H: Host<O>> Machine<O, H> {
        pub fn host(&mut self) -> &mut H {
                &mut self._host
        }
        fn _ended(&mut self, at: u32, kind: &'static str, value: Json) -> Json {
                self._locks.free(at);
                self._host.end(at);
                [kind.into(), value].into()
        }
        fn _asked(&mut self, at: u32, lane: Lane<O>, wait: Option<Code<O>>, ask: Json) -> Json {
                self._runs.insert(at, Run { lane, wait });
                ask
        }
        fn _next(&mut self, at: u32, mut lane: Lane<O>, mut last: Option<(Code<O>, Json)>) -> Json {
                loop {
                        let (code, reply) = match last.take() {
                                Some((code, reply)) => (code, Some(reply)),
                                None => match lane.step() {
                                        Some(code) => (code, None),
                                        None => return self._ended(at, "done", lane.end()),
                                },
                        };
                        match self._host.step(at, code, reply) {
                                Step::Hop(code) => lane.hop(&code),
                                Step::Hold(names) => {
                                        if !self._locks.take(at, names.items()) {
                                                lane.back();
                                                return self._asked(at, lane, None, [Json::from("wait")].into());
                                        }
                                }
                                Step::Free => self._locks.free(at),
                                Step::Leave(code) => {
                                        self._locks.free(at);
                                        let ask = lane.leave(&code.args);
                                        return self._asked(at, lane, Some(code), ask);
                                }
                                Step::Keep(to, value) => lane.keep(to, value),
                                Step::Ask(code, ask) => return self._asked(at, lane, Some(code), ask),
                                Step::Next(op) => return ["next".into(), op].into(),
                                Step::Fail(text) => return self._ended(at, "fail", text.into()),
                        }
                }
        }
        pub fn enter(&mut self, at: u32, lane: Option<Lane<O>>) -> Json {
                let Some(lane) = lane else { return self._ended(at, "fail", "invalid program".into()) };
                self._next(at, lane, None)
        }
        pub fn start(&mut self, at: u32, bytes: &[u8]) -> Json {
                self.enter(at, Lane::new(bytes))
        }
        pub fn woken(&mut self) -> Vec<u32> {
                self._locks.woken()
        }
        pub fn answer(&mut self, at: u32, reply: Result<Option<Json>, String>) -> Json {
                let Some(run) = self._runs.remove(&at) else { return ["fail".into(), "no program".into()].into() };
                match reply {
                        Err(text) => self._ended(at, "fail", text.into()),
                        Ok(reply) => self._next(at, run.lane, run.wait.zip(reply)),
                }
        }
}
