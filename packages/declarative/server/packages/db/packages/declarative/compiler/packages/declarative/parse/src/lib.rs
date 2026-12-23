#![no_std]

extern crate alloc;

mod back;
mod birth;
mod cell;
mod col;
mod field;
mod form;
mod make;
mod open;
mod page;
mod raw;
mod row;
mod sample;
mod save;
mod scope;
mod slide;
mod stamp;
mod style;
mod whole;
mod window;

use ai_ax_server_db_share::{Json, read};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub use form::check;
pub use sample::{Sample, samples};

const _LONE: [&str; 5] = ["undo", "redo", "echo", "lapse", "late"];

fn _lower(op: &Json, scope: &mut scope::Scope) -> Result<Vec<Json>, String> {
        match op.str("type") {
                "cell" => cell::cell(op, scope),
                "style" => style::styled(op, scope),
                "meta" => style::meta(op),
                "row.add" => row::add(op, scope),
                "row.del" => row::del(op, scope),
                "row.clear" => row::clear(op, scope),
                "col.add" => col::add(op, scope),
                "col.del" => col::del(op, scope),
                "col.name" => col::rename(op, scope),
                "col.clear" => col::clear(op, scope),
                "page.add" => page::add(op, scope),
                "page.del" => page::del(op, scope),
                "page.name" => page::rename(op, scope),
                "page.copy" => page::copy(op, scope),
                "import" => page::import(op, scope),
                "absorb" => page::absorb(op, scope),
                "window" => window::window(op, scope),
                "pages" => Ok([window::pages(scope)].into()),
                "metas" => Ok([window::metas()].into()),
                "leave" => Ok(window::leave(op)),
                "hold" => Ok(window::hold(op)),
                "query" => raw::query(op),
                "apply" => raw::apply(op),
                "sql" => Ok(raw::guarded(op, false)),
                "exec" => Ok(raw::guarded(op, true)),
                "echo" => Ok(back::echo(op, scope)),
                "lapse" => Ok(back::lapse().into()),
                "late" => Ok(back::late().into()),
                "undo" => Ok(back::turn(op, false).into()),
                "redo" => Ok(back::turn(op, true).into()),
                "open" => Ok(open::open()),
                "save" => Ok(save::save(op)),
                "verify" => Ok(save::verify()),
                "publish" => Ok(save::publish()),
                name => Err(format!("unknown op: {name}")),
        }
}

pub fn parse(request: &[u8]) -> Result<Json, String> {
        let request = read(&mut &*request).unwrap_or_default();
        let [schema, ops @ ..] = request.list() else { return field::bad("request") };
        let is_lone = |it: &Json| _LONE.contains(&it.str("type"));
        if ops.len() > 1 && ops.iter().any(is_lone) {
                return Err("undo and redo stand alone".into());
        }
        let mut scope = scope::scope(schema);
        let one = |op: &Json| {
                let mut made = _lower(op, &mut scope)?;
                made.extend(window::track(op));
                Ok(Json::List(made))
        };
        ops.iter().map(one).collect::<Result<_, _>>().map(Json::List)
}
