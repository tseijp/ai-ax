use ai_ax_client_share_patch::Json;
use ai_ax_share_engine_port::{Place, TRACKS, clamp, round};
use alloc::vec::Vec;

const _SLACK: f64 = 1e-6;

#[derive(Clone, Copy)]
pub(crate) struct Rect {
        pub(crate) left: f64,
        pub(crate) top: f64,
        pub(crate) width: f64,
        pub(crate) height: f64,
}

pub(crate) struct Unit<'a> {
        pub(crate) metrics: &'a Json,
        pub(crate) gap: f64,
        pub(crate) tracks: f64,
        _left: f64,
        _step: f64,
}

pub(crate) fn num(value: &Json, key: &str) -> f64 {
        value.part(key).num().unwrap_or(0.0)
}

pub(crate) fn floor(value: f64) -> f64 {
        round(value - 0.5)
}

impl Rect {
        pub(crate) fn of(value: &Json) -> Rect {
                let [left, top, width, height] = ["left", "top", "width", "height"].map(|it| num(value, it));
                Rect { left, top, width, height }
        }
        pub(crate) fn right(&self) -> f64 {
                self.left + self.width
        }
        pub(crate) fn bottom(&self) -> f64 {
                self.top + self.height
        }
        pub(crate) fn mid(&self) -> f64 {
                self.top + self.height / 2.0
        }
        pub(crate) fn json(&self) -> Json {
                let items = [("left", self.left), ("top", self.top), ("width", self.width), ("height", self.height)];
                Json::map(items.map(|it| (it.0, it.1.into())))
        }
}

impl<'a> Unit<'a> {
        pub(crate) fn of(metrics: &'a Json) -> Unit<'a> {
                let gap = num(metrics, "gap");
                let tracks = metrics.part("tracks").num().unwrap_or(TRACKS);
                Unit { metrics, gap, tracks, _left: num(metrics, "left"), _step: num(metrics, "colw") + gap }
        }
        fn _at(&self, x: f64, by: f64) -> f64 {
                (x - self._left + by) / self._step
        }
        pub(crate) fn x(&self, col: f64) -> f64 {
                self._left + col * self._step
        }
        pub(crate) fn line_at(&self, x: f64) -> f64 {
                clamp(self._at(x, 0.0), 0.0, self.tracks)
        }
        pub(crate) fn end_at(&self, x: f64) -> f64 {
                clamp(self._at(x, self.gap), 0.0, self.tracks)
        }
        pub(crate) fn col_at(&self, x: f64) -> f64 {
                floor(self._at(x, self.gap / 2.0)).min(self.tracks - 1.0).max(0.0)
        }
        pub(crate) fn span_of(&self, width: f64) -> f64 {
                clamp((width + self.gap) / self._step, 1.0, self.tracks)
        }
}

fn _raw(span: f64, cols: f64) -> f64 {
        let wide = f64::from(((span * cols) as u32).div_ceil(6).min(cols as u32).max(1));
        if cols > 4.0 {
                return (span * cols / 6.0).min(2.0 * cols).max(2.0);
        }
        if wide > cols / 2.0 { 2.0 * cols } else { 2.0 * wide }
}

fn _balanced(raws: &[f64], tracks: f64) -> Vec<f64> {
        let target = tracks.min(2.0 * round(raws.iter().sum::<f64>() / 2.0));
        let mut out: Vec<f64> = raws.iter().map(|it| f64::from(*it as u32)).collect();
        let rest = target - out.iter().sum::<f64>();
        let far = |at: usize| (2 * at).abs_diff(raws.len() - 1);
        let side = |at: usize| if rest % 2.0 == 0.0 { raws.len() - far(at) } else { far(at) };
        let mut ranks: Vec<usize> = (0..raws.len()).collect();
        ranks.sort_by(|a, b| (raws[*b] % 1.0).total_cmp(&(raws[*a] % 1.0)).then(side(*a).cmp(&side(*b))));
        for at in ranks.into_iter().take(rest.max(0.0) as usize) {
                out[at] += 1.0;
        }
        out
}

pub(crate) fn seated(places: &[Place], cols: f64) -> Vec<[f64; 2]> {
        let raws: Vec<f64> = places.iter().map(|it| _raw(it.span, cols)).collect();
        let (mut out, mut from) = (Vec::new(), 0);
        if cols >= TRACKS {
                return places.iter().map(|it| [it.start, it.span]).collect();
        }
        while from < places.len() {
                let (mut to, mut used) = (from + 1, raws[from]);
                while to < places.len() && places[to].row == places[from].row && used + raws[to] <= cols * 2.0 + _SLACK
                {
                        used += raws[to];
                        to += 1;
                }
                let spans = _balanced(&raws[from..to], cols * 2.0);
                let mut left = (cols * 2.0 - spans.iter().sum::<f64>()) / 2.0;
                for span in spans {
                        out.push([left, span]);
                        left += span;
                }
                from = to;
        }
        out
}
