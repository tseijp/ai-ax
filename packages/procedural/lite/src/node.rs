use crate::lite::Lite;
use ai_ax_server_db::Session;
use ai_ax_share::Json;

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
                        "sql" => Some(self._lite.sql(pages, args[1].text()?, args[2].list())),
                        "read" => Some(self._lite.read(pages, &args[1..])),
                        "open" => Some(self._lite.open(pages)),
                        _ => None,
                }
        }
        fn _until(&mut self, first: Json) -> Json {
                let mut ask = first;
                while let Some(reply) = self._local(&ask) {
                        ask = self._session.answer(reply);
                }
                ask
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
