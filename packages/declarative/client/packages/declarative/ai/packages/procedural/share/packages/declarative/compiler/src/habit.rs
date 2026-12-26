use ai_ax_client_share_patch::Json;
use alloc::format;
use alloc::vec::Vec;

const _UNITS: [(f64, &str); 3] = [(86_400_000.0, "日前"), (3_600_000.0, "時間前"), (60_000.0, "分前")];

pub(crate) fn part_of(event: &Json) -> Json {
        event.part("hour").num().map_or(Json::Null, |it| _floor(it / 6.0).into())
}

fn _floor(value: f64) -> f64 {
        value as i64 as f64
}

pub(crate) fn noted(habits: &[Json], name: &Json, part: &Json, after: &Json) -> Json {
        let key = [("name", name), ("part", part), ("after", after)];
        let is_same = |it: &Json| key.iter().all(|(key, value)| it.part(key) == *value);
        let count = |it: &Json| it.part("count").num().unwrap_or(0.0) + 1.0;
        let grown = |it: &Json| if is_same(it) { it.clone().with("count", count(it)) } else { it.clone() };
        let first = Json::map(key.map(|it| (it.0, it.1.clone()))).with("count", 1.0);
        let more = if habits.iter().any(is_same) { None } else { Some(first) };
        habits.iter().map(grown).chain(more).collect::<Vec<Json>>().into()
}

fn _score(name: &Json, habits: &[Json], part: &Json, last: &Json) -> f64 {
        let twice = |is_so: bool| if is_so { 2.0 } else { 1.0 };
        let one = |it: &Json| {
                it.part("count").num().unwrap_or(0.0) * twice(it.part("part") == part) * twice(it.part("after") == last)
        };
        habits.iter().filter(|it| it.part("name") == name).map(one).sum()
}

pub(crate) fn ordered(deck: &[Json], habits: &[Json], part: &Json, last: &Json) -> Json {
        let mut scored: Vec<(f64, &Json)> =
                deck.iter().map(|it| (_score(it.part("name"), habits, part, last), it)).collect();
        scored.sort_by(|a, b| b.0.total_cmp(&a.0));
        scored.into_iter().map(|it| it.1.clone()).collect::<Vec<Json>>().into()
}

fn _ago(gone: f64) -> Json {
        match _UNITS.iter().find(|it| gone >= it.0) {
                Some((size, text)) => format!("{} {text}", (gone / size) as i64).into(),
                None => "たった今".into(),
        }
}

fn _time(value: &Json) -> f64 {
        value.num().or_else(|| value.text()?.parse().ok()).unwrap_or(0.0)
}

pub(crate) fn list_of(chats: &[Json], now: &Json) -> Json {
        let one = |it: &Json| {
                let desc = _ago(_time(now) - _time(it.part("at")));
                Json::map([
                        ("name", it.part("id").clone()),
                        ("label", it.part("title").clone()),
                        ("desc", desc),
                        ("kind", "chat".into()),
                ])
        };
        chats.iter().map(one).collect::<Vec<Json>>().into()
}
