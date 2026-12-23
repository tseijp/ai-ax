use crate::book::{Book, Page, Row};
use crate::edit::num;
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn query(sql: &str) -> Json {
        Json::map([("type", "query".into()), ("text", Json::word(sql))])
}

fn _num(value: u32) -> Json {
        f64::from(value).into()
}

fn _maybe(value: Option<&String>) -> Json {
        value.map_or(Json::Null, |it| Json::word(&it))
}

fn _cells(num: u32, row: &Row, cols: &[u32]) -> Json {
        Json::List([_num(num)].into_iter().chain(cols.iter().map(|it| _maybe(row.cells.get(it)))).collect())
}

fn _styles(page: &Page) -> Vec<Json> {
        let line = |num: u32, key: &(u32, String), value: &String| {
                [
                        Json::word(&page.name),
                        _num(num),
                        Json::word(page.name_of(key.0)),
                        Json::word(&key.1),
                        Json::word(&value),
                ]
                .into()
        };
        let heads = page.heads.iter().map(|it| line(0, it.0, it.1));
        heads.chain(page.rows.iter().flat_map(|(num, row)| row.styles.iter().map(move |it| line(*num, it.0, it.1))))
                .collect()
}

fn _marks(page: &Page, nums: Option<&[u32]>) -> Vec<Json> {
        let mut out = Vec::new();
        for (num, row) in page.rows.iter().filter(|it| nums.is_none_or(|all| all.contains(it.0))) {
                for (col, marks) in &row.marks {
                        for it in marks {
                                let key = [_num(*num), Json::word(page.name_of(*col)), _num(it.0), _num(it.1)];
                                out.push(Json::List(
                                        key.into_iter().chain([Json::word(&it.2), Json::word(&it.3)]).collect(),
                                ));
                        }
                }
        }
        out
}

pub(crate) fn dumps(book: &Book) -> Vec<(Json, Vec<Json>)> {
        let quote = |name: &str| format!("\"{}\"", name.replace('"', "\"\""));
        let mut out = Vec::new();
        for page in &book.pages {
                let names: Vec<String> = page.cols.iter().map(|it| format!(", {}", quote(&it.1))).collect();
                let cols: Vec<u32> = page.cols.iter().map(|it| it.0).collect();
                let sql = format!("select \"_id\"{} from {} order by \"_id\"", names.concat(), quote(&page.name));
                out.push((query(&sql), page.rows.iter().map(|(num, row)| _cells(*num, row, &cols)).collect()));
        }
        let marks = book.pages.iter().flat_map(|page| _marks(page, None)).collect();
        let meta = book.meta.iter().map(|it| [Json::word(&it.0), Json::word(&it.1)].into()).collect();
        out.push((
                query("select * from \"_style\" where \"name\" <> 'order'"),
                book.pages.iter().flat_map(_styles).collect(),
        ));
        out.push((query("select \"row\", \"col\", \"start\", \"stop\", \"name\", \"value\" from \"_mark\""), marks));
        out.push((query("select * from \"_meta\""), meta));
        out
}

fn _has(row: &Row, cols: &[u32], find: &str) -> bool {
        let is_in = |it: &String| it.to_ascii_lowercase().contains(find);
        cols.iter().any(|col| row.cells.get(col).is_some_and(is_in))
}

fn _known(page: &Page, op: &Json, key: &str) -> Vec<u32> {
        op.part(key).list().iter().filter_map(|it| page.col(it.text()?)).collect()
}

pub(crate) fn window(book: &Book, op: &Json) -> Option<Vec<(&'static str, Vec<Json>)>> {
        let page = &book.pages[book.at(op.str("page"))?];
        let is_shown = |col: &&u32| page.heads.get(&(**col, "kind".into())).is_none_or(|it| it != "hidden");
        let first = op.get("first").and_then(Json::num).unwrap_or(64.0) as usize;
        let cols: Vec<u32> = page.order.iter().filter(is_shown).take(first).copied().collect();
        let (find, scan) = (op.str("search").to_ascii_lowercase(), _known(page, op, "scan"));
        let mut rows: Vec<(u32, &Row)> = page.rows.iter().map(|it| (*it.0, it.1)).collect();
        let (by, is_desc) = (page.col(op.str("by")), op.get("desc").is_some_and(Json::is_true));
        let is_sorted = by.is_some() || is_desc;
        let [top, skip] = if is_sorted { [0, num(op, "skip")] } else { [num(op, "top"), 0] };
        rows.retain(|it| it.0 >= top && (find.is_empty() || _has(it.1, &scan, &find)));
        let below = page.col(op.part("below").str("0")).map(|it| (it, op.part("below").str("1")));
        rows.retain(|it| below.is_none_or(|on| it.1.cells.get(&on.0).is_some_and(|it| it.as_str() < on.1)));
        let key = |row: &Row| by.and_then(|it| row.cells.get(&it).cloned());
        rows.sort_by(
                |left, right| if is_desc { key(right.1).cmp(&key(left.1)) } else { key(left.1).cmp(&key(right.1)) },
        );
        if by.is_none() && is_desc {
                rows.reverse();
        }
        let rows: Vec<(u32, &Row)> =
                rows.into_iter().skip(skip as usize).take(num(op, "size") as usize).collect();
        let nums: Vec<u32> = rows.iter().map(|it| it.0).collect();
        let head = ["_id"].into_iter().chain(cols.iter().map(|it| page.name_of(*it))).map(Json::word).collect();
        let listed = page.order.iter().map(|it| {
                let style = |(name, other): (&str, &str)| {
                        Json::word(page.heads.get(&(*it, name.into())).map_or(other, |it| it.as_str()))
                };
                [Json::word(page.name_of(*it)), style(("width", "4")), style(("kind", "text"))].into()
        });
        Some(Vec::from([
                (
                        "rows",
                        [Json::List(head)].into_iter().chain(rows.iter().map(|it| _cells(it.0, it.1, &cols))).collect(),
                ),
                ("cols", listed.collect()),
                ("marks", _marks(page, Some(&nums))),
                ("last", [[page.rows.keys().max().map_or(Json::Null, |it| _num(*it))].into()].into()),
        ]))
}
