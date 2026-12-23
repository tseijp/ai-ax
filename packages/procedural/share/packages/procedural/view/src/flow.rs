use alloc::vec::Vec;

pub const TRACKS: f64 = 12.0;

pub fn clamp(value: f64, low: f64, high: f64) -> f64 {
        round(value).clamp(low, high)
}

pub fn round(value: f64) -> f64 {
        let whole = value as i64 as f64;
        let floor = if whole > value { whole - 1.0 } else { whole };
        if value - floor >= 0.5 { floor + 1.0 } else { floor }
}

pub fn compress(spans: &[f64]) -> Vec<f64> {
        let total: f64 = spans.iter().sum();
        if total <= TRACKS {
                return spans.into();
        }
        let fair: Vec<f64> = spans.iter().map(|it| it * TRACKS / total).collect();
        let mut out: Vec<f64> = fair.iter().map(|it| (*it as u32).max(1).into()).collect();
        let mut left = TRACKS - out.iter().sum::<f64>();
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
