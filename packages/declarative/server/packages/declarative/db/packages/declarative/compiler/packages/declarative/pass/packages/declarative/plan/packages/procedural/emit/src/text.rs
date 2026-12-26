use ai_ax_server_db_share::{Json, print};
use alloc::string::String;
use alloc::vec::Vec;

const _LONG: usize = 256;

pub(crate) struct Text {
        _text: String,
        pub(crate) params: Vec<Json>,
}

pub(crate) fn param(value: &Json) -> Json {
        match value {
                Json::List(_) | Json::Map(_) => print(value).into(),
                Json::Bool(it) => u8::from(*it).into(),
                _ => value.clone(),
        }
}

impl Default for Text {
        fn default() -> Text {
                Text { _text: String::with_capacity(_LONG), params: Vec::with_capacity(8) }
        }
}

impl Text {
        pub(crate) fn put(&mut self, text: &str) -> &mut Text {
                self._text.push_str(text);
                self
        }
        pub(crate) fn comma(&mut self, at: usize) -> &mut Text {
                self.put(if at > 0 { ", " } else { "" })
        }
        pub(crate) fn name(&mut self, name: &Json) -> &mut Text {
                self._text.push('"');
                for it in name.text().unwrap_or("").chars() {
                        self._text.extend((it == '"').then_some(it).into_iter().chain([it]));
                }
                self._text.push('"');
                self
        }
        pub(crate) fn value(&mut self, value: &Json) -> &mut Text {
                self.params.push(param(value));
                self.put("?")
        }
        pub(crate) fn names(&mut self, names: &Json) -> &mut Text {
                names.list().iter().enumerate().for_each(|(at, it)| _ = self.comma(at).name(it));
                self
        }
        pub(crate) fn args(self) -> Json {
                [self._text.into(), self.params.into()].into()
        }
}
