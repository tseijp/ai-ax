use crate::step::Shelves;
use ai_ax_server_r2_executor_step_text::fitting;
use ai_ax_server_r2_executor_step_tree::is_text;
use ai_ax_server_r2_share::{Json, Machine, Op, read};
use alloc::vec::Vec;

type Drive = Machine<Op, Shelves>;

fn _stepped(it: &mut Drive, kind: usize, given: Json) -> Option<Json> {
        let [at, value] = <[Json; 2]>::try_from(given.items()).ok()?;
        let at = at.num()? as u32;
        match (kind, value) {
                (0, Json::Bytes(bytes)) => Some(it.start(at, &bytes)),
                (1, value) => Some(it.answer(at, Ok(Some(value)))),
                (2, error) => Some(it.answer(at, Err(error.text()?.into()))),
                _ => None,
        }
}

fn _fitted(given: &Json) -> Json {
        let (fits, names) =
                (fitting(given.part("0"), given.str("1")), given.str("1").split('\n').collect::<Vec<&str>>());
        let is_own = |it: &Json| !given.part("2").is_true() || it.num().is_some_and(|at| is_text(names[at as usize]));
        fits.items().into_iter().filter(is_own).collect::<Vec<Json>>().into()
}

fn _turned(it: &mut Drive, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        match kind {
                0..=2 => _stepped(it, kind, given),
                3 => {
                        it.host().shelf().sync(&given);
                        Some(Json::Null)
                }
                4 => Some(it.host().shelf().take()),
                _ => Some(_fitted(&given)),
        }
}

ai_ax_server_r2_share::port!(Drive, _turned);
