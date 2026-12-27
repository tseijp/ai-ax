use crate::code::{BOTH, Code, MUTE, decode, encode};
use crate::refs::{is_so, resolve};
use ai_ax_share_engine_port_code_record::Json;
use alloc::vec::Vec;

pub enum Item<O> {
        Do(O, u8, Json),
        Hop(O, Json, Json),
        Label(Json),
}

pub struct Lane<O> {
        _codes: Vec<Code<O>>,
        _regs: Vec<(u8, Json)>,
        _pc: usize,
}

pub fn assemble<O>(items: Vec<Item<O>>) -> Vec<Code<O>> {
        let mut size = 0;
        let mut labels = Vec::new();
        for it in &items {
                match it {
                        Item::Label(label) => labels.push((label.clone(), size)),
                        _ => size += 1,
                }
        }
        let seek = |name: &Json| labels.iter().find(|it| it.0 == *name).map_or(size, |it| it.1);
        let code = |it: Item<O>| match it {
                Item::Do(op, to, args) => Some(Code { op, at: 0, to, args }),
                Item::Hop(op, args, label) => Some(Code { op, at: seek(&label), to: 0, args }),
                Item::Label(_) => None,
        };
        items.into_iter().filter_map(code).collect()
}

impl<O> Default for Lane<O> {
        fn default() -> Lane<O> {
                Lane { _codes: Vec::new(), _regs: Vec::new(), _pc: 0 }
        }
}

impl<O: Copy + TryFrom<u8> + Into<u8>> Lane<O> {
        pub fn new(bytes: &[u8]) -> Option<Lane<O>> {
                Some(Lane { _codes: decode(bytes)?, ..Lane::default() })
        }
        pub fn first(&self) -> Option<&Code<O>> {
                self._codes.first()
        }
        pub fn step(&mut self) -> Option<Code<O>> {
                let code = self._codes.get(self._pc)?;
                self._pc += 1;
                Some(Code { args: resolve(&code.args, &self._regs), ..*code })
        }
        pub fn hop(&mut self, code: &Code<O>) {
                if !is_so(&code.args) {
                        self.seek(usize::from(code.at).max(self._pc));
                }
        }
        pub fn seek(&mut self, at: usize) {
                self._pc = at;
        }
        fn _put(&mut self, to: u8, value: Json) {
                match self._regs.iter_mut().find(|it| it.0 == to) {
                        Some(it) => it.1 = value,
                        None => self._regs.push((to, value)),
                }
        }
        pub fn keep(&mut self, to: u8, value: Json) {
                if to == MUTE {
                        return;
                }
                if to >= BOTH {
                        self._put(0, value.clone());
                }
                self._put(to % BOTH, value);
        }
        pub fn back(&mut self) {
                self._pc -= 1;
        }
        pub fn rewind(&mut self) {
                (self._pc, self._regs) = (0, Vec::new());
        }
        pub fn leave(&mut self, args: &Json) -> Json {
                let is_live = |it: &(Json, Json)| args.part("1").list().contains(&it.0);
                let regs = core::mem::take(&mut self._regs).into_iter().map(|it| (Json::from(it.0), it.1));
                let regs: Vec<Json> = regs.filter(is_live).map(|it| [it.0, it.1].into()).collect();
                let (bytes, at) = (Json::Bytes(encode(&self._codes)), Json::Num(self._pc as f64));
                self.end();
                ["send".into(), args.part("0").clone(), bytes, at, regs.into()].into()
        }
        pub fn end(&mut self) -> Json {
                self._pc = self._codes.len();
                core::mem::take(&mut self._regs).into_iter().find(|it| it.0 == 0).unwrap_or_default().1
        }
}
