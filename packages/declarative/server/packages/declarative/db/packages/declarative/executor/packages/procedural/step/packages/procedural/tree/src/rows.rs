use ai_ax_server_db_share::Json;
use alloc::vec::Vec;

fn _size(cell: Option<&Json>) -> f64 {
        cell.and_then(Json::text).map_or(0, |it| it.encode_utf16().count()) as f64
}

pub fn wear(args: &Json) -> Option<Json> {
        let [was, now, names, marks] = args.list() else { return None };
        let id = |it: &Json| it.part("0").num().unwrap_or(0.0);
        let row = |rows: &Json, mark: &Json| {
                let at = rows.list().binary_search_by(|it| id(it).total_cmp(&id(mark))).ok()?;
                let is_col = |it: &Json| it.text().is_some_and(|it| it.eq_ignore_ascii_case(mark.str("1")));
                rows.list()[at].list().get(names.list().iter().position(is_col)? + 1).cloned()
        };
        let one = |it: &Json| {
                let [old, new] = [was, now].map(|rows| _size(row(rows, it).as_ref()));
                let is_whole =
                        old > 0.0 && new > 0.0 && it.part("2").num() <= Some(0.0) && it.part("3").num() >= Some(old);
                is_whole.then(|| Json::List([&it.list()[..2], &[0.0.into(), new.into()], &it.list()[4..]].concat()))
        };
        Some(marks.list().iter().filter_map(one).collect::<Vec<Json>>().into())
}

pub fn spread(args: &Json) -> Option<Json> {
        let [rows, names, is_sized, tail] = args.list() else { return None };
        let line = |row: &Json, (at, name): (usize, &Json)| {
                let size = _size(row.list().get(at + 1));
                let ends = if is_sized.is_true() { Vec::from([0.0.into(), size.into()]) } else { Vec::new() };
                let own = [&[row.part("0").clone(), name.clone()], &ends[..], tail.list()].concat();
                (size > 0.0 || !is_sized.is_true()).then_some(Json::List(own))
        };
        let lines = |row| names.list().iter().enumerate().filter_map(move |it| line(row, it));
        Some(rows.list().iter().flat_map(lines).collect::<Vec<Json>>().into())
}

pub fn seat(args: &Json) -> Option<Json> {
        let [ids, looks, Json::Num(size)] = args.list() else { return None };
        let of = |it: &Json| it.part("0").num().unwrap_or(0.0);
        let mut out = Vec::new();
        for (at, id) in ids.list().iter().enumerate() {
                let nth = at as f64 % size.max(1.0);
                let rest = &looks.list()[looks.list().partition_point(|it| of(it) < nth)..];
                let own = rest.iter().take_while(|it| of(it) == nth);
                out.extend(own.map(|it| Json::List([&[id.part("0").clone()], &it.list()[1..]].concat())));
        }
        Some(out.into())
}
