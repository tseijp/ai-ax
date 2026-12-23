use ai_ax_share::{Json, TRACKS, clamp};
use alloc::rc::Rc;
use alloc::vec::Vec;

#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct Place {
        pub(crate) start: f64,
        pub(crate) span: f64,
        pub(crate) row: u32,
}

pub(crate) fn span_of(item: &Json, count: usize) -> f64 {
        let given = |key: &str| item.part(key).num().filter(|it| *it != 0.0 && it.is_finite());
        let whole = given("span").or_else(|| given("width").map(|it| it / 100.0 * TRACKS));
        whole.map_or(((TRACKS as usize) / count.max(1)).max(1) as f64, |it| clamp(it, 1.0, TRACKS))
}

pub(crate) fn flow(items: &[Rc<Json>]) -> Vec<Place> {
        let (mut cursor, mut row) = (0.0, 0);
        let mut place = |it: &Rc<Json>| {
                let span = span_of(it, items.len());
                let start = it.part("start").num().map_or(0.0, |it| it.clamp(0.0, TRACKS - span));
                let is_over = cursor + span > TRACKS;
                let at = if is_over { start } else { f64::max(cursor, start) };
                row += u32::from(is_over);
                cursor = at + span;
                Place { start: at, span, row }
        };
        items.iter().map(&mut place).collect()
}
