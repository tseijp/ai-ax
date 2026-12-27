use ai_ax_chore_lite_native::{Native, compile};
use ai_ax_share_engine_port::{Json, join};
use std::hint::black_box;
use std::time::Instant;

type Slots = [Option<(String, Vec<u8>)>; 2];

fn _op(items: &[(&'static str, Json)]) -> Json {
        Json::Map(items.iter().map(|it| (it.0.into(), it.1.clone())).collect())
}

fn _cell(at: usize) -> Json {
        let mark = [0.0.into(), 3.0.into(), "bold".into(), "1".into()].into();
        _op(&[
                ("type", "cell".into()),
                ("id", "u".into()),
                ("page", "Sheet".into()),
                ("row", Json::Num((1 + at % 100) as f64)),
                ("col", "a".into()),
                ("text", format!("text {at}").into()),
                ("marks", [mark].into()),
        ])
}

fn _run(node: &mut Native, slots: &mut Slots, op: Json) -> Json {
        let mut ask = node.start(&[op]);
        loop {
                let num = |at: usize| ask.list().get(at).and_then(Json::num).map(|it| it as usize);
                let slot = num(2).unwrap_or(0);
                let reply = match ask.list()[0].text().unwrap() {
                        "done" => return node.changes(),
                        "fail" => panic!("{ask:?}"),
                        "get" => slots[slot].as_ref().map_or(Json::Null, |it| {
                                let from = num(3).unwrap();
                                let end = num(4).map_or(it.1.len(), |size| (from + size).min(it.1.len()));
                                [Json::word(&it.0), Json::Bytes(it.1[from..end].to_vec())].into()
                        }),
                        "put" => {
                                let Json::Bytes(body) = &ask.list()[4] else { panic!() };
                                let tag = format!(
                                        "e{}",
                                        slots[slot].as_ref().map_or(0, |it| it.0[1..].parse::<u32>().unwrap()) + 1
                                );
                                slots[slot] = Some((tag.clone(), body.clone()));
                                tag.into()
                        }
                        _ => Json::Null,
                };
                ask = node.answer(Ok(reply));
        }
}

fn _time(name: &str, count: usize, mut each: impl FnMut(usize)) {
        (0..count.min(200)).for_each(&mut each);
        let start = Instant::now();
        (0..count).for_each(&mut each);
        println!("{name:10} {:.2} us", start.elapsed().as_secs_f64() * 1e6 / count as f64);
}

fn main() {
        let schema: Json = ["a", "b", "c"]
                .map(|it| Json::from(["Sheet".into(), it.into(), Json::Null, Json::Null, Json::Null]))
                .into();
        let ops: Vec<Json> = (0..1000).map(_cell).collect();
        _time("compile", 20000, |at| _ = black_box(compile(&join(&[&schema, &ops[at % 1000]]))));
        let (mut node, mut slots): (Native, Slots) = (Native::default(), [None, None]);
        let query = || _op(&[("type", "query".into()), ("text", "select count(*) from \"Sheet\"".into())]);
        let plain = |kind: &'static str| _op(&[("type", kind.into())]);
        let row = |at: usize| {
                [format!("name {at}"), format!("value {}", at * 7), format!("lorem ipsum dolor sit amet {at}")]
                        .map(Json::from)
                        .into()
        };
        _run(&mut node, &mut slots, plain("open"));
        _run(
                &mut node,
                &mut slots,
                _op(&[
                        ("type", "import".into()),
                        ("page", "Sheet".into()),
                        ("names", ["a", "b", "c"].map(Json::from).into()),
                        ("rows", Json::List((0..5000).map(row).collect())),
                ]),
        );
        _time("cell", 1000, |at| _ = _run(&mut node, &mut slots, _cell(at)));
        _run(
                &mut node,
                &mut slots,
                _op(&[
                        ("type", "window".into()),
                        ("id", "w".into()),
                        ("page", "Sheet".into()),
                        ("top", 1.0.into()),
                        ("size", 64.0.into()),
                ]),
        );
        _time("cell+view", 1000, |at| _ = _run(&mut node, &mut slots, _cell(at)));
        _time("save", 100, |at| {
                _run(&mut node, &mut slots, _cell(at + 7777));
                _run(&mut node, &mut slots, plain("save"));
        });
        _time("open", 100, |_| {
                let mut next = Native::default();
                _run(&mut next, &mut slots, plain("open"));
                _run(&mut next, &mut slots, query());
        });
        println!("object {}", slots[0].as_ref().map_or(0, |it| it.1.len()));
}
