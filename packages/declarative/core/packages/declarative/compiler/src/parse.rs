use ai_ax_core_share::{GOT, Item, Json, Op};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _CMPS: [&str; 6] = ["=", "!=", ">", "<", ">=", "<="];

type Shape = (&'static str, Op, fn(&Json) -> bool);

const _SHAPES: [Shape; 10] = [
        ("say", Op::Say, |_| true),
        ("set", Op::Set, |it| it.list().len() == 2 && _is_key(&it.list()[0])),
        ("del", Op::Del, _is_key),
        ("wipe", Op::Wipe, _is_key),
        ("dev", Op::Dev, |it| it.list().len() == 2 && it.list()[0].text().is_some()),
        ("unless", Op::Unless, |it| *it == Json::Null),
        ("dump", Op::Dump, |it| _is_ref(it) || matches!(it, Json::List(items) if items.iter().all(_is_key))),
        ("load", Op::Load, |_| true),
        ("if", Op::If, _is_cond),
        ("jump", Op::Jump, |it| *it == Json::Null),
];

fn _is_ref(value: &Json) -> bool {
        matches!(value, Json::Map(items) if items.len() == 1 && items[0].0.starts_with('$'))
}

fn _is_key(value: &Json) -> bool {
        value.text().is_some() || _is_ref(value) || !value.list().is_empty()
}

fn _is_cond(value: &Json) -> bool {
        value.list().len() == 3 && value.list()[1].text().is_some_and(|it| _CMPS.contains(&it))
}

fn _to(value: &Json, at: usize) -> Result<u8, String> {
        let to = value.num().unwrap_or(0.0);
        let is_fit = (0.0..f64::from(GOT)).contains(&to) || to == f64::from(u8::MAX);
        if is_fit { Ok(to as u8) } else { Err(format!("invalid register at {at}")) }
}

fn _item(at: usize, row: &Json) -> Result<Item, String> {
        let [name, args, to, label] = ["0", "1", "2", "3"].map(|it| row.part(it));
        if name.text() == Some("label") {
                return Ok(Item::Label(args.clone()));
        }
        let found = _SHAPES.iter().find(|it| Some(it.0) == name.text());
        let Some((name, op, is_fit)) = found else { return Err(format!("unknown opcode at {at}")) };
        if !is_fit(args) {
                return Err(format!("invalid {name} at {at}"));
        }
        if *label != Json::Null {
                return Ok(Item::Hop(*op, args.clone(), label.clone()));
        }
        Ok(Item::Do(*op, _to(to, at)?, args.clone()))
}

fn _is_aimed(items: &[Item], label: &Json) -> bool {
        items.iter().any(|it| matches!(it, Item::Label(name) if name == label))
}

pub(crate) fn parse(items: &Json) -> Result<Vec<Item>, String> {
        let items = items.list().iter().enumerate().map(|it| _item(it.0, it.1)).collect::<Result<Vec<_>, _>>()?;
        for it in &items {
                match it {
                        Item::Hop(_, _, label) if !_is_aimed(&items, label) => {
                                return Err(format!("unknown label: {}", label.text().unwrap_or("")));
                        }
                        _ => {}
                }
        }
        Ok(items)
}
