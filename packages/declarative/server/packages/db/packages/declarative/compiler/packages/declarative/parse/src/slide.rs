use crate::make::{MARK, STYLE, cond, is, make, raw, update};
use ai_ax_server_db_share::{Json, MUTE, Op};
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

pub(crate) fn slide(page: &str, at: f64, step: f64, id: Option<&Json>) -> Vec<Json> {
        let on = [is("page", Json::word(page))];
        let kind = if id.is_some() { "turn" } else { "row" };
        let note = [kind.into(), Json::word(page), id.map_or(at.into(), Json::clone)];
        let named = page.replace('\'', "''");
        let seq = format!(
                r#"update "sqlite_sequence" set "seq" = "seq" + {step} where "name" = '{named}' and "seq" >= {at}"#
        );
        let mut out = Vec::from(_turned(Json::word(page), "_id", [at, step], &[]));
        out.extend(_turned(STYLE.into(), "row", [at, step], &on));
        out.extend(_turned(MARK.into(), "row", [at, step], &on));
        out.extend([raw(MUTE, seq), make(Op::Slide, note)]);
        out
}
