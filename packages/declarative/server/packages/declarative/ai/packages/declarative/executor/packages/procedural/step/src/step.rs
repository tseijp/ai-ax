use crate::talk::Talk;
use ai_ax_server_ai_share::{Code, Host, Json, Op, PRAGMA, Step};
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;

#[derive(Default)]
pub(crate) struct Talks {
        _talks: BTreeMap<u32, Talk>,
}

const _SEED: u64 = 0xcbf2_9ce4_8422_2325;

const _PRIME: u64 = 0x0100_0000_01b3;

fn _hash(text: &str) -> u64 {
        text.bytes().fold(_SEED, |hash, it| (hash ^ u64::from(it)).wrapping_mul(_PRIME))
}

fn _is_bound(source: &str, service: &str) -> bool {
        source.lines().any(|it| it.trim().strip_prefix(PRAGMA).and_then(|it| it.strip_prefix(' ')) == Some(service))
}

fn _spawn(args: &Json) -> Json {
        let text = |at: usize| args.list().get(at).and_then(Json::text).unwrap_or("");
        let key = format!("{}:{}:{:016x}", text(0), text(1).len(), _hash(text(1)));
        [&["spawn".into(), key.into()], args.span(1, usize::MAX)].concat().into()
}

fn _usage(usage: &Json, stop: &Json) -> Json {
        let [input, read, output] = ["0", "1", "2"].map(|it| usage.part(it).num().unwrap_or(0.0) as u64);
        let stop = stop.text().unwrap_or("");
        format!("\n[usage] input {input} (cache {read}) / output {output} tokens ({stop})\n").into()
}

fn _joined(args: &Json) -> String {
        args.list().iter().filter_map(Json::text).collect()
}

impl Talks {
        pub(crate) fn feed(&mut self, at: u32, bytes: &[u8]) -> Json {
                self._talks.get_mut(&at).map_or(Json::Null, |it| it.feed(bytes).into())
        }
        fn _posted(&mut self, at: u32, code: Code, reply: Option<Json>) -> Step<Op> {
                let args = code.args.list();
                let [body, token, left] = args else { return Step::Fail("invalid program".into()) };
                let talk = self._talks.entry(at).or_insert_with(|| Talk::new(body, token, left.num().unwrap_or(1.0)));
                match reply.map(|it| talk.settle(&it)) {
                        None | Some(Ok(None)) => Step::Ask(Code { args: code.args.clone(), ..code }, talk.ask()),
                        Some(Ok(Some(made))) => Step::Keep(code.to, made),
                        Some(Err(text)) => Step::Fail(text),
                }
        }
}

impl Host<Op> for Talks {
        fn step(&mut self, at: u32, code: Code, reply: Option<Json>) -> Step<Op> {
                let part = |at: usize| code.args.list().get(at).cloned().unwrap_or_default();
                match (code.op, reply) {
                        (Op::When | Op::Jump, _) => Step::Hop(code),
                        (Op::Post, reply) => self._posted(at, code, reply),
                        (Op::Mint, None) => Step::Ask(code.clone(), ["mint".into(), part(0)].into()),
                        (Op::Write, None) => {
                                Step::Ask(code.clone(), ["write".into(), _usage(&part(0), &part(1))].into())
                        }
                        (Op::Load, None) => Step::Ask(code.clone(), ["read".into(), part(0)].into()),
                        (Op::Spawn, None) => Step::Ask(code.clone(), _spawn(&code.args)),
                        (Op::Bound, _) => {
                                let is_bound = _is_bound(part(0).text().unwrap_or(""), part(1).text().unwrap_or(""));
                                Step::Keep(code.to, is_bound.into())
                        }
                        (Op::Fail, _) => Step::Fail(_joined(&code.args)),
                        (Op::Say, _) => Step::Keep(code.to, code.args),
                        (_, Some(reply)) => Step::Keep(code.to, reply),
                }
        }
        fn end(&mut self, at: u32) {
                self._talks.remove(&at);
        }
}
