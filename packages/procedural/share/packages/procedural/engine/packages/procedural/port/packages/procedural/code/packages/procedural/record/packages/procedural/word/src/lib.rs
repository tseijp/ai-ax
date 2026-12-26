#![no_std]

extern crate alloc;

use alloc::string::String;
use alloc::sync::Arc;
use core::cmp::Ordering;
use core::fmt;

#[derive(Clone)]
pub enum Text {
        Fixed(&'static str),
        Shared(Arc<str>),
        Grown(Arc<String>),
}

impl Text {
        pub fn of(it: &str) -> Text {
                Text::Shared(it.into())
        }
        pub fn grow(&mut self, more: &str) {
                if !matches!(self, Text::Grown(_)) {
                        *self = Text::Grown(Arc::new(String::from(&**self)));
                }
                if let Text::Grown(it) = self {
                        Arc::make_mut(it).push_str(more);
                }
        }
}

impl core::ops::Deref for Text {
        type Target = str;
        fn deref(&self) -> &str {
                match self {
                        Text::Fixed(it) => it,
                        Text::Shared(it) => it,
                        Text::Grown(it) => it,
                }
        }
}

impl core::borrow::Borrow<str> for Text {
        fn borrow(&self) -> &str {
                self
        }
}

impl Default for Text {
        fn default() -> Text {
                Text::Fixed("")
        }
}

impl From<&'static str> for Text {
        fn from(it: &'static str) -> Text {
                Text::Fixed(it)
        }
}

impl From<String> for Text {
        fn from(it: String) -> Text {
                Text::Shared(it.into())
        }
}

impl PartialEq for Text {
        fn eq(&self, other: &Text) -> bool {
                **self == **other
        }
}

impl PartialEq<str> for Text {
        fn eq(&self, other: &str) -> bool {
                **self == *other
        }
}

impl PartialEq<&str> for Text {
        fn eq(&self, other: &&str) -> bool {
                **self == **other
        }
}

impl Eq for Text {}

impl PartialOrd for Text {
        fn partial_cmp(&self, other: &Text) -> Option<Ordering> {
                Some(self.cmp(other))
        }
}

impl Ord for Text {
        fn cmp(&self, other: &Text) -> Ordering {
                (**self).cmp(&**other)
        }
}

impl fmt::Debug for Text {
        fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
                fmt::Debug::fmt(&**self, out)
        }
}

impl fmt::Display for Text {
        fn fmt(&self, out: &mut fmt::Formatter<'_>) -> fmt::Result {
                out.write_str(self)
        }
}
