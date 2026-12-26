use crate::wear::{headed, rotted};
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Clone, Copy, PartialEq)]
pub enum Fault {
        None,
        Before,
        After,
        Read,
        Rot,
        Cut,
}

type Held = (String, Vec<u8>);

const _PAST: &str = "the requested range is not satisfiable";

pub struct Store {
        pub slots: [[Option<Held>; 2]; 2],
        pub fault: Fault,
        pub wait: usize,
        pub is_short: bool,
        pub is_worn: bool,
        pub gets: usize,
        pub puts: usize,
        pub bytes: usize,
        pub notes: Option<Vec<Json>>,
        _clock: usize,
}

pub fn store(is_noted: bool) -> Store {
        Store {
                slots: [[None, None], [None, None]],
                fault: Fault::None,
                wait: 0,
                is_short: false,
                is_worn: false,
                gets: 0,
                puts: 0,
                bytes: 0,
                notes: is_noted.then(Vec::new),
                _clock: 0,
        }
}

fn _at(value: Option<&Json>) -> Option<usize> {
        value.and_then(Json::num).map(|it| it as usize)
}

impl Store {
        fn _get(&mut self, ask: &Json) -> Option<Json> {
                let from = _at(ask.get("3")).unwrap_or(0);
                self.gets += 1;
                let (tag, body) = self.slots[_at(ask.get("1"))?][_at(ask.get("2"))?].as_ref()?;
                let most = if self.is_short && from == 0 { headed(body) } else { body.len() };
                let end = _at(ask.get("4")).map_or(body.len(), |it| (from + it).min(most));
                Some(body
                        .get(from..end)
                        .filter(|it| !it.is_empty())
                        .map_or(_PAST.into(), |it| [Json::word(tag), Json::Bytes(it.to_vec())].into()))
        }
        fn _put(&mut self, ask: &Json) -> Result<Json, String> {
                let [_, to, slot, tag, Json::Bytes(body)] = ask.list() else { return Err("bad put".into()) };
                let slot = &mut self.slots[_at(Some(to)).unwrap_or(0)][_at(Some(slot)).unwrap_or(0)];
                let fault = core::mem::replace(&mut self.fault, Fault::None);
                self.puts += 1;
                if fault == Fault::Before {
                        return Err("network lost before".into());
                }
                if slot.as_ref().map(|it| it.0.as_str()) != tag.text() {
                        return Ok(Json::Null);
                }
                self._clock += 1;
                self.bytes += body.len();
                let next = format!("e{}", self._clock);
                *slot = Some((next.clone(), body.clone()));
                if fault == Fault::After { Err("network lost after".into()) } else { Ok(next.into()) }
        }
        fn _note(&mut self, ask: &Json) -> Json {
                let is_late = self._clock.is_multiple_of(3);
                let Some(notes) = &mut self.notes else { return Json::Null };
                match ask.str("0") {
                        "jot" => notes.push(ask.part("1").clone()),
                        "wipe" if !is_late => notes.clear(),
                        "jots" => return Json::List(notes.clone()),
                        _ => {}
                }
                Json::Null
        }
        pub fn answer(&mut self, ask: &Json) -> Result<Json, String> {
                if ["jot", "jots", "wipe"].contains(&ask.str("0")) {
                        return Ok(self._note(ask));
                }
                if ask.get("0").and_then(Json::text) == Some("put") {
                        return self._put(ask);
                }
                let is_get = ask.str("0") == "get";
                let is_worn = is_get && [Fault::Rot, Fault::Cut].contains(&self.fault);
                let is_due = self.wait == 0 && (self.fault == Fault::Read || is_worn);
                let fault = if is_due { core::mem::replace(&mut self.fault, Fault::None) } else { Fault::None };
                self.wait = self.wait.saturating_sub(1);
                self.is_worn |= is_worn && is_due;
                if fault == Fault::Read {
                        return Err("network lost while reading".into());
                }
                if !is_get {
                        return Err(format!("unknown ask: {}", ask.str("0")));
                }
                let mut got = self._get(ask).unwrap_or_default();
                if got.text() == Some(_PAST) {
                        return Err(_PAST.into());
                }
                if let Json::List(parts) = &mut got
                        && fault != Fault::None
                        && let Some(Json::Bytes(body)) = parts.last_mut()
                        && !body.is_empty()
                {
                        rotted(body, self.gets, fault == Fault::Cut);
                }
                Ok(got)
        }
}
