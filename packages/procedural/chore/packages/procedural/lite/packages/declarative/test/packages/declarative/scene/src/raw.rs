use crate::pick::{col_of, made, row_of};
use crate::rand::Rand;
use crate::space::Region;
use ai_ax_chore_lite_test_scene_shot::{Page, quoted};
use ai_ax_share_engine_port::Json;
use alloc::format;

const _SHUT: [&str; 13] = [
        r#"update "_meta" set "value" = 'x'"#,
        r#"insert into "_meta" values ('k1', 'x')"#,
        r#"replace into "_style" values ('Sheet', 0, 'name', 'kind', 'x')"#,
        r#"delete from "_Style""#,
        r#"update "_node" set "data" = '{}'"#,
        r#"delete from "sqlite_sequence""#,
        r#"create table "q" ("_id" integer primary key)"#,
        r#"drop table "Sheet""#,
        r#"alter table "Sheet" rename to "r""#,
        "commit",
        "vacuum",
        "pragma user_version = 1",
        r#"delete from "Sheet"; select * from "nowhere""#,
];

pub(crate) fn raw(rand: &mut Rand, region: &Region, page: Option<&Page>) -> Json {
        let (name, col) = (page.map_or("Sheet", |it| &it.name), col_of(rand, page));
        let (row, text) = (row_of(rand, page), rand.text(region.text));
        let (on, key, value) = (quoted(name, '"'), quoted(&col, '"'), quoted(&text, '\''));
        let sql = match rand.below(3) {
                0 => format!("update {on} set {key} = {value} where \"_id\" = {row}"),
                1 => format!("delete from {on} where \"_id\" = {row}; select 1 as \"one\""),
                _ => format!("insert into {on} ({key}) values ({value})"),
        };
        made("exec", [("text", sql.into())].into())
}

pub(crate) fn shut(rand: &mut Rand) -> Json {
        let sql = *rand.pick(&_SHUT).unwrap_or(&"commit");
        made("exec", [("text", sql.into())].into())
}
