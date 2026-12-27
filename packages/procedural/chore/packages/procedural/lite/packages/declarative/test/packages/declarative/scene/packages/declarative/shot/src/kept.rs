use crate::fact::{Facts, blank, copied, renamed};
use crate::told::{is_headed, is_mixed, listed, titled};
use crate::whole::{is_aimed, is_cell, is_down, is_in, is_line, is_poured, is_whole, num};
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _NEAR: usize = 40;

fn _is_span(facts: &Facts, op: &Json, reply: &[Json]) -> bool {
        let (page, cols, lines) = (op.str("page"), op.part("cols"), op.part("rows").list());
        let is_line =
                |(at, id): (usize, f64)| is_line(facts, [page, &num(&id.into())], [cols, &lines[at % lines.len()]]);
        is_whole(facts, op, reply) && reply.iter().filter_map(|it| it.part("0").num()).enumerate().all(is_line)
}

fn _is_inked(facts: &Facts, op: &Json, [row, col]: [&str; 2]) -> bool {
        let (page, name, value) = (op.str("page"), op.str("name"), op.part("value"));
        let key = |kind: &str| [kind, page, row, col].map(String::from).to_vec();
        if *op.part("text") == Json::Bool(false) || (*op.part("text") == Json::Null && name == "fill") {
                return facts.get(&[key("style"), [name.into()].into()].concat()).unwrap_or(&Json::Null) == value;
        }
        let Some(text) = facts.get(&key("cell")) else { return true };
        let size = text.text().map_or(0, |it| it.encode_utf16().count());
        let own = |it: &(&Vec<String>, &Json)| it.0[0] == "mark" && it.0[1..4] == key("mark")[1..] && it.0[6] == name;
        let part = |it: (&Vec<String>, &Json)| (it.0[4].clone(), it.0[5].clone(), it.1.clone());
        let held: Vec<_> = facts.iter().filter(own).map(part).collect();
        let want = (size > 0 && *value != Json::Null).then(|| ("0".into(), format!("{size}"), value.clone()));
        held == want.into_iter().collect::<Vec<_>>()
}

fn _is_worn(facts: &Facts, op: &Json, at: [&str; 3]) -> bool {
        let size = format!("{}", op.str("text").encode_utf16().count());
        let mut own = facts.keys().filter(|it| it[0] == "mark" && it[1..4] == at);
        *op.part("marks") != Json::Null || own.all(|it| it[4] == "0" && it[5] == size)
}

fn _is_dressed(facts: &Facts, op: &Json, reply: &[Json]) -> bool {
        let (page, lines, cols) = (op.str("page"), op.part("rows").list(), op.part("cols").list());
        let look = |it: &Json, text: &Json| {
                let [head @ .., name, value] = &it.list()[2..] else { return None };
                let size = text.text().map_or(0.0, |it| it.encode_utf16().count() as f64);
                let ends: Vec<f64> = head.iter().filter_map(Json::num).map(|it| it.min(size)).collect();
                let name = String::from(name.text()?);
                let key: Vec<String> = ends.iter().map(|it| format!("{it}")).chain([name]).collect();
                (ends.is_empty() || ends[0] < ends[1]).then(|| (key, value.clone()))
        };
        let is_same = |(at, id): (usize, &Json), index: usize| {
                let (line, row, col) = (at % lines.len(), num(id.part("0")), cols[index].text().unwrap_or(""));
                let key = |kind: &str| [kind, page, &row, col].map(String::from).to_vec();
                let under = |kind| facts.range(key(kind)..).take_while(move |it| it.0.starts_with(&key(kind)));
                let seen = ["mark", "style"].into_iter().flat_map(under);
                let seen: Facts = seen.map(|it| (it.0[4..].to_vec(), it.1.clone())).collect();
                let spot = [Some(line as f64), Some(index as f64)];
                let own = op.part("looks").list().iter().filter(|it| ["0", "1"].map(|at| it.part(at).num()) == spot);
                let want = own.filter_map(|it| look(it, lines[line].list().get(index)?));
                !facts.contains_key(&key("cell")) || seen == want.collect::<Facts>()
        };
        *op.part("looks") == Json::Null
                || reply.iter().enumerate().take(_NEAR).all(|it| (0..cols.len()).all(|index| is_same(it, index)))
}

