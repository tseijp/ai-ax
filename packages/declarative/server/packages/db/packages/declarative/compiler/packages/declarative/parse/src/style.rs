use crate::cell::{log, spot};
use crate::field::{bad, count};
use crate::make::{META, STYLE, cols, delete, is, need, pick, seen, select, style, upsert};
use crate::scope::{Scope, page, typed};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn styles(page: &str, row: &Json, col: &str, name: &str) -> Vec<Json> {
        spot(page, row, col).into_iter().chain([is("name", Json::word(name))]).collect()
}

pub(crate) fn style_seen(page: &str, row: &Json, col: &str, name: &str) -> Json {
        pick(1, select(STYLE, cols(["value"]), styles(page, row, col, name), []))
}

pub(crate) fn row_id(page: &str, row: &Json) -> Json {
        pick(2, select(Json::word(page), cols(["_id"]), [is("_id", row.clone())], []))
}

pub(crate) fn style_put(page: &str, row: &Json, col: &str, name: &str, value: &Json) -> Json {
        if *value == Json::Null {
                return delete(STYLE, styles(page, row, col, name));
        }
        style(page, row, col, name, value.clone())
}

pub(crate) fn styled(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let col = &page.col(op.str("col"))?.name;
        let (at, name, value) = (count(op, "row", 1.0), String::from(op.str("name")), op.part("value").clone());
        if name == "order" {
                return bad("style.name");
        }
        let row = at.into();
        let mut out = Vec::new();
        if at > 0.0 {
                out.push(row_id(&page.name, &row));
                out.push(need("2.0", format!("no row: {at}")));
        }
        out.push(style_seen(&page.name, &row, col, &name));
        out.push(style_put(&page.name, &row, col, &name, &value));
        let key = ["style".into(), Json::word(&page.name), row, Json::word(col), Json::word(&name)];
        out.push(log(op, key, seen("1.0.0"), value.clone()));
        if at == 0.0 && name == "kind" {
                let (on, col) = (page.name.clone(), col.clone());
                typed(scope, &on, &col, value);
        }
        Ok(out)
}

fn _kept(key: String, value: &Json) -> Result<Json, String> {
        if key.is_empty() {
                return bad("meta.key");
        }
        let is_cut = *value == Json::Null;
        Ok(if is_cut { delete(META, [is("key", key)]) } else { upsert(META, ["key"], [key.into(), value.clone()].into()) })
}

pub(crate) fn meta(op: &Json) -> Result<Vec<Json>, String> {
        if op.get("key").is_some() {
                return _kept(op.str("key").into(), op.part("value")).map(|it| [it].into());
        }
        let Json::Map(patch) = op.part("patch") else { return bad("meta.key") };
        patch.iter().map(|it| _kept([op.str("under"), &it.0].concat(), &it.1)).collect()
}
