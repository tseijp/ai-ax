use crate::back::{Back, Made, sure};
use crate::block::plain;
use ai_ax_server_db_compiler_pass_parse_share::{Json, Scope, bad, listed, names_of, page, seen, slide};
use ai_ax_server_db_compiler_pass_parse_turn_edit::{
        ORDER, away, col_back, col_cut, col_held, col_named, col_next, col_seen, lasting, page_back, page_cut,
        page_named, page_now, page_seen, rows_fitted, rows_gone, rows_put, rows_whole,
};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn title(key: &Json, [from, to]: [&Json; 2], scope: &mut Scope) -> Made {
        let on = key.str("1");
        if Some(on) != from.text() {
                return bad("title");
        }
        page_named(scope, on, to.text().unwrap_or("")).map(sure)
}

pub(crate) fn name(key: &Json, [from, to]: [&Json; 2], scope: &mut Scope) -> Made {
        let [from, to] = [from, to].map(|it| it.text().unwrap_or(""));
        if page(scope, key.str("1"))?.col(from)?.name != from {
                return bad("name");
        }
        col_named(scope, key.str("1"), from, to).map(sure)
}

pub(crate) fn whole(key: &Json, [from, to]: [&Json; 2], lost: &Json, scope: &mut Scope) -> Made {
        let on = key.str("1");
        if *to != Json::Null {
                let moved = slide([Json::from("page"), lost.clone(), Json::word(on)]);
                return Ok(sure(listed([page_back(scope, on, to)?, [moved].into()])));
        }
        let (page, names) = (page(scope, on)?, names_of(from.part("0")).unwrap_or_default());
        if page.cols.len() != names.len() || !names.iter().all(|it| page.cols.iter().any(|on| on.name == *it)) {
                return bad("page");
        }
        let styles = from.part("3").list().iter().filter(|it| it.str("2") != ORDER).cloned().collect();
        let [own, rows, marks, _] = plain(page, from);
        let own: Vec<String> = own.list().iter().filter_map(Json::text).map(String::from).collect();
        let dated: Vec<String> = page.cols.iter().map(|it| it.name.clone()).filter(|it| !own.contains(it)).collect();
        let now = page_now(&own);
        let from = [now.part("0").clone(), rows, marks, Json::List(styles)].into();
        Ok(Back { reads: page_seen(on, &own, Some(&dated)), now, from, then: page_cut(scope, on) })
}

// @NOTE 削除する列の右隣は、undo log に記録した時ではなく削除する時の列で記録し直す。他の client が列を追加した後でも、戻す時に同じ位置へ入る
pub(crate) fn placed(note: Json, scope: &Scope) -> Json {
        let (key, from) = (note.part("key"), note.part("from"));
        let is_cut = key.str("0") == "col" && *note.part("to") == Json::Null;
        let Some(on) = page(scope, key.str("1")).ok().filter(|_| is_cut) else { return note };
        let image = ["0", "1", "2"].map(|it| from.part(it).clone()).into_iter().chain([col_next(on, key.str("3"))]);
        let image: Vec<Json> = image.collect();
        note.with("from", image)
}

pub(crate) fn col(key: &Json, [from, to]: [&Json; 2], lost: &Json, scope: &mut Scope) -> Made {
        let (on, col) = (key.str("1"), key.str("3"));
        if *to != Json::Null {
                let moved = slide([Json::from("col"), Json::word(on), lost.clone(), Json::word(col)]);
                return Ok(sure(listed([col_back(scope, on, col, to)?, [moved].into()])));
        }
        let name = page(scope, on)?.col(col)?.name.clone();
        let (held, [now, want]) = col_held(page(scope, on)?, &name, from.part("0"));
        Ok(Back {
                reads: [col_seen(on, &name), held].concat(),
                now: [now, seen("2"), seen("3")].into(),
                from: [want, from.part("1").clone(), from.part("2").clone()].into(),
                then: col_cut(scope, on, &name),
        })
}

pub(crate) fn rows(key: &Json, [from, to]: [&Json; 2], scope: &Scope) -> Made {
        let page = page(scope, key.str("1"))?;
        let is_back = *to != Json::Null;
        let [Json::List(names), rows] = (if is_back { to } else { from }).list() else { return bad("rows") };
        names.iter().try_for_each(|it| page.col(it.text().unwrap_or("")).map(|_| ()))?;
        let own = if is_back { Vec::new().into() } else { rows_fitted(page, names, rows.list()) };
        let reads = rows_whole(1, page, &lasting(page), rows).into();
        let mut then = if is_back { rows_put(&page.name, names, rows) } else { rows_gone(&page.name, rows) };
        then.push(away(&page.name, rows.clone(), is_back));
        let from = [own, Vec::new().into(), Vec::new().into()].into();
        Ok(Back { reads, now: [seen("1"), seen("2"), seen("3")].into(), from, then })
}
