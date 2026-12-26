use ai_ax_server_db_compiler_pass_parse_share::{
        CHUNK, IMAGE, Json, MUTE, Op, PAGE, PATCH, jump, label, make, need, put, raw, seen, when,
};
use alloc::vec::Vec;

const _FIRST: u32 = CHUNK * PAGE;

const _BOOT: [&str; 6] = [
        "pragma page_size = 4096",
        "pragma journal_mode = memory",
        "pragma temp_store = memory",
        "pragma max_page_count = 8192",
        "pragma foreign_keys = off",
        "pragma cache_spill = off",
];

const _TABLES: [&str; 3] = [
        r#"create table if not exists "_style" ("page" text collate nocase not null, "row" integer not null, "col" text collate nocase not null, "name" text not null, "value" text not null, primary key ("page", "row", "col", "name")) without rowid"#,
        r#"create table if not exists "_mark" ("page" text collate nocase not null, "row" integer not null, "col" text collate nocase not null, "start" integer not null, "stop" integer not null, "name" text not null, "value" text not null, primary key ("page", "row", "col", "start", "name")) without rowid"#,
        r#"create table if not exists "_meta" ("key" text not null primary key, "value" text not null) without rowid"#,
];

pub(crate) fn load(slot: impl Into<Json>, is_fill: bool) -> [Json; 2] {
        [put(9, Op::Load, [slot.into(), is_fill.into()]), need("9", "store corrupt")]
}

fn _from([top, low]: [(&str, u8); 2], [image, whole]: [&'static str; 2]) -> Vec<Json> {
        let path = |it: (&str, u8), key: &str| [it.0, key].join(".");
        let mut out = Vec::from([
                when(path(top, "kind"), "=", PATCH, image),
                when(path(low, "kind"), "=", IMAGE, "diverged"),
                when(path(top, "base"), "=", seen(path(low, "tag")), "diverged"),
        ]);
        out.extend(load(low.1, false));
        out.extend([
                when(path(top, "size"), ">", _FIRST, whole),
                put(8, Op::Get, [0u8.into(), top.1.into(), _FIRST.into(), Json::Null]),
                need("8", "store stale"),
                label(whole),
                put(8, Op::Patch, top.1),
                need("8", "store corrupt"),
                jump("ready"),
                label(image),
        ]);
        out.extend(load(top.1, false));
        out.push(jump("ready"));
        out
}

pub(crate) fn open() -> Vec<Json> {
        let get = |to: u8, slot: u32| put(to, Op::Get, [0, slot, 0, _FIRST].map(Json::from));
        let mut out = Vec::from([
                get(1, 0),
                when("1.tag", "!=", Json::Null, "empty"),
                need("1.kind", "store corrupt"),
                when("1.kind", "=", IMAGE, "both"),
                when("1.pages", ">", CHUNK, "first"),
                label("both"),
                get(2, 1),
                when("2.tag", "!=", Json::Null, "first"),
                need("2.kind", "store corrupt"),
                when("2.gen", ">", seen("1.gen"), "first"),
        ]);
        out.extend(_from([("2", 1), ("1", 0)], ["second image", "second whole"]));
        out.push(label("first"));
        out.extend(_from([("1", 0), ("2", 1)], ["first image", "first whole"]));
        out.extend([label("diverged"), make(Op::Fail, "store diverged"), label("empty")]);
        out.extend([
                make(Op::Load, Json::Null),
                label("ready"),
                make(Op::Jots, Json::Null),
                make(Op::Open, Json::Null),
        ]);
        out.extend(_BOOT.iter().chain(&_TABLES).map(|it| raw(MUTE, *it)));
        out.push(make(Op::Schema, Json::Null));
        out
}
