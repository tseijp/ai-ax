use ai_ax_client_share_patch::{Json, said};
use alloc::collections::BTreeMap;
use alloc::string::String;
use alloc::vec::Vec;

const _QUOTE: char = '"';

fn _quoted(text: &str, by: char) -> Option<(String, &str)> {
        let (mut out, mut rest) = (String::new(), text.strip_prefix(_QUOTE)?);
        loop {
                let (head, tail) = rest.split_once(_QUOTE)?;
                out.push_str(head);
                let Some(more) = tail.strip_prefix(_QUOTE) else {
                        return (tail.is_empty() || tail.starts_with([by, '\n'])).then_some((out, tail));
                };
                out.push(_QUOTE);
                rest = more;
        }
}

fn _plain(text: &str, by: char) -> (String, &str) {
        let end = text.find([by, '\n']).unwrap_or(text.len());
        (text[..end].into(), &text[end..])
}

fn _rows(text: &str, by: char) -> Vec<Vec<Json>> {
        let plain = text.trim_start_matches('\u{feff}').replace("\r\n", "\n").replace('\r', "\n");
        let mut rest = plain.strip_suffix('\n').unwrap_or(&plain);
        let (mut rows, mut row) = (Vec::new(), Vec::new());
        loop {
                let (cell, tail) = _quoted(rest, by).unwrap_or_else(|| _plain(rest, by));
                row.push(cell.into());
                if tail.is_empty() {
                        rows.push(row);
                        return rows;
                }
                if tail.starts_with('\n') {
                        rows.push(core::mem::take(&mut row));
                }
                rest = &tail[1..];
        }
}

pub fn to_rows(text: &str, by: char) -> Vec<Json> {
        let is_blank = |row: &Vec<Json>| matches!(&row[..], [Json::Text(text)] if text.is_empty());
        _rows(text, by).into_iter().filter(|it| !is_blank(it)).map(Json::from).collect()
}

pub fn to_grid(text: &str) -> Vec<Vec<Json>> {
        _rows(text, '\t')
}

pub fn from_cell(text: String) -> String {
        let is_plain = !text.contains(['\t', '\n', '\r']) && !text.starts_with(_QUOTE);
        if is_plain { text } else { ["\"", &text.replace(_QUOTE, "\"\""), "\""].concat() }
}

pub fn to_sheet(rows: &[Json]) -> String {
        let cell = |it: &Json| if *it == Json::Null { String::new() } else { from_cell(said(it)) };
        let line = |row: &Json| row.list().iter().map(cell).collect::<Vec<String>>().join("\t");
        let is_bare = rows.len() > 1 && rows.last().is_some_and(|it| line(it).is_empty());
        rows.iter().map(line).chain(is_bare.then(String::new)).collect::<Vec<String>>().join("\n")
}

pub fn to_looks(found: &Json) -> Vec<Json> {
        let id = |it: &Json| it.part("0").num().unwrap_or(0.0) as u32;
        let rows: BTreeMap<u32, f64> =
                found.part("rows").list().iter().enumerate().map(|(at, it)| (id(it), at as f64)).collect();
        let is_col = |on: &Json, it: &Json| on.text().is_some_and(|on| on.eq_ignore_ascii_case(it.str("1")));
        let line = |it: &Json| {
                let col = found.part("cols").list().iter().position(|on| is_col(on, it))? as f64;
                Some([&[(*rows.get(&id(it))?).into(), col.into()], it.span(2, usize::MAX)].concat().into())
        };
        ["styles", "marks"].into_iter().flat_map(|it| found.part(it).list()).filter_map(line).collect()
}
