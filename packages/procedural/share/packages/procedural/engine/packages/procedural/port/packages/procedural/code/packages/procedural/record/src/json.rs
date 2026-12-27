pub use ai_ax_share_engine_port_code_record_word::Text;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Clone, Debug, PartialEq, Default)]
pub enum Json {
        #[default]
        Null,
        Bool(bool),
        Num(f64),
        Text(Text),
        Bytes(Vec<u8>),
        List(Vec<Json>),
        Map(Vec<(Text, Json)>),
        Ref(Text),
}

impl Json {
        pub fn map<const N: usize>(items: [(&'static str, Json); N]) -> Json {
                Json::Map(items.into_iter().map(|(key, value)| (key.into(), value)).collect())
        }
        pub fn word(value: &str) -> Json {
                Json::Text(Text::of(value))
        }
        pub fn get(&self, key: &str) -> Option<&Json> {
                match self {
                        Json::Map(items) => items.iter().find(|it| it.0 == key).map(|it| &it.1),
                        Json::List(items) => key.parse::<usize>().ok().and_then(|at| items.get(at)),
                        _ => None,
                }
        }
        pub fn part(&self, key: &str) -> &Json {
                self.get(key).unwrap_or(&Json::Null)
        }
        pub fn str(&self, key: &str) -> &str {
                self.part(key).text().unwrap_or("")
        }
        pub fn with(self, key: impl Into<Text>, value: impl Into<Json>) -> Json {
                let (key, value) = (key.into(), value.into());
                let mut items = if let Json::Map(items) = self { items } else { Vec::new() };
                match items.iter_mut().find(|it| it.0 == key) {
                        Some(it) => it.1 = value,
                        None => items.push((key, value)),
                }
                Json::Map(items)
        }
        pub fn grow(&mut self, key: &'static str, more: &str) {
                let Json::Map(items) = self else { return };
                match items.iter_mut().find(|it| it.0 == key) {
                        Some((_, Json::Text(text))) => text.grow(more),
                        _ => items.push((key.into(), Json::word(more))),
                }
        }
        pub fn list(&self) -> &[Json] {
                if let Json::List(items) = self { items } else { &[] }
        }
        pub fn span(&self, from: usize, to: usize) -> &[Json] {
                self.list().get(from..to.min(self.list().len())).unwrap_or(&[])
        }
        pub fn at(&mut self, at: usize) -> Option<&mut Json> {
                if let Json::List(items) = self { items.get_mut(at) } else { None }
        }
        pub fn items(self) -> Vec<Json> {
                if let Json::List(items) = self { items } else { Vec::new() }
        }
        pub fn text(&self) -> Option<&str> {
                if let Json::Text(value) = self { Some(value) } else { None }
        }
        pub fn num(&self) -> Option<f64> {
                if let Json::Num(value) = self { Some(*value) } else { None }
        }
        pub fn is_true(&self) -> bool {
                match self {
                        Json::Null => false,
                        Json::Bool(value) => *value,
                        Json::Num(value) => *value != 0.0,
                        Json::Text(value) => !value.is_empty(),
                        Json::List(items) => !items.is_empty(),
                        _ => true,
                }
        }
}

macro_rules! _from {
        ($($kind:ty, $it:ident => $made:expr;)*) => {
                $(
                        impl From<$kind> for Json {
                                fn from($it: $kind) -> Json {
                                        $made
                                }
                        }
                )*
        };
}

_from! {
        &'static str, it => Json::Text(it.into());
        String, it => Json::Text(it.into());
        bool, it => Json::Bool(it);
        u8, it => Json::Num(it.into());
        u32, it => Json::Num(it.into());
        f64, it => Json::Num(it);
        Vec<Json>, it => Json::List(it);
}

impl<const N: usize> From<[Json; N]> for Json {
        fn from(items: [Json; N]) -> Json {
                Json::List(items.into())
        }
}
