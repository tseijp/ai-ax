use ai_ax_server_db_compiler_pass_parse_share::{Json, Scope, cols, free, is, need, page, pick, say, select};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _any(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let is_on = |col: &str| scope.iter().any(|it| it.col(col).is_ok());
        let lost = op.part("cols").list().iter().filter_map(Json::text).find(|it| !is_on(it));
        lost.map_or(Ok([say(Json::Null)].into()), |it| Err(format!("no col: {it}")))
}

pub(crate) fn find(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        if *op.part("page") == Json::Null {
                return _any(op, scope);
        }
        if op.part("free").is_true() {
                return free(scope, op.str("page")).map(|it| [say(Json::word(&it))].into());
        }
        let page = page(scope, op.str("page"))?;
        let on = Json::word(&page.name);
        op.part("cols").list().iter().try_for_each(|it| page.col(it.text().unwrap_or("")).map(|_| ()))?;
        let Some(row) = op.part("row").num() else { return Ok([say(on)].into()) };
        let seen = pick(1, select(on, cols(["_id"]), [is("_id", row)], []));
        Ok([seen, need("1.0", format!("no row: {}", row as i64)), say(row)].into())
}
