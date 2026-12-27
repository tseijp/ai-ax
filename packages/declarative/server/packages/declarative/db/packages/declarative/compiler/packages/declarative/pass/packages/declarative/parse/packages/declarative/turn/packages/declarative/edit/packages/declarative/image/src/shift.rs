use crate::whole::bare;
use ai_ax_server_db_compiler_pass_parse_share::{Json, MARK, MUTE, STYLE, cond, is, raw, slide, update};
use alloc::format;
use alloc::vec::Vec;

fn _moved(to: Json, col: &'static str, step: f64, by: Vec<Json>) -> Json {
        let set: Json = [col.into(), ["turn".into(), col.into(), step.into()].into()].into();
        update(to, [set], by)
}

fn _turned(to: Json, col: &'static str, [at, step]: [f64; 2], on: &[Json]) -> [Json; 2] {
        let by = |first: Json| [&[first], on].concat();
        [_moved(to.clone(), col, step, by(cond(">=", col, at))), _moved(to, col, 0.0, by(cond("<", col, 0.0)))]
}

pub fn shifted(page: &str, [at, step]: [f64; 2], id: Option<&Json>) -> Vec<Json> {
        let on = [is("page", Json::word(page))];
        let kind = if id.is_some() { "turn" } else { "row" };
        let note = || {
                slide([
                        kind.into(),
                        Json::word(page),
                        id.map_or(at.into(), Json::clone),
                        at.into(),
                        step.signum().into(),
                ])
        };
        let named = page.replace('\'', "''");
        let seq = format!(
                r#"update "sqlite_sequence" set "seq" = "seq" + {} where "name" = '{named}' and "seq" >= {}"#,
                step as i64, at as i64
        );
        let mut out = Vec::from(_turned(Json::word(page), "_id", [at, step], &[]));
        out.extend(_turned(STYLE.into(), "row", [at, step], &on));
        out.extend(_turned(MARK.into(), "row", [at, step], &on));
        out.push(raw(MUTE, seq));
        out.extend((0..step.abs() as usize).map(|_| note()));
        out
}

pub fn away(page: &str, rows: impl Into<Json>, is_back: bool) -> Json {
        slide([if is_back { "back" } else { "lost" }.into(), Json::word(page), bare(&rows.into())])
}
