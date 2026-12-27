use ai_ax_core_share::{BIND, BOTH, Code, GOT, Json, MUTE, Op, SIDES, decode, name_of};
use alloc::format;
use alloc::vec::Vec;

fn _side(name: &str) -> usize {
        SIDES.iter().position(|it| *it == name).unwrap_or(0)
}

fn _ref(path: &str, gets: &Json) -> Json {
        let (reg, rest) = path.split_once('.').unwrap_or((path, ""));
        if reg == format!("{BIND}") {
                return Json::map([("$", Json::word(rest))]);
        }
        if reg == format!("{GOT}") {
                return Json::map([("$get", gets.part(rest).clone())]);
        }
        Json::map([("$reg", Json::word(path))])
}

fn _shown(value: &Json, gets: &Json) -> Json {
        match value {
                Json::Ref(path) => _ref(path, gets),
                Json::List(items) => Json::List(items.iter().map(|it| _shown(it, gets)).collect()),
                Json::Map(items) => Json::Map(items.iter().map(|it| (it.0.clone(), _shown(&it.1, gets))).collect()),
                value => value.clone(),
        }
}

pub(crate) fn explain(bytes: &[u8]) -> Option<Json> {
        let (mut side, mut gets) = (0, Json::Null);
        let mut row = |(pc, it): (usize, &Code)| {
                match it.op {
                        Op::Go => side = _side(it.args.str("0")),
                        Op::Free => side = 0,
                        Op::Get => gets = _shown(&it.args, &Json::Null),
                        _ => {}
                }
                let is_there = matches!(it.op, Op::Go | Op::Hold | Op::Dev);
                let at = if is_there { side } else { 0 };
                let to = if it.to == MUTE { -1.0 } else { f64::from(it.to % BOTH) };
                let [pc, hop, at] = [pc as f64, it.at.into(), at as f64].map(Json::Num);
                [pc, name_of(&it.op).into(), 0u8.into(), hop, to.into(), _shown(&it.args, &gets), at].into()
        };
        Some(decode(bytes)?.iter().enumerate().map(&mut row).collect::<Vec<Json>>().into())
}

pub(crate) fn cost(bytes: &[u8]) -> Option<Json> {
        let mut sides: Vec<Json> = Vec::new();
        for it in decode::<Op>(bytes)? {
                let side = it.args.part("0");
                if it.op == Op::Go && sides.last() != Some(side) {
                        sides.push(side.clone());
                }
        }
        Some(Json::Num(sides.len() as f64))
}
