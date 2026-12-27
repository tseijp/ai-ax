use crate::cut::Cut;
use crate::scan::scan;
use crate::turn::Turn;
use ai_ax_server_ai_share::{Json, print};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
pub(crate) struct Talk {
        _body: Json,
        _left: f64,
        _cut: Cut,
        _turn: Turn,
        _tools: Vec<Json>,
        _usage: [f64; 3],
}

impl Talk {
        pub(crate) fn new(body: &Json, token: &Json, left: f64) -> Talk {
                let server = body.part("mcp_servers").part("0").clone();
                let server = if token.is_true() { server.with("authorization_token", token.clone()) } else { server };
                Talk { _body: body.clone().with("mcp_servers", [server]), _left: left, ..Talk::default() }
        }
        pub(crate) fn ask(&self) -> Json {
                ["post".into(), print(&self._body).into()].into()
        }
        pub(crate) fn feed(&mut self, bytes: &[u8]) -> String {
                let turn = &mut self._turn;
                self._cut.feed(bytes).iter().filter_map(|it| scan(it)).map(|it| turn.apply(&it)).collect()
        }
        fn _next(&mut self) -> bool {
                let turn = core::mem::take(&mut self._turn);
                let said = Json::map([("role", "assistant".into()), ("content", turn.blocks.into())]);
                let messages = [self._body.part("messages").list(), &[said]].concat();
                self._body = core::mem::take(&mut self._body).with("messages", messages);
                self._tools.extend(turn.tools);
                self._usage = core::array::from_fn(|at| self._usage[at] + turn.usage[at]);
                self._left -= 1.0;
                let is_more = turn.stop == "pause_turn" && self._left > 0.0;
                self._turn.stop = turn.stop;
                is_more
        }
        pub(crate) fn settle(&mut self, reply: &Json) -> Result<Option<Json>, String> {
                if let [Json::Num(status), Json::Text(text)] = reply.list() {
                        return Err(format!("claude {}: {}", *status as i64, text.replace('\n', " ")));
                }
                if let Some(text) = self._turn.error.take() {
                        return Err(text);
                }
                if self._next() {
                        return Ok(None);
                }
                let usage: Vec<Json> = self._usage.map(Json::Num).into();
                Ok(Some(Json::map([
                        ("stop", core::mem::take(&mut self._turn.stop).into()),
                        ("tools", core::mem::take(&mut self._tools).into()),
                        ("messages", self._body.part("messages").clone()),
                        ("usage", usage.into()),
                ])))
        }
}
