use crate::book::{Book, Page, Row};
use crate::pick::{col_of, page_of, row_of};
use crate::rand::Rand;
use crate::space::Region;
use crate::story::made;
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _SHUT: [&str; 15] = [
        "",
        " \n",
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

fn _quoted(name: &str, mark: char) -> String {
        format!("{mark}{}{mark}", name.replace(mark, &format!("{mark}{mark}")))
}

pub(crate) fn raw_of(rand: &mut Rand, region: &Region, book: &Book) -> Json {
        let act = rand.weigh(&[(4, "set"), (3, "cut"), (3, "add"), (2, "shut")]);
        let page = page_of(rand, book);
        let (name, col) = (page.map_or("Sheet", |it| &it.name), col_of(rand, page));
        let (row, text) = (row_of(rand, page), rand.text(region.text));
        let (on, value) = (_quoted(name, '"'), _quoted(&text, '\''));
        let key = _quoted(if col == "none" { "zzz" } else { &col }, '"');
        let sql = match act {
                "set" => format!("update {on} set {key} = {value} where \"_id\" = {row}"),
                "cut" => format!("delete from {on} where \"_id\" = {row}; select 1 as \"one\""),
                "add" => format!("insert into {on} ({key}) values ({value})"),
                _ => _SHUT[rand.below(_SHUT.len())].into(),
        };
        let more = [("act", act.into()), ("page", Json::word(name)), ("row", row.into()), ("col", col.into())];
        made("exec", [("text", sql.into()), ("value", text.into())].into_iter().chain(more).collect())
}

fn _changed(page: &mut Page, op: &Json, uid: u32) -> Option<()> {
        let (row, col) = (op.part("row").num()? as u32, page.col(op.str("col")));
        match op.str("act") {
                "set" => {
                        let (col, value) = (col?, String::from(op.str("value")));
                        page.rows.get_mut(&row).into_iter().for_each(|it| _ = it.cells.insert(col, value.clone()));
                }
                "cut" => _ = page.rows.remove(&row),
                "add" => _ = page.add(Row { uid, cells: [(col?, op.str("value").into())].into(), ..Row::default() }),
                _ => return None,
        }
        Some(())
}

pub(crate) fn raw(book: &mut Book, op: &Json) -> Option<Json> {
        let (uid, at) = (book.id(), book.at(op.str("page"))?);
        _changed(&mut book.pages[at], op, uid)?;
        let one = || [["one".into()].into(), [1.0.into()].into()].into();
        Some(if op.str("act") == "cut" { one() } else { [Json::List(Vec::new())].into() })
}
