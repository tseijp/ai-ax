use crate::state::Machine;
use ai_ax_server_db_share::{Code, Json, Op};
use alloc::vec::Vec;

pub(crate) fn at(value: Option<&Json>) -> Option<usize> {
        value.and_then(Json::num).map(|it| it as usize)
}

fn _name(op: Op) -> Option<&'static str> {
        match op {
                Op::Sql | Op::Schema | Op::Begin | Op::Commit => Some("sql"),
                Op::Read => Some("read"),
                Op::Open => Some("open"),
                Op::Get => Some("get"),
                Op::Put => Some("put"),
                Op::Jot => Some("jot"),
                Op::Jots => Some("jots"),
                Op::Wipe => Some("wipe"),
                _ => None,
        }
}

pub(crate) fn ask(it: &mut Machine, code: &mut Code) -> Option<Json> {
        if code.op == Op::Ask {
                return Some(core::mem::take(&mut code.args));
        }
        let mut out = Vec::from([_name(code.op)?.into()]);
        if code.op == Op::Jot {
                return it.pages.jot().map(|it| ["jot".into(), Json::Bytes(it)].into());
        }
        let args = core::mem::take(&mut code.args);
        if code.op == Op::Get {
                code.args = args.clone();
        }
        out.extend(args.items());
        out.extend((code.op == Op::Put).then(|| Json::Bytes(it.pages.object())));
        Some(Json::List(out))
}

impl Machine {
        pub(crate) fn keep(&mut self, code: &Code, value: Json) {
                match code.op {
                        Op::Schema => self.schema = Some(value),
                        Op::Begin | Op::Commit => self.is_open = code.op == Op::Begin,
                        _ => {
                                let value = self._landed(code, value);
                                self.lane.keep(code.to, value);
                        }
                }
        }
        fn _landed(&mut self, code: &Code, value: Json) -> Json {
                if code.op == Op::Jots {
                        let is_whole = self.pages.replay(&value);
                        self.tree.undos.load(&self.pages.tail());
                        return is_whole.into();
                }
                let [store, slot, from, _] = code.args.list() else { return value };
                if code.op != Op::Get {
                        return value;
                }
                let own = at(Some(slot)).filter(|_| *store == 0u8.into());
                let mut got = value.items().into_iter();
                let (tag, bytes) = (got.next().unwrap_or_default(), got.next());
                let bytes = if let Some(Json::Bytes(bytes)) = bytes { bytes } else { Vec::new() };
                self.pages.got(own, at(Some(from)).unwrap_or(0), tag, bytes)
        }
}
