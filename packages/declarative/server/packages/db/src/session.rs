use ai_ax_server_db_compiler::{check, compile};
use ai_ax_server_db_executor::Machine;
use ai_ax_server_db_share::{Code, Json, MUTE, Op, encode, join};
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
        _then: Then,
        _is_late: bool,
}

fn _compiled(ops: &[&Json], schema: &Json) -> Result<Vec<u8>, String> {
        compile(&join(&[&[schema], ops].concat()))
}

fn _program(ops: &[&Json], schema: &Json) -> Vec<u8> {
        let fail = |text: String| encode(&[Code { op: Op::Fail, at: 0, to: MUTE, args: text.into() }]);
        _compiled(ops, schema).unwrap_or_else(fail)
}

impl Session {
        fn _run(&mut self, ops: &[&Json]) -> Json {
                self._machine.start(&_program(ops, &self._schema))
        }
        fn _worked(&mut self, work: Work) -> Json {
                if self._is_late {
                        self._then = Then::Held(work);
                        let ask = self._refresh();
                        return self._after(ask);
                }
                self._then = Then::Done;
                let ask = match work {
                        Work::Code(bytes) => self._machine.start(&bytes),
                        Work::Ops(ops) => match self.compile(&ops) {
                                Ok(bytes) => self._machine.start(&bytes),
                                Err(text) => return ["fail".into(), text.into()].into(),
                        },
                };
                self._after(ask)
        }
        pub fn compile(&self, ops: &[Json]) -> Result<Vec<u8>, String> {
                ops.iter().try_for_each(check)?;
                Ok(_program(&ops.iter().collect::<Vec<_>>(), &self._schema))
        }
        pub fn start(&mut self, ops: &[Json]) -> Json {
                self._worked(Work::Ops(ops.to_vec()))
        }
        pub fn run(&mut self, code: Vec<u8>) -> Json {
                self._worked(Work::Code(code))
        }
        pub fn answer(&mut self, reply: Result<Json, String>) -> Json {
                let ask = self._machine.answer(reply);
                self._after(ask)
        }
        fn _refresh(&mut self) -> Json {
                let is_open = |it: &Json| _compiled(&[it], &self._schema).is_ok();
                let (kept, gone): (Vec<_>, Vec<_>) = self._machine.windows().into_iter().partition(is_open);
                let hold = |it: Json| Json::map([("type", "hold".into()), ("op", it)]);
                let ops: Vec<Json> = ["pages", "metas"]
                        .map(|it| Json::map([("type", it.into())]))
                        .into_iter()
                        .chain(gone.into_iter().map(hold))
                        .chain(kept)
                        .collect();
                self._run(&ops.iter().collect::<Vec<_>>())
        }
        fn _after(&mut self, ask: Json) -> Json {
                let [Json::Text(kind), value] = ask.list() else { return ask };
                if kind == "next" {
                        let ops = if let Json::List(ops) = value { ops.iter().collect() } else { Vec::from([value]) };
                        let ask = self._run(&ops);
                        return self._after(ask);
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
                                (self._schema, self._then) = (schema, Then::Tail(value.clone()));
                                let ask = self._refresh();
                                self._after(ask)
                        }
                }
        }
        pub fn machine(&mut self) -> &mut Machine {
                &mut self._machine
        }
}
