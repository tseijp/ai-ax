use ai_ax_server_db_compiler_pass_parse_share::{Json, Scope, bad, listed, page, seen, typed};
use ai_ax_server_db_compiler_pass_parse_turn_edit::{
        away, cell_put, cell_seen, dates_put, filled, fitted, gone, lasting, now, paint_put, paint_seen, plain, row_id,
        row_seen, shifted, style_put, style_seen, style_swap,
};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) struct Back {
        pub(crate) reads: Vec<Json>,
        pub(crate) now: Json,
        pub(crate) from: Json,
        pub(crate) then: Vec<Json>,
}

pub(crate) type Made = Result<Back, String>;

pub(crate) fn sure(then: Vec<Json>) -> Back {
        Back { reads: Vec::new(), now: Json::Null, from: Json::Null, then }
}

pub(crate) fn cell(key: &Json, [from, to]: [&Json; 2], scope: &Scope) -> Made {
        let [text, marks, ..] = to.list() else { return bad("to") };
        let on = page(scope, key.str("1"))?;
        let (row, col) = (key.part("2"), &on.col(key.str("3"))?.name);
        let dates = dates_put(on, row, [from, to].map(|it| it.part("2")));
        let was = [[from.part("0").clone()].into()].into();
        let [now, was] = if lasting(on).contains(col) { [seen("1"), was] } else { [Json::Null, Json::Null] };
        let on = &on.name;
        Ok(Back {
                reads: cell_seen(on, row, col).into(),
                now: [now, seen("2")].into(),
                from: [was, from.part("1").clone()].into(),
                then: listed([cell_put(on, row, col, text, marks), dates]),
        })
}

pub(crate) fn style(key: &Json, [from, to]: [&Json; 2], scope: &mut Scope) -> Made {
        let on = page(scope, key.str("1"))?;
        let col = Some(key.str("3")).filter(|it| !it.is_empty()).map_or(Ok(""), |it| on.col(it).map(|it| &*it.name))?;
        let (on, row, col) = (on.name.clone(), key.part("2"), String::from(col));
        let name = key.str("4");
        let is_head = *row == Json::Num(0.0);
        let rows = if is_head { Vec::new() } else { [[row.clone()].into()].into() };
        if is_head {
                typed(scope, &on, [&col, name], to);
        }
        if key.part("5").is_true() {
                return Ok(sure([style_swap(&on, row, [&col, name], [from, to])].into()));
        }
        Ok(Back {
                reads: [style_seen(&on, row, &col, name), row_id(&on, row)].into(),
                now: [seen("1.0.0"), seen("2")].into(),
                from: [from.clone(), rows.into()].into(),
                then: [style_put(&on, row, &col, name, to)].into(),
        })
}

pub(crate) fn paint(key: &Json, [from, to]: [&Json; 2], scope: &Scope) -> Made {
        let on = page(scope, key.str("1"))?;
        let [names, ids, rows] = ["0", "1", "2"].map(|it| to.part(it));
        names.list().iter().try_for_each(|it| on.col(it.text().unwrap_or("")).map(|_| ()))?;
        Ok(Back {
                reads: [paint_seen(1, key, [names, ids])].into(),
                now: seen("1"),
                from: from.part("2").clone(),
                then: paint_put(key, [names, ids, rows]),
        })
}

pub(crate) fn row(key: &Json, [from, to]: [&Json; 2], scope: &Scope) -> Made {
        let page = page(scope, key.str("1"))?;
        let (on, row, id) = (&page.name, key.part("2"), key.get("3"));
        let (names, at) = (lasting(page), row.num().unwrap_or(0.0));
        let put = filled(on, row, &fitted(to, page, row));
        if id.is_some() && *to != Json::Null {
                return Ok(sure(shifted(on, [at, 1.0], id).into_iter().chain(put).collect()));
        }
        let rest = if id.is_some() { shifted(on, [at, -1.0], id) } else { put };
        let away = id.is_none().then(|| away(on, [[row.clone()].into()], to.part("1").is_true()));
        Ok(Back {
                reads: row_seen(on, row, &names).into(),
                now: now(&names),
                from: plain(fitted(from, page, row), page),
                then: gone(on, row).into_iter().chain(rest).chain(away).collect(),
        })
}
