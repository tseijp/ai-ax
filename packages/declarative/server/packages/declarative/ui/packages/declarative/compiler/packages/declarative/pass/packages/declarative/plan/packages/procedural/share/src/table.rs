use ai_ax_share_engine_port::Json;
use alloc::vec::Vec;

fn _size(rows: &Json) -> [usize; 2] {
        [rows.list().len(), rows.list().iter().map(|it| it.list().len()).max().unwrap_or(0)]
}

fn _cell(rows: &Json, [y, x]: [usize; 2]) -> Json {
        rows.list().get(y).and_then(|it| it.list().get(x)).cloned().unwrap_or("".into())
}

fn _joined([was, mine, now]: [Json; 3]) -> Json {
        if mine == was || now == mine {
                return now;
        }
        if now == was || [&was, &mine, &now].iter().any(|it| it.text().is_none()) {
                return mine;
        }
        let [was, mine, now] = [was, mine, now].map(|it| Json::map([("text", it)]));
        ai_ax_share_engine_port::merged(&was, &mine, &now).part("text").clone()
}

pub(crate) fn tabled(all: [&Json; 3]) -> Json {
        let [was, mine, now] = all.map(_size);
        let size = |at: usize| (mine[at] + now[at]).saturating_sub(was[at]).max(1);
        let row = |y: usize| (0..size(1)).map(|x| _joined(all.map(|it| _cell(it, [y, x])))).collect::<Vec<Json>>();
        (0..size(0)).map(|y| row(y).into()).collect::<Vec<Json>>().into()
}
