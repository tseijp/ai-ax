use ai_ax_server_db_compiler_pass_parse_share::{
        Json, META, MUTE, STYLE, STYLES, Scope, bad, cols, count, delete, is, need, node, page, pick, seen, select,
        texts, typed, update, upsert, val,
};
use ai_ax_server_db_compiler_pass_parse_turn_edit_image::{ORDER, col_put, log, spot};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn style(page: &str, row: &Json, col: &str, name: &str, value: Json) -> Json {
        let row = [Json::word(page), row.clone(), Json::word(col), Json::word(name), value].into();
        upsert(STYLE, ["page", "row", "col", "name"], row)
}

pub(crate) fn kinds(scope: &mut Scope, page: &str, styles: &[Json]) {
        for it in styles.iter().filter(|it| it.part("0") == &Json::Num(0.0)) {
                typed(scope, page, [it.str("1"), it.str("2")], it.part("3"));
        }
}

pub(crate) fn worn(scope: &mut Scope, on: &str, col: &str, image: &Json) -> Vec<Json> {
        let styles = image
                .part("2")
                .list()
                .iter()
                .map(|it| [&[it.part("0").clone(), Json::word(col)], &it.list()[1..]].concat().into());
        kinds(scope, on, &styles.collect::<Vec<Json>>());
        col_put(on, col, image)
}

pub(crate) fn heads(op: &Json) -> Result<Json, String> {
        let Json::Map(styles) = op.part("styles") else { return Ok(Vec::new().into()) };
        if styles.iter().any(|it| it.0 == ORDER || it.0.is_empty()) {
                return bad("col.add.styles");
        }
        let mut styles: Vec<_> = styles.iter().filter(|it| ![Json::Null, false.into()].contains(&it.1)).collect();
        styles.sort_by(|a, b| a.0.cmp(&b.0));
        Ok(styles
                .into_iter()
                .map(|it| {
                        [0.0.into(), Json::word(&it.0), if it.1 == true.into() { "1".into() } else { it.1.clone() }]
                                .into()
                })
                .collect::<Vec<Json>>()
                .into())
}

fn _styles(page: &str, row: &Json, col: &str, name: &str) -> Vec<Json> {
        spot(page, row, col).into_iter().chain([is("name", Json::word(name))]).collect()
}

pub fn style_seen(page: &str, row: &Json, col: &str, name: &str) -> Json {
        pick(1, select(STYLE, cols(["value"]), _styles(page, row, col, name), []))
}

pub fn row_id(page: &str, row: &Json) -> Json {
        pick(2, select(Json::word(page), cols(["_id"]), [is("_id", row.clone())], []))
}

pub fn style_put(page: &str, row: &Json, col: &str, name: &str, value: &Json) -> Json {
        if *value == Json::Null {
                return delete(STYLE, _styles(page, row, col, name));
        }
        style(page, row, col, name, value.clone())
}

pub fn style_swap(page: &str, row: &Json, [col, name]: [&str; 2], [from, to]: [&Json; 2]) -> Json {
        let by = || _styles(page, row, col, name).into_iter().chain([is("value", from.clone())]).collect::<Vec<Json>>();
        if *from == Json::Null {
                let row = [Json::word(page), row.clone(), Json::word(col), Json::word(name), to.clone()].into();
                return node("insert", MUTE, [STYLE.into(), texts(STYLES), Json::List([row].into()), true.into()]);
        }
        if *to == Json::Null {
                delete(STYLE, by())
        } else {
                update(STYLE, [["value".into(), val(to.clone())].into()], by())
        }
}

pub(crate) fn styled(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let is_row = op.str("col").is_empty() && count(op, "row", 1.0) > 0.0;
        let col = if is_row { &String::new() } else { &page.col(op.str("col"))?.name };
        let (at, name, value) = (count(op, "row", 1.0), String::from(op.str("name")), op.part("value").clone());
        if name == ORDER {
                return bad("style.name");
        }
        let row = at.into();
        let mut out = Vec::new();
        if at > 0.0 {
                out.push(row_id(&page.name, &row));
                out.push(need("2.0", format!("no row: {}", at as i64)));
        }
        out.push(style_seen(&page.name, &row, col, &name));
        out.push(style_put(&page.name, &row, col, &name, &value));
        let key = [
                "style".into(),
                Json::word(&page.name),
                row,
                Json::word(col),
                Json::word(&name),
                op.part("loose").is_true().into(),
        ];
        out.push(log(op, key, seen("1.0.0"), value.clone()));
        if at == 0.0 {
                let (on, col) = (page.name.clone(), col.clone());
                typed(scope, &on, [&col, &name], &value);
        }
        Ok(out)
}

fn _kept(key: String, value: &Json) -> Result<Json, String> {
        if key.is_empty() {
                return bad("meta.key");
        }
        let is_cut = *value == Json::Null;
        Ok(if is_cut {
                delete(META, [is("key", key)])
        } else {
                upsert(META, ["key"], [key.into(), value.clone()].into())
        })
}

pub(crate) fn meta(op: &Json) -> Result<Vec<Json>, String> {
        if op.get("key").is_some() {
                return _kept(op.str("key").into(), op.part("value")).map(|it| [it].into());
        }
        let Json::Map(patch) = op.part("patch") else { return bad("meta.key") };
        patch.iter().map(|it| _kept([op.str("under"), &it.0].concat(), &it.1)).collect()
}
