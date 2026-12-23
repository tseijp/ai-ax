use crate::book::{Book, Page};
use crate::rand::Rand;
use crate::space::Region;
use ai_ax_server_db_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

const _NEAR: usize = 6;

pub(crate) fn page_of<'a>(rand: &mut Rand, book: &'a Book) -> Option<&'a Page> {
        rand.pick(&book.pages)
}

pub(crate) fn row_of(rand: &mut Rand, page: Option<&Page>) -> f64 {
        let nums: Vec<u32> = page.map(|it| it.rows.keys().copied().collect()).unwrap_or_default();
        if rand.is_one_in(12) {
                return f64::from(rand.below(50) as u32);
        }
        let near = if rand.is_one_in(2) { nums.len() } else { nums.len().min(_NEAR) };
        f64::from(rand.pick(&nums[..near]).copied().unwrap_or(1))
}

pub(crate) fn col_of(rand: &mut Rand, page: Option<&Page>) -> String {
        if rand.is_one_in(20) {
                return "none".into();
        }
        page.and_then(|it| rand.pick(&it.cols)).map_or("name".into(), |it| it.1.clone())
}

pub(crate) fn cells(rand: &mut Rand, region: &Region, page: Option<&Page>) -> Json {
        let cols: Vec<String> = page.map(|it| it.cols.iter().map(|it| it.1.clone()).collect()).unwrap_or_default();
        let mut out = Vec::new();
        for col in cols {
                if rand.is_one_in(2) {
                        let text = if rand.is_one_in(8) { Json::Null } else { rand.text(region.text).into() };
                        out.push((col.into(), text));
                }
        }
        if rand.is_one_in(20) {
                out.push(("none".into(), "1".into()));
        }
        Json::Map(out)
}

pub(crate) fn marks(rand: &mut Rand) -> Json {
        let mark = |rand: &mut Rand| {
                let start = rand.below(6) as f64;
                let name = *rand.pick(&["b", "i", "link"]).unwrap_or(&"b");
                [start.into(), (start + rand.below(9) as f64).into(), name.into(), "1".into()].into()
        };
        Json::List((0..rand.below(4)).map(|_| mark(rand)).collect())
}
