use crate::open::load;
use ai_ax_server_db_compiler_pass_parse_share::{
        CHUNK, HEADER, IMAGE, Json, Op, PATCH, jump, label, make, put, raw, say, seen, when,
};
use alloc::vec::Vec;

fn _stat(to: u8) -> Json {
        put(to, Op::Stat, Json::Null)
}

fn _fill() -> Vec<Json> {
        let get = put(2, Op::Get, [0u8.into(), seen("1.image"), 0u8.into(), Json::Null]);
        let mut out =
                Vec::from([when("1.lack", ">", 0u8, "filled"), get, when("2.tag", "=", seen("1.root"), "conflict")]);
        out.extend(load(seen("1.image"), true));
        out.push(label("filled"));
        out
}

fn _aim(slot: &'static str, tag: &'static str) -> Json {
        put(3, Op::Say, [seen(slot), seen(tag)])
}

fn _sure() -> [Json; 19] {
        [
                when("1.doubt", "!=", Json::Null, "sure"),
                put(2, Op::Get, [0u8.into(), seen("1.doubt.slot"), 0u8.into(), HEADER.into()]),
                when("2.gen", "=", seen("1.doubt.gen"), "lost"),
                when("2.sum", "=", seen("1.doubt.sum"), "lost"),
                make(Op::Adopt, [seen("1.doubt.slot"), seen("2.tag")]),
                jump("again"),
                label("lost"),
                when("2.tag", "=", seen("1.doubt.tag"), "conflict"),
                make(Op::Lose, Json::Null),
                label("again"),
                _stat(1),
                when("1.dirty", ">", 0u8, "end"),
                label("sure"),
                _aim("1.other", "1.spare"),
                when("1.kind", "=", IMAGE, "same"),
                when("1.base", ">", CHUNK, "same"),
                jump("aimed"),
                label("same"),
                _aim("1.head", "1.tag"),
        ]
}

fn _clash() -> [Json; 4] {
        [jump("end"), label("conflict"), make(Op::Fail, "store conflict"), label("end")]
}

pub(crate) fn save(op: &Json) -> Vec<Json> {
        let pack = |kind: u32, base: Json| put(4, Op::Pack, [kind.into(), seen("1.gen"), base, seen("3")]);
        let mut out = Vec::from([_stat(1), when("1.dirty", ">", 0u8, "end")]);
        out.extend(_sure());
        out.extend([label("aimed"), when("1.base", ">", CHUNK, "whole"), when("1.next", "<", CHUNK, "large")]);
        out.extend([pack(PATCH, seen("1.root")), jump("put"), label("large")]);
        out.extend(op.part("light").is_true().then(|| make(Op::Fail, "store full")));
        out.push(label("whole"));
        out.extend(_fill());
        out.extend([
                pack(IMAGE, Json::Null),
                label("put"),
                put(5, Op::Put, [0u8.into(), seen("3.0"), seen("3.1")]),
                when("5", "!=", Json::Null, "conflict"),
                make(Op::Adopt, [seen("3.0"), seen("5")]),
                make(Op::Wipe, Json::Null),
        ]);
        out.extend(_clash());
        out.push(_stat(0));
        out
}

pub(crate) fn verify() -> Vec<Json> {
        let mut out = Vec::from([_stat(1)]);
        out.extend(_fill());
        out.push(raw(0, "pragma integrity_check"));
        out.extend(_clash());
        out
}

pub(crate) fn publish() -> Vec<Json> {
        let mut out = Vec::from([_stat(1)]);
        out.extend(_fill());
        out.extend([
                put(2, Op::Get, [1, 0, 0, HEADER].map(Json::from)),
                put(4, Op::Pack, [IMAGE.into(), seen("2.gen"), Json::Null, Json::Null]),
                put(5, Op::Put, [1u8.into(), 0u8.into(), seen("2.tag")]),
                when("5", "!=", Json::Null, "conflict"),
                say(seen("4")),
        ]);
        out.extend(_clash());
        out
}
