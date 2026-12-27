use crate::session::Session;
use ai_ax_server_db_share::{Json, read};
use alloc::vec::Vec;

fn _turned(it: &mut Session, kind: usize, input: Vec<u8>) -> Option<Json> {
        match kind {
                0 => return Some(it.run(input)),
                1 => return Some(it.load(&input)),
                _ => {}
        }
        let given = read(&mut &*input)?;
        drop(input);
        match kind {
                2 => Some(it.start(given.list())),
                3 => Some(it.answer(Ok(given))),
                4 => Some(it.answer(Err(given.text()?.into()))),
                5 => Some(it.machine().changes()),
                6 => Some(it.machine().pages().stat()),
                7 => Some(it.moved()),
                _ => Some(Json::Bytes(it.request(given.list()))),
        }
}

ai_ax_server_db_share::port!(
        Session,
        _turned,
        page_read(it, from, size) {
                it.out.resize(size, 0);
                let made = it.state.machine().pages().read(from, &mut it.out);
                made.map_or(0, |it| if it { 1 } else { 2 })
        },
        page_write(it, from) {
                it.state.machine().pages().write(from, &it.input);
                0
        },
        page_cut(it, size) {
                it.state.machine().pages().cut(size);
                0
        },
        page_size(it) { it.state.machine().pages().size() },
        page_piece(it, at) {
                it.out = it.state.machine().pages().piece(at);
                it.out.len()
        }
);
