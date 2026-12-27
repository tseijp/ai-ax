use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;
use core::cmp::Ordering;

const _SIGNS: [char; 8] = [' ', '+', '-', '¥', '￥', '$', '%', '円'];

fn _num(text: &str) -> Option<f64> {
        let bare = text.trim_matches(_SIGNS);
        let is_num = bare.starts_with(|it: char| it.is_ascii_digit() || it == '.')
                && bare.chars().all(|it| it.is_ascii_digit() || ".,".contains(it));
        let whole: String = bare.chars().filter(|it| *it != ',').collect();
        let mut parts = whole.splitn(3, '.');
        let [left, right] = [parts.next(), parts.next()].map(Option::unwrap_or_default);
        let size = [left, ".", right].concat().parse().unwrap_or(0.0);
        let is_minus = text.trim_start_matches([' ', '+', '¥', '￥', '$']).starts_with('-');
        is_num.then_some(if is_minus { -size } else { size })
}

fn _cast(text: &str) -> f64 {
        let text = text.trim_start_matches([' ', '\n', '\t', '\r']);
        let bare = text.strip_prefix(['+', '-']).unwrap_or(text);
        let size: f64 = _past(bare).0.parse().unwrap_or(0.0);
        if text.starts_with('-') { -size } else { size }
}

fn _past(text: &str) -> (&str, &str) {
        text.split_at(text.find(|it: char| !it.is_ascii_digit()).unwrap_or(text.len()))
}

fn _date(text: &str) -> Option<f64> {
        let (year, rest) = _past(text);
        let (month, more) = _past(rest.strip_prefix(['-', '/', '年'])?);
        let is_date = year.len() == 4 && year.starts_with(['1', '2']) && (1..3).contains(&month.len());
        let next = |it: &str| it.chars().skip(1).collect::<String>();
        let day = next(more);
        let month = (_cast(year) * 12.0 + _cast(month)) * 31.0;
        is_date.then(|| month + _cast(&day) + _cast(&next(_past(&day).1)) / 24.0)
}

fn _met(a: &str, b: &str) -> Ordering {
        let [x, y] = [a, b].map(|it| _num(it).or_else(|| _date(it)));
        match (x, y) {
                (Some(x), Some(y)) if x.total_cmp(&y) != Ordering::Equal && x != y => x.total_cmp(&y),
                (Some(_), None) => Ordering::Less,
                (None, Some(_)) => Ordering::Greater,
                _ => a.to_ascii_lowercase().cmp(&b.to_ascii_lowercase()),
        }
}

pub fn ranked(rows: &Json, is_desc: bool) -> Vec<f64> {
        let mut all: Vec<(f64, &str)> =
                rows.list().iter().map(|it| (it.part("0").num().unwrap_or(0.0), it.str("1"))).collect();
        all.sort_by(|(id, a), (on, b)| {
                let way = if is_desc { _met(b, a) } else { _met(a, b) };
                a.is_empty().cmp(&b.is_empty()).then(way).then(id.total_cmp(on))
        });
        all.into_iter().map(|it| it.0).collect()
}

pub(crate) fn narrow(text: &str) -> String {
        let to = |it: char| {
                if ('！'..='～').contains(&it) { char::from(b' ' + (it as u32 - 0xff00) as u8) } else { it }
        };
        text.chars().map(to).collect()
}

pub(crate) fn dated(text: &Json, now: &str) -> Json {
        let Some(own) = text.text().filter(|it| !it.is_empty()) else { return text.clone() };
        let made = narrow(own);
        let is_near = |it: &str, most: u32| {
                (1..3).contains(&it.len()) && it.parse().is_ok_and(|it: u32| (1..=most).contains(&it))
        };
        let is_dashed = made.trim().split_once('-').is_some_and(|it| is_near(it.0, 12) && is_near(it.1, 31));
        let made = if is_dashed { made.replace('-', "/") } else { made };
        let parts: Vec<&str> = made.split_inclusive(|it: char| !it.is_ascii_digit()).collect();
        let cut = |at: usize| {
                parts.get(at).map_or(("", None), |it| {
                        let bare = it.trim_end_matches(|it: char| !it.is_ascii_digit());
                        (bare, it[bare.len()..].chars().next())
                })
        };
        let mut out = String::new();
        for (at, it) in parts.iter().enumerate() {
                let ((month, mark), (day, end)) = (cut(at), cut(at + 1));
                let is_past = at > 0 && parts[at - 1].ends_with(['/', '年', '.', ':']);
                let is_day = is_near(month, 12) && is_near(day, 31) && end != Some('/') && !is_past;
                let year = now.get(..4).and_then(|it| it.parse::<u32>().ok()).unwrap_or(0)
                        + u32::from(now.contains("-12-31") && month.parse() == Ok(1));
                out.push_str(&match mark.filter(|_| is_day && !now.is_empty()) {
                        Some('/') => format!("{year}/"),
                        Some('月') => format!("{year}年"),
                        _ => String::new(),
                });
                out.push_str(it);
        }
        _plain(&out).unwrap_or(out).into()
}

fn _plain(text: &str) -> Option<String> {
        let parts: Vec<&str> = text.trim().trim_end_matches('日').split(['/', '-', '.', '年', '月']).collect();
        let is_bare = parts.iter().all(|it| !it.is_empty() && it.bytes().all(|it| it.is_ascii_digit()));
        let sizes: Vec<usize> = parts.iter().map(|it| it.len()).collect();
        let [4, 1 | 2, 1 | 2] = sizes[..] else { return None };
        let [year, month, day] = [0, 1, 2].map(|at| parts[at].parse::<usize>().unwrap_or(0));
        let is_leap = year % 400 == 0 || (year % 4 == 0 && year % 100 != 0);
        let last = [31, if is_leap { 29 } else { 28 }, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        let is_day = is_bare && last.get(month.wrapping_sub(1)).is_some_and(|it| (1..=*it).contains(&day));
        is_day.then(|| format!("{year:04}-{month:02}-{day:02}"))
}
