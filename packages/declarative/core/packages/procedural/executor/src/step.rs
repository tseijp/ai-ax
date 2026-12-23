use ai_ax_core_share::{Code, Host, Json, MUTE, Op, Step, name_of, print};
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
pub struct Node {
        _side: String,
        _writes: Vec<Json>,
}

fn _word(value: &Json) -> String {
        match value {
                Json::Text(text) => text.clone().into_owned(),
                Json::Null => String::new(),
                Json::List(items) => items.iter().map(_word).collect(),
                value => print(value),
        }
}

fn _key(value: &Json) -> Json {
        _word(value).into()
}

impl Node {
        pub fn settle(&mut self, side: &str) {
                self._side = side.into();
        }
        pub fn writes(&mut self) -> Json {
                core::mem::take(&mut self._writes).into()
        }
        fn _write(&mut self, row: Vec<Json>) -> Step<Op> {
                self._writes.push(row.into());
                Step::Keep(MUTE, Json::Null)
        }
}

impl Host<Op> for Node {
        fn step(&mut self, _: u32, code: Code, reply: Option<Json>) -> Step<Op> {
                if let Some(reply) = reply {
                        return Step::Keep(code.to, reply);
                }
                let name = name_of(&code.op);
                let ask = |code: Code, args: Json| Step::Ask(code, [name.into(), args].into());
                match code.op {
                        Op::If | Op::Unless | Op::Jump => Step::Hop(code),
                        Op::Say | Op::Bind => Step::Keep(code.to, code.args),
                        Op::Set => self._write([_key(&code.args.list()[0]), code.args.list()[1].clone()].into()),
                        Op::Del => self._write([_key(&code.args)].into()),
                        Op::Hold => Step::Hold(code.args),
                        Op::Free => Step::Free,
                        Op::Go if code.args.str("0") == self._side => Step::Keep(MUTE, Json::Null),
                        Op::Go => Step::Leave(code),
                        Op::Get => ask(code.clone(), code.args.list().iter().map(_key).collect::<Vec<Json>>().into()),
                        Op::Wipe => ask(code.clone(), _key(&code.args)),
                        Op::Dev | Op::Dump | Op::Load => ask(code.clone(), code.args),
                }
        }
}
