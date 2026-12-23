use crate::within;

#[no_mangle]
pub extern "C" fn page_read(from: usize, size: usize) -> usize {
        within(|it| {
                it.out.resize(size, 0);
                let made = it.state.machine().pages().read(from, &mut it.out);
                made.map_or(0, |it| if it { 1 } else { 2 })
        })
}

#[no_mangle]
pub extern "C" fn page_write(from: usize) {
        within(|it| it.state.machine().pages().write(from, &it.input));
}

#[no_mangle]
pub extern "C" fn page_cut(size: usize) {
        within(|it| it.state.machine().pages().cut(size));
}

#[no_mangle]
pub extern "C" fn page_size() -> usize {
        within(|it| it.state.machine().pages().size())
}
