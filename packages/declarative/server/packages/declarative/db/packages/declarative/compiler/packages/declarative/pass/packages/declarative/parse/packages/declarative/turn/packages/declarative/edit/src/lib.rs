#![no_std]

extern crate alloc;

mod block;
mod cell;
mod col;
mod page;
mod paint;
mod row;
mod style;

use ai_ax_server_db_compiler_pass_parse_share::{Json, MUTE, Scope, node, say, texts};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub use ai_ax_server_db_compiler_pass_parse_turn_edit_image::{
        ORDER, away, block_put, block_seen, cell_put, cell_seen, col_held, col_now, col_seen, dates_put, filled,
        fitted, gone, lasting, log, now, page_now, page_seen, paint_put, paint_seen, plain, row_seen, rows_fitted,
        rows_gone, rows_put, rows_whole, shifted, who,
};
pub use cell::{mixed, side};
pub use col::{col_back, col_cut, col_named, col_next};
pub use page::{page_back, page_cut, page_named};
pub use style::{row_id, style_put, style_seen, style_swap};

pub(crate) fn upsert<const N: usize>(to: &'static str, keys: [&'static str; N], row: Vec<Json>) -> Json {
        let cols = keys.into_iter().chain(["value"]);
        node("insert", MUTE, [to.into(), texts(cols), [Json::List(row)].into(), texts(keys)])
}

fn _told((mut out, named): (Vec<Json>, Json)) -> Vec<Json> {
        out.push(say(named));
        out
}

pub fn edit(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        match op.str("type") {
                "cell" => cell::cell(op, scope),
                "cells" => block::block(op, scope),
                "paint" => paint::paint(op, scope),
                "style" => style::styled(op, scope),
                "meta" => style::meta(op),
                "row.add" => row::add(op, scope),
                "row.copy" => row::copy(op, scope),
                "row.del" => row::gone(op, scope),
                "row.clear" => row::clear(op, scope),
                "col.add" => col::add(op, scope).map(_told),
                "col.del" => col::del(op, scope),
                "col.name" => col::rename(op, scope).map(_told),
                "col.clear" => block::block(&col::blank(op, scope)?, scope),
                "page.add" => page::add(op, scope).map(_told),
                "page.del" => page::del(op, scope),
                "page.name" => page::rename(op, scope).map(_told),
                "page.copy" => page::copy(op, scope).map(_told),
                "import" => page::import(op, scope),
                "absorb" => page::absorb(op, scope),
                name => Err(format!("unknown op: {name}")),
        }
}
