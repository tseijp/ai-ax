use alloc::borrow::Cow;
use alloc::string::String;
use alloc::vec::Vec;

pub type Text = Cow<'static, str>;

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
                Json::Text(Cow::Owned(value.into()))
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
                        Some((_, Json::Text(text))) => text.to_mut().push_str(more),
                        _ => items.push((key.into(), Json::word(more))),
                }
        }
        pub fn list(&self) -> &[Json] {
                if let Json::List(items) = self { items } else { &[] }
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

impl From<&'static str> for Json {
        fn from(value: &'static str) -> Json {
                Json::Text(Cow::Borrowed(value))
        }
}

impl From<String> for Json {
        fn from(value: String) -> Json {
                Json::Text(Cow::Owned(value))
        }
}

impl From<bool> for Json {
        fn from(value: bool) -> Json {
                Json::Bool(value)
        }
}

impl From<u8> for Json {
        fn from(value: u8) -> Json {
                Json::Num(f64::from(value))
        }
}

impl From<u32> for Json {
        fn from(value: u32) -> Json {
                Json::Num(f64::from(value))
        }
}

impl From<Vec<Json>> for Json {
        fn from(items: Vec<Json>) -> Json {
                Json::List(items)
        }
}

impl From<f64> for Json {
        fn from(value: f64) -> Json {
                Json::Num(value)
        }
}

impl<const N: usize> From<[Json; N]> for Json {
        fn from(items: [Json; N]) -> Json {
                Json::List(items.into())
        }
}
