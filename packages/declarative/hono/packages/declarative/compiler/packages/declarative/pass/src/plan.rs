use crate::parse::{AUTH_PATH, Route};
use ai_ax_hono_share::{Item, Json, MUTE, Op};
use alloc::vec::Vec;

const _SUB: u8 = 1;

const _PATH: u8 = 2;

const _ROOM: u8 = 3;

const _OPEN: u8 = 4;

fn _reg(at: &'static str) -> Json {
        Json::Ref(at.into())
}

fn _do<const N: usize>(op: Op, to: u8, args: [Json; N]) -> Item {
        Item::Do(op, to, args.into())
}

fn _so(at: &'static str, label: &'static str) -> Item {
        Item::Hop(Op::When, [_reg(at), "?".into(), Json::Null].into(), label.into())
}

fn _jump(label: &'static str) -> Item {
        Item::Hop(Op::Jump, Json::Null, label.into())
}

fn _refused(label: &'static str, text: &'static str, status: f64) -> [Item; 3] {
        [_jump("end"), Item::Label(label.into()), _do(Op::Reply, 0, [text.into(), status.into()])]
}

fn _known() -> [Item; 2] {
        [_do(Op::Sub, _SUB, []), _so("1", "unknown")]
}

fn _guard(route: &Route) -> Vec<Item> {
        if !route.is_open {
                return _known().into();
        }
        let [sub, so] = _known();
        [
                _do(Op::Open, _OPEN, []),
                _so("4", "ask"),
                _jump("in"),
                Item::Label("ask".into()),
                sub,
                so,
                Item::Label("in".into()),
        ]
        .into()
}

fn _owned(route: &Route) -> [Item; 2] {
        let own = _do(Op::Own, _ROOM, [_reg("1"), _reg("2")]);
        [if route.is_owned { own } else { Item::Do(Op::Say, _ROOM, _reg("1")) }, _so("3", "denied")]
}

fn _granted(route: &Route) -> Vec<Item> {
        let split = [("1", _SUB), ("2", _PATH)]
                .map(|it| Item::Do(Op::Say, it.1, _reg(if it.0 == "1" { "0.sub" } else { "0.path" })));
        let head = [_do(Op::Grant, 0, [])].into_iter().chain(split).chain([_so("1", "unknown")]);
        head.chain(_owned(route)).chain([_do(Op::Mcp, 0, [_reg("3")])]).collect()
}

fn _lost() -> Vec<Item> {
        [_do(Op::Reply, 0, ["Not Found".into(), 404.0.into()])].into()
}

fn _party(route: &Route) -> Vec<Item> {
        let Some(room) = &route.room else { return _lost() };
        let path = Item::Do(Op::Say, _PATH, room.clone().into());
        [path].into_iter().chain(_owned(route)).chain([_do(Op::Party, 0, [_reg("3")])]).collect()
}

pub(crate) fn plan(route: &Route) -> Vec<Item> {
        let hook = || [_do(Op::Hook, 0, [Json::Num(route.hook as f64)])];
        let known = |rest: Vec<Item>| _known().into_iter().chain(rest).collect::<Vec<Item>>();
        let main = match route.kind {
                "lost" => _lost(),
                "auth" | "asset" => [_do(Op::Pass, MUTE, [])].into(),
                "mcp" => _granted(route),
                "hook.open" => hook().into(),
                "hook" => known(hook().into()),
                "party" => known(_party(route)),
                _ => _guard(route).into_iter().chain([_do(Op::Pass, MUTE, [])]).collect(),
        };
        let is_page = route.is_page && route.kind != "mcp";
        let mut unknown = _refused("unknown", "Unauthorized", 401.0);
        if is_page {
                unknown[2] = _do(Op::Login, 0, [AUTH_PATH.into()]);
        }
        let is_used = |name: &'static str| {
                main.iter().any(|it| matches!(it, Item::Hop(_, _, label) if *label == name.into()))
        };
        let [is_known, is_owned] = [!is_used("unknown"), !is_used("denied")];
        let tail = unknown.into_iter().filter(|_| !is_known);
        let denied = _refused("denied", "Forbidden", 403.0).into_iter().filter(|_| !is_owned);
        let tail: Vec<Item> = tail.chain(denied).collect();
        [_do(Op::Init, MUTE, [])].into_iter().chain(main).chain(tail).chain([Item::Label("end".into())]).collect()
}
