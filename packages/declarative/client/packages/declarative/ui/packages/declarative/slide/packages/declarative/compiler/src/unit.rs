use ai_ax_client_share::Json;
use ai_ax_share::{TRACKS, clamp, round};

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
                floor(self._at(x, self.gap / 2.0)).clamp(0.0, self.tracks - 1.0)
        }
        pub(crate) fn span_of(&self, width: f64) -> f64 {
                clamp((width + self.gap) / self._step, 1.0, self.tracks)
        }
}
