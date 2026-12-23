use ai_ax_server_ai_share::{Json, MUTE, Op, assemble, encode};
use alloc::vec::Vec;

type Item = ai_ax_server_ai_share::Item<Op>;

fn _reg(path: &'static str) -> Json {
        Json::Ref(path.into())
}

fn _when(left: Json, cmp: &'static str, right: impl Into<Json>, label: &'static str) -> Item {
        Item::Hop(Op::When, [left, cmp.into(), right.into()].into(), label.into())
}

fn _fail<const N: usize>(name: &'static str, text: [Json; N]) -> [Item; 3] {
        let end = Item::Hop(Op::Jump, Json::Null, "end".into());
        [end, Item::Label(name.into()), Item::Do(Op::Fail, MUTE, text.into())]
}

fn _system(text: &Json) -> Json {
        let cache = Json::map([("type", "ephemeral".into())]);
        [Json::map([("type", "text".into()), ("text", text.clone()), ("cache_control", cache)])].into()
}

fn _chat(given: &Json) -> Vec<Item> {
        let part = |key: &str| given.part(key).clone();
        let own = Json::map([("role", "user".into()), ("content", part("prompt"))]);
        let turns: Vec<Json> = given.part("messages").list().iter().cloned().chain([own]).collect();
        let head = [("model", part("model")), ("max_tokens", part("maxTokens")), ("stream", true.into())];
        let system = given.part("system").is_true().then(|| ("system", _system(given.part("system"))));
        let tools = Json::map([("type", "mcp_toolset".into()), ("mcp_server_name", part("name"))]);
        let server = Json::map([("type", "url".into()), ("url", part("url")), ("name", part("name"))]);
        let tail = [("messages", turns.into()), ("mcp_servers", [server].into()), ("tools", [tools].into())];
        let body = head.into_iter().chain([("fallbacks", "default".into())]).chain(system).chain(tail);
        let body = Json::Map(body.map(|it| (it.0.into(), it.1)).collect());
        [
                Item::Do(Op::Mint, 1, [part("path")].into()),
                _when(_reg("1"), "!=", "", "denied"),
                Item::Do(Op::Post, 0, [body, _reg("1"), part("maxTurns")].into()),
                Item::Do(Op::Write, MUTE, [_reg("0.usage"), _reg("0.stop")].into()),
        ]
        .into_iter()
        .chain(_fail("denied", ["forbidden".into()]))
        .chain([Item::Label("end".into())])
        .collect()
}

fn _exec(given: &Json) -> Vec<Item> {
        let [path, service, allow, timeout] = ["path", "service", "allow", "timeout"].map(|it| given.part(it).clone());
        [
                Item::Do(Op::Load, 1, [path.clone()].into()),
                _when(_reg("1"), "!=", Json::Null, "missing"),
                Item::Do(Op::Bound, 2, [_reg("1"), service.clone()].into()),
                _when(_reg("2"), "=", true, "unbound"),
                Item::Do(Op::Spawn, 0, [path.clone(), _reg("1"), allow, timeout].into()),
        ]
        .into_iter()
        .chain(_fail("missing", ["not found: ".into(), path.clone()]))
        .chain(_fail("unbound", ["not bound to ".into(), service, ": ".into(), path]))
        .chain([Item::Label("end".into())])
        .collect()
}

pub(crate) fn plan(given: &Json) -> Vec<u8> {
        encode(&assemble(if given.str("type") == "chat" { _chat(given) } else { _exec(given) }))
}
