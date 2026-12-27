use ai_ax_share_engine_port_code::Json;
use alloc::vec::Vec;

pub const TRACKS: f64 = 12.0;

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Place {
        pub start: f64,
        pub span: f64,
        pub row: u32,
}

pub fn clamp(value: f64, low: f64, high: f64) -> f64 {
        round(value).min(high).max(low)
}

pub fn round(value: f64) -> f64 {
        let whole = value as i64 as f64;
        let floor = if whole > value { whole - 1.0 } else { whole };
        if value - floor >= 0.5 { floor + 1.0 } else { floor }
}

pub fn compress(spans: &[f64], room: f64) -> Vec<f64> {
        let total: f64 = spans.iter().sum();
        if total <= room {
                return spans.into();
        }
        let fair: Vec<f64> = spans.iter().map(|it| it * room / total).collect();
        let mut out: Vec<f64> = fair.iter().map(|it| (*it as u32).max(1).into()).collect();
        let mut left = room - out.iter().sum::<f64>();
        let mut ranks: Vec<usize> = (0..fair.len()).collect();
        ranks.sort_by(|a, b| (fair[*b] % 1.0).total_cmp(&(fair[*a] % 1.0)));
        for at in ranks {
                let more = left.clamp(0.0, 1.0);
                out[at] += more;
                left -= more;
        }
        while left < 0.0 && out.iter().any(|it| *it > 1.0) {
                let best = (0..out.len()).reduce(|a, b| if out[b] > out[a] { b } else { a }).unwrap_or(0);
                out[best] -= 1.0;
                left += 1.0;
        }
        out
}

fn _span_of(item: &Json, count: usize) -> f64 {
        let given = |key: &str| item.part(key).num().filter(|it| *it != 0.0 && it.is_finite());
        let whole = given("span").or_else(|| given("width").map(|it| it / 100.0 * TRACKS));
        whole.map_or(((TRACKS as usize) / count.max(1)).max(1) as f64, |it| clamp(it, 1.0, TRACKS))
}

pub fn flow<'a>(items: impl ExactSizeIterator<Item = &'a Json>) -> Vec<Place> {
        let (count, mut cursor, mut row) = (items.len(), 0.0, 0);
        let place = |it: &Json| {
                let span = _span_of(it, count);
                let start = it.part("start").num().map_or(0.0, |it| it.min(TRACKS - span).max(0.0));
                let is_over = cursor + span > TRACKS;
                let start = if is_over { start } else { f64::max(cursor, start) };
                row += u32::from(is_over);
                cursor = start + span;
                Place { start, span, row }
        };
        items.map(place).collect()
}
