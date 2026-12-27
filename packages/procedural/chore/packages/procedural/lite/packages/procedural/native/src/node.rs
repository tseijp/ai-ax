use ai_ax_chore_lite_native_sqlite::{Json, Lite};
use ai_ax_server_db_compiler_pass::{compile, link};
use ai_ax_server_db_executor_step::Session;

#[derive(Default)]
pub struct Native {
        _session: Session,
        _lite: Lite,
}

impl Native {
        fn _local(&mut self, ask: &Json) -> Option<Result<Json, String>> {
                let args = ask.list();
                let pages = self._session.machine().pages();
                match args.first()?.text()? {
                        "sql" => self._lite.sql(pages, args[1].text()?, args[2].list()),
                        "read" => self._lite.read(pages, &args[1..]),
                        "open" => Some(self._lite.open()),
                        _ => None,
                }
        }
        fn _whole(&mut self, mut ask: Json) -> Json {
                let count = ask.list().last().map_or(0, |it| it.list().len());
                if ask.str("0") == "put"
                        && let Some(last) = ask.at(4)
                {
                        let pages = self._session.machine().pages();
                        *last = Json::Bytes((0..count).flat_map(|at| pages.piece(at)).collect());
                }
                ask
        }
        fn _until(&mut self, first: Json) -> Json {
                let mut ask = first;
                loop {
                        ask = match ask.list() {
                                [Json::Text(kind), Json::Bytes(bytes)] if kind == "link" => {
                                        self._session.load(&link(bytes))
                                }
                                [Json::Text(kind), Json::Bytes(bytes)] if kind == "compile" => match compile(bytes) {
                                        Ok(code) => self._session.load(&code),
                                        Err(text) => return ["fail".into(), text.into()].into(),
                                },
                                _ => match self._local(&ask) {
                                        Some(reply) => self._session.answer(reply),
                                        None => return self._whole(ask),
                                },
                        }
                }
        }
        pub fn start(&mut self, ops: &[Json]) -> Json {
                let ask = self._session.start(ops);
                self._until(ask)
        }
        pub fn answer(&mut self, reply: Result<Json, String>) -> Json {
                let ask = self._session.answer(reply);
                self._until(ask)
        }
        pub fn changes(&mut self) -> Json {
                self._session.machine().changes()
        }
}
