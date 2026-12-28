use crate::value::is_written;
use crate::way::{Side, Ways, homes, own, up};
use ai_ax_server_ui_compiler_pass_plan_share::Json;
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

type Seats = BTreeMap<String, String>;

// @NOTE 自分が足した項目は消す。相手が動かしたか文字を書き換えた項目は残す
fn _is_dead(path: &str, now: &Json, from: &Side, ways: &Ways, names: &[Json]) -> bool {
        let gone = ways.get(&own(path)).filter(|way| way[1].is_empty() && way[0] == path);
        gone.is_some_and(|way| from.get(&way[0]).is_none_or(|it| !is_written(now, it, names)))
}

// @NOTE 残す項目ごとに、入れ物の組を決める。相手が消した項目は戻さず、相手が動かした項目は動かした先に、戻す先の入れ物が無い項目はいまの場所に残す
pub(crate) fn seats(now: &Side, from: &Side, ways: &Ways, names: &[Json]) -> Seats {
        let homes = homes(now);
        let (dead, live): (Vec<_>, Vec<_>) = now.iter().partition(|it| _is_dead(it.0, it.1, from, ways, names));
        let mut out: Seats = live.into_iter().map(|it| (own(it.0), own(up(it.0)))).collect();
        let mut back: Vec<&[String; 2]> = ways.values().filter(|it| !it[1].is_empty()).collect();
        back.sort_unstable_by_key(|it| &it[1]);
        for [was, then] in back {
                let (id, over) = (own(then), up(then));
                let is_free = homes.get(&id).map_or(was.is_empty(), |it| it == was);
                if is_free && (over.is_empty() || out.contains_key(&own(over))) {
                        out.insert(id, own(over));
                }
        }
        // @NOTE 消すはずの入れ物に項目が残っていたら、入れ物も残す。内側から順に見る
        for (path, _) in dead.into_iter().rev() {
                if out.values().any(|it| *it == own(path)) {
                        out.insert(own(path), own(up(path)));
                }
        }
        out
}

pub(crate) fn path_of(seats: &Seats, id: &str) -> String {
        let (page, name) = id.split_once('/').unwrap_or((id, ""));
        if name.is_empty() {
                return format!("pages/{page}");
        }
        let over = &seats[id];
        let is_top = |it: &str| it.ends_with('/');
        let deep = if is_top(over) {
                "sections"
        } else if is_top(&seats[over]) {
                "grid"
        } else {
                "items"
        };
        format!("{}/{deep}/{name}", path_of(seats, over))
}
