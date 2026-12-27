use ai_ax_server_db_share::Json;
use alloc::collections::BTreeSet;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;
use core::ops::Range;

const _LOST: char = '\0';

pub(crate) fn lost(nth: u32, name: &Json) -> Json {
        format!("{nth}{_LOST}{}", name.text().unwrap_or("")).into()
}

pub(crate) fn is_lost(name: &Json) -> bool {
        name.text().is_some_and(|it| it.contains(_LOST))
}

pub(crate) fn real(name: &Json) -> Json {
        Json::word(name.text().and_then(|it| it.rsplit(_LOST).next()).unwrap_or(""))
}

pub(crate) fn swap(value: Option<&mut Json>, old: &Json, new: &Json) {
        value.into_iter().filter(|it| *it == old).for_each(|it| it.clone_from(new));
}

fn _id(row: &Json) -> u32 {
        row.part("0").num().unwrap_or(0.0) as u32
}

pub(crate) fn apart(more: &[Json], less: &[Json]) -> Vec<Json> {
        let ids: BTreeSet<u32> = less.iter().map(_id).collect();
        more.iter().filter(|it| !ids.contains(&_id(it))).cloned().collect()
}

fn _rank(row: &Json, col: usize) -> (u32, String) {
        let name = row.list().get(col).and_then(Json::text).unwrap_or("");
        (_id(row), name.to_ascii_lowercase())
}

pub(crate) fn ranked(value: &mut Json, col: usize) {
        for at in 2..4 {
                if let Some(Json::List(rows)) = value.at(at) {
                        rows.sort_by_cached_key(|it| _rank(it, col));
                }
        }
}

pub(crate) fn named(value: &mut Json, [old, new]: [&Json; 2], col: usize) {
        let Json::List(parts) = value else { return };
        for (at, part) in parts.iter_mut().enumerate().filter(|it| it.0 != 1) {
                match part {
                        Json::List(rows) if at == 0 => rows.iter_mut().for_each(|it| swap(Some(it), old, new)),
                        Json::List(rows) => rows.iter_mut().for_each(|it| swap(it.at(col), old, new)),
                        _ if at > 2 => swap(Some(part), old, new),
                        _ => {}
                }
        }
}

pub(crate) fn each(side: &mut Json, parts: Range<usize>, change: &mut dyn FnMut(f64) -> Option<f64>) {
        for at in parts {
                let Some(Json::List(rows)) = side.at(at) else { continue };
                rows.retain_mut(|it| {
                        let Some(Json::Num(num)) = it.at(0).filter(|it| it.is_true()) else { return true };
                        change(*num).map(|it| *num = it).is_some()
                });
        }
}
