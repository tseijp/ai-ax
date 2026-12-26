use ai_ax_share_engine_port_code::{Json, write};
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
pub struct Room<T> {
        pub input: Vec<u8>,
        pub out: Vec<u8>,
        pub state: T,
}

fn _failed(text: String) -> Json {
        ["fail".into(), text.into()].into()
}

impl<T> Room<T> {
        pub fn take(&mut self, size: usize) -> usize {
                self.input = Vec::with_capacity(size + size / 8);
                self.input.resize(size, 0);
                self.input.as_mut_ptr() as usize
        }
        pub fn tell(&mut self, made: Option<Json>) -> usize {
                self.out.clear();
                write(&mut self.out, &made.unwrap_or_else(|| _failed("invalid request".into())));
                self.out.len()
        }
}

pub fn compiled(made: Result<Vec<u8>, String>) -> Json {
        made.map_or_else(_failed, Json::Bytes)
}

#[macro_export]
macro_rules! port {
        ($state:ty, $turned:path $(, $name:ident($it:ident $(, $arg:ident)*) $body:block)*) => {
                extern crate std;

                std::thread_local! {
                        static _ROOM: core::cell::RefCell<$crate::Room<$state>> = Default::default();
                }

                $crate::port!(@
                        input(it, size) { it.take(size) }
                        output(it) { it.out.as_ptr() as usize }
                        pure(it) { usize::from(core::mem::size_of_val(&it.state) == 0) }
                        turn(it, kind) {
                                let input = core::mem::take(&mut it.input);
                                let made = $turned(&mut it.state, kind, input);
                                it.tell(made)
                        }
                        $($name($it $(, $arg)*) $body)*
                );
        };
        (@ $($name:ident($it:ident $(, $arg:ident)*) $body:block)*) => {
                $(#[allow(dead_code)]
                #[cfg_attr(target_family = "wasm", unsafe(no_mangle))]
                extern "C" fn $name($($arg: usize),*) -> usize {
                        _ROOM.with(|it| {
                                let $it = &mut *it.borrow_mut();
                                $body
                        })
                })*
        };
}
