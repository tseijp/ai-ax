#![no_std]

extern crate alloc;

mod seat;
mod value;
mod way;

use ai_ax_server_ui_compiler_pass_plan_share::Json;
use alloc::collections::BTreeMap;
use alloc::string::String;
use seat::{path_of, seats};
use value::{plains, valued};
use way::{homes, sided, ways};

// @NOTE undo log の前 (from) と後 (to) の差分を、現在の layout (now) に適用した次の layout を返す。item は位置ではなく id で追跡する
pub fn turn(now: &Json, [from, to]: [&Json; 2], names: &[Json]) -> Json {
        let [[now, on], [from, was], [to, then]] = [now, from, to].map(sided);
        let (homes, ways) = (homes(&now), ways(&from, &to));
        let ups = seats(&now, &from, &ways, names);
        let paths: BTreeMap<String, &String> = ups.keys().map(|own| (path_of(&ups, own), own)).collect();
        let made = paths.into_iter().map(|(path, own)| {
                let way = ways.get(own).cloned().unwrap_or_default();
                let now = homes.get(own).and_then(|it| now.get(*it));
                (path.into(), valued([now, from.get(&way[0]), to.get(&way[1])]))
        });
        Json::Map(made.chain(plains([&on, &was, &then])).filter(|it| it.1 != Json::Null).collect())
}
