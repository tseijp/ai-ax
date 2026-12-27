use crate::rand::Rand;
use crate::space::Region;
use ai_ax_chore_lite_test_scene_shot::Page;
use ai_ax_share_engine_port::Json;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) type Items = Vec<(&'static str, Json)>;

const _NEAR: usize = 6;

pub fn made(kind: &str, items: Items) -> Json {
        Json::Map([("type", Json::word(kind))].into_iter().chain(items).map(|it| (it.0.into(), it.1)).collect())
}

pub(crate) fn row_of(rand: &mut Rand, page: Option<&Page>) -> f64 {
        let nums = page.map_or(&[][..], |it| &it.rows);
        if rand.is_one_in(20) {
                return rand.below(50) as f64;
        }
        let near = if rand.is_one_in(2) { nums.len() } else { nums.len().min(_NEAR) };
        f64::from(rand.pick(&nums[..near]).copied().unwrap_or(1))
}

pub(crate) fn col_of(rand: &mut Rand, page: Option<&Page>) -> String {
        if rand.is_one_in(30) {
                return "none".into();
        }
        page.and_then(|it| rand.pick(&it.cols)).map_or("name".into(), String::clone)
}

pub(crate) fn text_of(rand: &mut Rand, region: &Region) -> Json {
        if rand.is_one_in(8) { Json::Null } else { rand.text(region.text).into() }
}

pub(crate) fn typed(rand: &mut Rand, region: &Region, text: Json) -> Items {
        if rand.is_one_in(4) {
                return _sided(rand, region);
        }
        let marks = if rand.is_one_in(4) { Json::Null } else { _marks(rand) };
        [("text", text), ("marks", marks)].into()
}

fn _sided(rand: &mut Rand, region: &Region) -> Items {
        let [base, more] = [(); 2].map(|_| text_of(rand, region));
        let text =
                if rand.is_one_in(2) { [&base, &more].map(|it| it.text().unwrap_or("")).concat().into() } else { more };
        [("text", text), ("marks", _marks(rand)), ("was", Json::map([("text", base), ("marks", _marks(rand))]))].into()
}

pub(crate) fn cells(rand: &mut Rand, region: &Region, page: Option<&Page>) -> Json {
        let mut out = Vec::new();
        for col in page.map_or(&[][..], |it| &it.cols) {
                if rand.is_one_in(2) {
                        out.push((col.clone().into(), text_of(rand, region)));
                }
        }
        if rand.is_one_in(30) {
                out.push(("none".into(), "1".into()));
        }
        Json::Map(out)
}

pub(crate) fn looks(rand: &mut Rand, [tall, wide]: [usize; 2]) -> Json {
        let look = |rand: &mut Rand, nth: usize| {
                let on = [rand.below(tall + 1), rand.below(wide + 1)].map(|it| Json::Num(it as f64));
                let ends = [nth, nth + rand.below(9)].map(|it| Json::Num(it as f64));
                let is_text = rand.is_one_in(2);
                let (name, value) = if is_text {
                        [("bold", "1"), ("size", "1"), ("link", "1")]
                } else {
                        [("fill", "red"), ("align", "right"), ("color", "blue")]
                }[nth];
                Json::List([&on[..], if is_text { &ends[..] } else { &[] }, &[name.into(), value.into()]].concat())
        };
        Json::List((0..rand.below(4)).map(|nth| look(rand, nth)).collect())
}

fn _marks(rand: &mut Rand) -> Json {
        let mark = |rand: &mut Rand| {
                let start = rand.below(6) as f64;
                let name = *rand.pick(&["bold", "size", "link"]).unwrap_or(&"bold");
                [start.into(), (start + rand.below(9) as f64).into(), name.into(), "1".into()].into()
        };
        Json::List((0..rand.below(4)).map(|_| mark(rand)).collect())
}
