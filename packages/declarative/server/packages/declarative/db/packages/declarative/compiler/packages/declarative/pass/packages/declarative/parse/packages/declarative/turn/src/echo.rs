use crate::back::{Back, Made, cell, paint, row, style};
use crate::block::block;
use crate::whole::{col, name, placed, rows, title, whole};
use ai_ax_server_db_compiler_pass_parse_share::{Json, Op, Scope, bad, make, next, page, put, say, seen, slide};
use ai_ax_server_db_compiler_pass_parse_turn_edit::{edit, log, mixed, side, who};
use alloc::string::String;
use alloc::vec::Vec;

fn _back(note: &Json, scope: &mut Scope) -> Made {
        let (key, sides) = (note.part("key"), [note.part("from"), note.part("to")]);
        match key.str("0") {
                "cell" => cell(key, sides, scope),
                "style" => style(key, sides, scope),
                "paint" => paint(key, sides, scope),
                "row" | "gap" => row(key, sides, scope),
                "title" => title(key, sides, scope),
                "name" => name(key, sides, scope),
                "page" => whole(key, sides, note.part("lost"), scope),
                "col" => col(key, sides, note.part("lost"), scope),
                "rows" => rows(key, sides, scope),
                "block" => block(key, sides, scope),
                _ => bad("note"),
        }
}

fn _headed(side: &Json) -> Option<&str> {
        let Json::Map(items) = side else { return None };
        items.iter().find_map(|(key, _)| key.split('/').nth(1))
}

fn _on(note: &Json) -> &str {
        match note.part("key").str("0") {
                "title" => note.str("to"),
                "tree" => _headed(note.part("to")).or_else(|| _headed(note.part("from"))).unwrap_or(""),
                _ => note.part("key").str("1"),
        }
}

fn _last(notes: &Json, scope: &Scope) -> Json {
        let live = |note: &&Json| page(scope, _on(note)).ok().map(|it| Json::word(&it.name));
        let (laid, rows): (Vec<&Json>, Vec<&Json>) =
                notes.list().iter().partition(|it| it.part("key").str("0") == "tree");
        rows.iter().rev().chain(&laid).find_map(live).unwrap_or_default()
}

fn _blended(note: &Json) -> Json {
        let Some(now) = note.get("now") else { return note.clone() };
        let made = mixed([note.part("from"), now, note.part("to")].map(side).each_ref());
        note.clone().with("from", now.clone()).with("to", made)
}

fn _other(op: &Json, note: &Json, at: usize) -> Json {
        let key = note.part("key");
        if key.str("0") != "cell" || !key.part("4").is_true() || note.get("now").is_some() {
                return [Json::map([("type", "lapse".into())])].into();
        }
        let mut notes = op.part("notes").list().to_vec();
        notes[at] = notes[at].clone().with("now", [seen("1.0.0"), seen("2")]);
        [op.clone().with("notes", notes)].into()
}

fn _echo(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let mut out = Vec::from([make(Op::Keep, true)]);
        for (at, note) in op.part("notes").list().iter().enumerate() {
                if note.part("key").str("0") == "tree" {
                        let [from, to, names] = [note.part("from"), note.part("to"), note.part("key").part("1")];
                        out.push(slide(["tree".into(), from.clone(), to.clone(), names.clone()]));
                        continue;
                }
                let (was, note) = (note, &placed(_blended(note), scope));
                let Back { reads, now, from, then } = _back(note, scope)?;
                if ["from", "to"].iter().any(|it| was.part(it) != note.part(it)) {
                        out.insert(
                                0,
                                make(
                                        Op::Keep,
                                        [(at as f64).into(), note.part("from").clone(), note.part("to").clone()],
                                ),
                        );
                }
                out.extend(reads);
                out.push(make(Op::Same, [now, from, _other(op, note, at)]));
                out.extend(then);
        }
        out.push(say(Json::map([("page", _last(op.part("notes"), scope))])));
        Ok(out)
}

fn _turned(op: &Json, is_redo: bool) -> Vec<Json> {
        [put(0, Op::Undo, [who(op), is_redo.into()]), next(seen("0"))].into()
}

pub fn turn(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let lapse = || [make(Op::Keep, false), next([Json::map([("type", "late".into())])])].into();
        match op.str("type") {
                "undo" => Ok(_turned(op, false)),
                "redo" => Ok(_turned(op, true)),
                "echo" => Ok(_echo(op, scope).unwrap_or_else(|_| lapse())),
                "lapse" => Ok(lapse()),
                "late" => Ok([make(Op::Fail, "changed since then")].into()),
                "log" => Ok([log(op, [Json::from("tree")], op.part("from").clone(), op.part("to").clone())].into()),
                "blend" => Ok([make(Op::Keep, [who(op), op.part("redo").clone(), op.part("notes").clone()])].into()),
                "forget" => Ok([slide([Json::from("forget")])].into()),
                _ => edit(op, scope),
        }
}
