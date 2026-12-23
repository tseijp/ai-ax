use crate::kind::kind_of;
use crate::name::{ancestors, rel_of};
use ai_ax_server_r2_share::{HIDDEN, Json, Row, base_of, parent_of};
use alloc::collections::BTreeMap;
use alloc::vec::Vec;

pub(crate) type Sizes<'a> = BTreeMap<&'a str, f64>;

const _KEYS: [&str; 8] = ["id", "name", "parent", "kind", "bytes", "iso", "site", "trashed"];

pub(crate) struct Entry<'a> {
        pub(crate) id: &'a str,
        _kind: &'a str,
        _bytes: Json,
        _iso: &'a Json,
        _site: &'a Json,
}

fn _hidden(path: &str) -> Option<&str> {
        path.strip_prefix(HIDDEN)?.strip_prefix('/')
}

fn _size(row: &Json) -> f64 {
        Row::Size.of(row).num().unwrap_or(0.0)
}

pub(crate) fn sizes_of(rows: &[Json]) -> Sizes<'_> {
        let mut sizes = Sizes::new();
        for row in rows {
                let site = Row::Path.of(row).text().and_then(_hidden).and_then(|it| it.split_once('/'));
                let Some((site, _)) = site else { continue };
                *sizes.entry(site).or_default() += _size(row);
        }
        sizes
}

impl<'a> Entry<'a> {
        pub(crate) fn of(row: &'a Json, sizes: &Sizes<'a>) -> Option<Entry<'a>> {
                let path = Row::Path.of(row).text()?;
                let is_own = _hidden(path).is_none();
                let held = Row::Site.of(row).text().and_then(|site| sizes.get(site)).unwrap_or(&0.0);
                is_own.then(|| Entry {
                        id: path.trim_end_matches('/'),
                        _kind: kind_of(path, Row::Kind.of(row).text().unwrap_or("")),
                        _bytes: (_size(row) + held).into(),
                        _iso: Row::Date.of(row),
                        _site: Row::Site.of(row),
                })
        }
        pub(crate) fn folders(&self) -> impl Iterator<Item = Entry<'a>> {
                let iso = self._iso;
                let folder = move |id| Entry {
                        id,
                        _kind: kind_of("/", ""),
                        _bytes: 0u8.into(),
                        _iso: iso,
                        _site: &Json::Null,
                };
                ancestors(self.id).map(folder)
        }
        fn _texts(&self) -> [&'a str; 4] {
                [self.id, base_of(self.id), parent_of(rel_of(self.id)), self._kind]
        }
        fn _rest(&self) -> [Json; 4] {
                let site = if self._site.is_true() { self._site.clone() } else { Json::Null };
                let trashed = if rel_of(self.id) == self.id { Json::Null } else { true.into() };
                [self._bytes.clone(), self._iso.clone(), site, trashed]
        }
        pub(crate) fn is(&self, held: &Json) -> bool {
                let texts = self._texts().iter().zip(_KEYS).all(|it| held.str(it.1) == *it.0);
                texts && self._rest().iter().zip(&_KEYS[4..]).all(|it| held.part(it.1) == it.0)
        }
        pub(crate) fn json(&self) -> Json {
                let values = self._texts().map(Json::word).into_iter().chain(self._rest());
                let items = _KEYS.into_iter().zip(values).filter(|it| it.1 != Json::Null);
                Json::Map(items.map(|it| (it.0.into(), it.1)).collect::<Vec<_>>())
        }
}
