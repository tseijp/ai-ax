use crate::op::run;
use crate::state::{Machine, Reply, Wait};
use ai_ax_server_db_executor_step_page::Pages;
use ai_ax_server_db_share::{Json, Lane};
use alloc::string::String;
use alloc::vec::Vec;

impl Machine {
        pub fn start(&mut self, bytes: &[u8]) -> Json {
                let lane = Lane::new(bytes);
                self.error = lane.is_none().then(|| "invalid program".into());
                self.lane = lane.unwrap_or_default();
                self.tree.views.settle();
                self._rewind();
                self._next()
        }
        fn _rewind(&mut self) {
                self.lane.rewind();
                (self.next, self.schema) = (Json::Null, None);
                self.queue.clear();
                self.notes.clear();
                self.tree.views.back();
        }
        pub(crate) fn leave(&mut self, next: Json) {
                self.is_back = core::mem::take(&mut self.is_open);
                self._rewind();
                self.lane.end();
                self.next = next;
        }
        pub fn answer(&mut self, reply: Reply) -> Json {
                match (core::mem::take(&mut self.wait), reply) {
                        (Wait::None, _) => {}
                        (Wait::Code(code), Ok(value)) => self.keep(&code, value),
                        (Wait::View(name), Ok(rows)) => self.tree.views.show(&name, rows.items()),
                        (Wait::Part(index), Ok(got)) => self._mend(index, &got),
                        (Wait::View(name), Err(text)) => {
                                self.queue.push(name);
                                self._trap(text);
                        }
                        (Wait::Code(_), Err(text)) => {
                                self.lane.back();
                                self._trap(text);
                        }
                        (Wait::Part(_), Err(text)) => self.error = Some(text),
                }
                self._next()
        }
        fn _mend(&mut self, index: usize, got: &Json) {
                let [tag, Json::Bytes(bytes)] = got.list() else { return self.error = Some("store stale".into()) };
                if !self.pages.mend(index, tag, bytes) {
                        self.error = Some("store stale".into());
                }
        }
        fn _trap(&mut self, text: String) {
                self.fault = self.pages.fault();
                if self.fault.is_none() {
                        return self.stop(text);
                }
                self.is_back = core::mem::take(&mut self.is_open);
                if self.is_back {
                        self._rewind();
                }
        }
        fn _part(&self, index: usize) -> Json {
                let (slot, from, size) = self.pages.part(index).unwrap_or_default();
                let [slot, from, size] = [slot, from, size].map(|it| Json::Num(it as f64));
                ["get".into(), 0.0.into(), slot, from, size].into()
        }
        pub(crate) fn stop(&mut self, text: String) {
                self.is_back = core::mem::take(&mut self.is_open);
                self.error = Some(text);
        }
        fn _next(&mut self) -> Json {
                loop {
                        if core::mem::take(&mut self.is_back) {
                                return ["sql".into(), "rollback".into(), Json::Null].into();
                        }
                        if let Some(text) = self.error.take() {
                                self.lane = Lane::default();
                                self.tree.undos.back();
                                self.tree.views.back();
                                return ["fail".into(), Json::word(&text)].into();
                        }
                        if let Some(index) = self.fault.take() {
                                self.wait = Wait::Part(index);
                                return self._part(index);
                        }
                        if let Some(name) = self.queue.pop() {
                                let query = self.tree.views.query(&name);
                                self.wait = Wait::View(name);
                                return query;
                        }
                        let Some(code) = self.lane.step() else { return self._done() };
                        if let Some(ask) = run(self, code) {
                                return ask;
                        }
                }
        }
        fn _done(&mut self) -> Json {
                self.tree.commit(core::mem::take(&mut self.notes));
                let made = core::mem::take(&mut self.lane).end();
                let next = core::mem::take(&mut self.next);
                if next != Json::Null {
                        return ["next".into(), next].into();
                }
                ["done".into(), made].into()
        }
        pub fn schema(&mut self) -> Option<Json> {
                self.schema.take()
        }
        pub fn windows(&self) -> Vec<Json> {
                self.tree.views.tracked().values().cloned().collect()
        }
        pub fn changes(&mut self) -> Json {
                self.tree.views.take()
        }
        pub fn moves(&mut self) -> Json {
                core::mem::take(&mut self.tree.moves).into()
        }
        pub fn pages(&mut self) -> &mut Pages {
                &mut self.pages
        }
}
