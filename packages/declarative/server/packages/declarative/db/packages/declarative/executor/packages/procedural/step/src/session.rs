use crate::state::Machine;
use ai_ax_server_db_share::{Json, join};
use alloc::string::String;
use alloc::vec::Vec;

enum Work {
        Ops(Vec<Json>),
        Code(Vec<u8>),
}

#[derive(Default)]
enum Then {
        #[default]
        Done,
        Tail(Json),
        Held(Work),
}

#[derive(Default)]
pub struct Session {
        _machine: Machine,
        _schema: Json,
        _was: Json,
        _then: Then,
        _is_late: bool,
}

impl Session {
        pub fn request(&self, ops: &[Json]) -> Vec<u8> {
                join(&[&self._schema].into_iter().chain(ops).collect::<Vec<&Json>>())
        }
        fn _asked(&self, kind: &'static str, ops: &[Json]) -> Json {
                [kind.into(), Json::Bytes(self.request(ops))].into()
        }
        fn _refresh(&self) -> Json {
                let windows = self._machine.windows().into();
                self._asked("link", &[Json::map([("type", "refresh".into()), ("windows", windows)])])
        }
        fn _worked(&mut self, work: Work) -> Json {
                if self._is_late {
                        self._then = Then::Held(work);
                        return self._refresh();
                }
                self._then = Then::Done;
                match work {
                        Work::Code(bytes) => self.load(&bytes),
                        Work::Ops(ops) => self._asked("compile", &ops),
                }
        }
        pub fn start(&mut self, ops: &[Json]) -> Json {
                self._worked(Work::Ops(ops.to_vec()))
        }
        pub fn run(&mut self, code: Vec<u8>) -> Json {
                self._worked(Work::Code(code))
        }
        pub fn load(&mut self, code: &[u8]) -> Json {
                let ask = self._machine.start(code);
                self._after(ask)
        }
        pub fn answer(&mut self, reply: Result<Json, String>) -> Json {
                let ask = self._machine.answer(reply);
                self._after(ask)
        }
        fn _after(&mut self, ask: Json) -> Json {
                let [Json::Text(kind), value] = ask.list() else { return ask };
                if kind == "next" {
                        let is_many = matches!(value, Json::List(_));
                        return self._asked("link", if is_many { value.list() } else { core::slice::from_ref(value) });
                }
                if kind != "done" && kind != "fail" {
                        return ask;
                }
                let is_lost = kind == "fail";
                match core::mem::take(&mut self._then) {
                        Then::Tail(value) => {
                                self._is_late = is_lost;
                                ["done".into(), value].into()
                        }
                        _ if is_lost => ask,
                        Then::Held(work) => {
                                self._is_late = false;
                                self._worked(work)
                        }
                        Then::Done => {
                                let Some(schema) = self._machine.schema() else { return ask };
                                self._was = core::mem::replace(&mut self._schema, schema);
                                self._then = Then::Tail(value.clone());
                                self._refresh()
                        }
                }
        }
        pub fn moved(&mut self) -> Json {
                let was = core::mem::take(&mut self._was);
                Json::map([("moves", self._machine.moves()), ("schema", self._schema.clone()), ("was", was)])
        }
        pub fn machine(&mut self) -> &mut Machine {
                &mut self._machine
        }
}
