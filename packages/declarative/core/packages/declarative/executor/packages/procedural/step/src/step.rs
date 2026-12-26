use ai_ax_core_share::{Code, Host, Json, MUTE, Op, Step, Text, name_of, print};
use alloc::collections::{BTreeMap, BTreeSet};
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
pub(crate) struct Node {
        _side: String,
        _writes: Vec<Json>,
        _lefts: BTreeMap<u32, usize>,
}

const _FLOOR: usize = 1 << 22;

const _USES: usize = 32;

const _DEEP: usize = 512;

const _NAMES: usize = 16;

fn _weight(value: &Json, deep: usize) -> usize {
        match value {
                _ if deep == 0 => usize::MAX,
                Json::List(items) => items.iter().map(|it| _weight(it, deep - 1)).fold(1, usize::saturating_add),
                Json::Map(items) => {
                        let one = |it: &(Text, Json)| _weight(&it.1, deep - 1).saturating_add(it.0.len());
                        items.iter().map(one).fold(1, usize::saturating_add)
                }
                Json::Text(text) | Json::Ref(text) => text.len() + 1,
                Json::Bytes(bytes) => bytes.len() + 1,
                _ => 1,
        }
}

fn _word(value: &Json) -> String {
        match value {
                Json::Text(text) => String::from(&**text),
                Json::Null => String::new(),
                Json::List(items) => items.iter().map(_word).collect(),
                value => print(value),
        }
}

fn _key(value: &Json) -> Json {
        _word(value).into()
}

fn _keys(value: &Json) -> Json {
        value.list().iter().map(_key).collect::<Vec<Json>>().into()
}

fn _is_twice(keys: &Json) -> bool {
        let mut seen = BTreeSet::new();
        !keys.list().iter().all(|it| seen.insert(_word(it)))
}

impl Node {
        pub(crate) fn settle(&mut self, side: &str) {
                self._side = side.into();
        }
        pub(crate) fn writes(&mut self) -> Json {
                core::mem::take(&mut self._writes).into()
        }
        pub(crate) fn limit(&mut self, at: u32, size: usize, regs: &Json) {
                self._lefts.insert(
                        at,
                        _USES.saturating_mul(size.saturating_add(_weight(regs, _DEEP))).saturating_add(_FLOOR),
                );
        }
        fn _write(&mut self, row: Vec<Json>) -> Step<Op> {
                self._writes.push(row.into());
                Step::Keep(MUTE, Json::Null)
        }
        fn _is_spent(&mut self, at: u32, args: &Json, reply: Option<&Json>) -> bool {
                let Some(left) = self._lefts.get_mut(&at) else { return false };
                *left = match reply {
                        Some(it) => left.saturating_add(_USES.saturating_mul(_weight(it, _DEEP))),
                        None => left.saturating_sub(_weight(args, _DEEP)),
                };
                *left == 0
        }
}

impl Host<Op> for Node {
        fn step(&mut self, at: u32, code: Code, reply: Option<Json>) -> Step<Op> {
                if self._is_spent(at, &code.args, reply.as_ref()) {
                        return Step::Fail("program too heavy".into());
                }
                if let Some(reply) = reply {
                        return Step::Keep(code.to, reply);
                }
                let name = name_of(&code.op);
                let ask = |code: Code, args: Json| Step::Ask(code, [name.into(), args].into());
                match code.op {
                        Op::If | Op::Unless | Op::Jump => Step::Hop(code),
                        Op::Say | Op::Bind => Step::Keep(code.to, code.args),
                        Op::Set => self._write([_key(code.args.part("0")), code.args.part("1").clone()].into()),
                        Op::Del => self._write([_key(&code.args)].into()),
                        Op::Hold if code.args.list().len() > _NAMES => Step::Fail("too many names".into()),
                        Op::Hold => Step::Hold(code.args),
                        Op::Free => Step::Free,
                        Op::Go if code.args.str("0") == self._side => Step::Keep(MUTE, Json::Null),
                        Op::Go => Step::Leave(code),
                        Op::Get if _is_twice(&code.args) => Step::Fail("repeated key".into()),
                        Op::Get => ask(code.clone(), _keys(&code.args)),
                        Op::Wipe => ask(code.clone(), _key(&code.args)),
                        Op::Load => ask(code.clone(), [code.args.part("0").clone(), _keys(code.args.part("1"))].into()),
                        Op::Dump => ask(code.clone(), [_keys(&code.args)].into()),
                        Op::Dev => ask(code.clone(), code.args),
                }
        }
        fn end(&mut self, at: u32) {
                self._lefts.remove(&at);
        }
}
