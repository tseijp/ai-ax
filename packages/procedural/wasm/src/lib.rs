pub use ai_ax_share::{read, write, Json};

#[derive(Default)]
pub struct Room<T> {
        pub input: Vec<u8>,
        pub out: Vec<u8>,
        pub state: T,
}

impl<T> Room<T> {
        pub fn take(&mut self, size: usize) -> *mut u8 {
                self.input.clear();
                self.input.resize(size, 0);
                self.input.as_mut_ptr()
        }
        pub fn tell(&mut self, made: Option<Json>) -> usize {
                self.out.clear();
                write(&mut self.out, &made.unwrap_or_else(|| failed("invalid request".into())));
                self.out.len()
        }
}

pub fn failed(text: String) -> Json {
        ["fail".into(), text.into()].into()
}

pub fn compiled(made: Result<Vec<u8>, String>) -> Json {
        made.map_or_else(failed, Json::Bytes)
}

#[macro_export]
macro_rules! port {
        ($state:ty, $turned:path) => {
                thread_local! {
                        static _ROOM: std::cell::RefCell<$crate::Room<$state>> = Default::default();
                }

                pub(crate) fn within<T>(job: impl FnOnce(&mut $crate::Room<$state>) -> T) -> T {
                        _ROOM.with(|it| job(&mut it.borrow_mut()))
                }

                #[no_mangle]
                pub extern "C" fn input(size: usize) -> *mut u8 {
                        within(|it| it.take(size))
                }

                #[no_mangle]
                pub extern "C" fn output() -> *const u8 {
                        within(|it| it.out.as_ptr())
                }

                #[no_mangle]
                pub extern "C" fn turn(kind: usize) -> usize {
                        within(|it| {
                                let input = core::mem::take(&mut it.input);
                                let made = $turned(&mut it.state, kind, input);
                                it.tell(made)
                        })
                }
        };
}

#[macro_export]
macro_rules! pure {
        ($ask:path) => {
                fn _turned(_: &mut (), kind: usize, input: Vec<u8>) -> Option<$crate::Json> {
                        $ask(kind, &$crate::read(&mut &*input)?.items())
                }

                $crate::port!((), _turned);
        };
}