pub fn is_kept(kind: &str, op: &Json, reply: &Json, [before, after]: [&Facts; 2]) -> bool {
        let [page, col, name] = ["page", "col", "name"].map(|it| op.str(it));
        let (op, row) = (&titled(&listed(op, before)), &num(op.part("row")));
        match kind {
                "cell" if *op.part("was") != Json::Null => is_mixed(op, [page, row, col], [before, after]),
                "cell" => is_cell(after, [page, row, col], op.part("text")) && _is_worn(after, op, [page, row, col]),
                "paint" => {
                        let mut cols = op.part("cols").list().iter().map(|it| it.text().unwrap_or(""));
                        let rows: Vec<String> = reply.list().iter().take(_NEAR).map(|it| num(it.part("0"))).collect();
                        is_whole(before, op, reply.list())
                                && cols.all(|col| rows.iter().all(|row| _is_inked(after, op, [row, col])))
                }
                "rows.del" => {
                        let is_gone = |it: &Json| !is_in(after, page, 2, &num(it.part("0")));
                        is_aimed(op) && is_whole(before, op, reply.list()) && reply.list().iter().all(is_gone)
                }
                "cols.del" => op.part("col").list().iter().all(|it| !is_in(after, page, 3, it.text().unwrap_or(""))),
                "cells" => {
                        let first = reply.part("0").part("0");
                        let is_past = !is_in(before, page, 2, row) && first.num() > op.part("row").num();
                        let is_there = is_past || row.is_empty() || row == "0" || *row == num(first);
                        let (cols, lines) = (op.part("cols"), op.part("rows").list());
                        let is_line = |(id, line): (&Json, _)| is_line(after, [page, &num(id.part("0"))], [cols, line]);
                        let is_filled = reply.list().iter().zip(lines).all(is_line);
                        is_there && is_filled && _is_dressed(after, op, reply.list())
                }
                "down" => is_down(op, reply.list(), [before, after]),
                "span" => _is_span(after, op, reply.list()) && _is_dressed(after, op, reply.list()),
                "row.add" | "row.gap" => {
                        let Json::Map(cells) = op.part("cells") else { return true };
                        let rows: Vec<String> = reply.list().iter().map(|it| num(it.part("0"))).collect();
                        let is_line = |row: &String| cells.iter().all(|it| is_cell(after, [page, row, &it.0], &it.1));
                        rows.len() as f64 == op.part("size").num().unwrap_or(1.0) && rows.iter().all(is_line)
                }
                "col.name" => renamed(before, page, Some(col), name) == *after,
                "page.name" => renamed(before, page, None, name) == *after,
                "page.copy" if op.part("bare").is_true() => copied(after, page, page) == copied(before, page, page),
                "page.copy" => {
                        let more = copied(after, page, name);
                        !more.is_empty() && more.iter().all(|it| after.get(it.0) == Some(it.1))
                }
                "row.copy" => {
                        let id = num(reply.part("0").part("0"));
                        let own = before.iter().filter(|it| it.0[0] == "cell" && it.0[1] == page && it.0[2] == *row);
                        !id.is_empty() && own.clone().all(|it| is_cell(after, [page, &id, &it.0[3]], it.1))
                }
                "row.clear" => blank(before, page, 2, row) == *after,
                "col.clear" => blank(before, page, 3, col) == *after,
                "row.del" => !is_in(after, page, 2, row),
                "col.del" => !is_in(after, page, 3, col),
                "col.add" => is_in(after, page, 3, col),
                "cols.add" => op.part("col").list().iter().all(|it| is_headed(after, op, it.text().unwrap_or(""))),
                "page.del" => !is_in(after, page, 1, page),
                "import" => is_in(after, page, 1, page) && is_poured(op, [before, after]),
                "page.add" => is_in(after, page, 1, page),
                "style" => {
                        let found = after.get(&["style", page, row, col, name].map(String::from).to_vec());
                        found.unwrap_or(&Json::Null) == op.part("value")
                }
                "meta" => {
                        let Json::Map(patch) = op.part("patch") else { return false };
                        let key = |it: &str| ["meta".into(), format!("{}{it}", op.str("under"))].to_vec();
                        patch.iter().all(|(it, value)| after.get(&key(it)).unwrap_or(&Json::Null) == value)
                }
                _ => kind != "shut",
        }
}
