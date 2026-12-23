use crate::head::Head;
use ai_ax_server_db_share::{CHUNK, Json, PAGE};
use alloc::collections::BTreeMap;
use alloc::vec::Vec;

pub(crate) const SIZE: usize = PAGE as usize;

pub(crate) const SPAN: usize = CHUNK as usize;

pub(crate) type Sheets = BTreeMap<usize, Vec<u8>>;

#[derive(Default)]
pub(crate) struct Flight {
        pub(crate) head: Head,
        pub(crate) slot: usize,
        pub(crate) tag: Json,
        pub(crate) dirty: Sheets,
        pub(crate) chunks: Vec<Vec<u8>>,
        pub(crate) low: usize,
}

#[derive(Default)]
pub(crate) struct Slot {
        pub(crate) tag: Json,
        pub(crate) body: Vec<u8>,
}

#[derive(Default)]
pub struct Pages {
        pub(crate) count: usize,
        pub(crate) kept: usize,
        pub(crate) commit: usize,
        pub(crate) chunks: Vec<Option<Vec<u8>>>,
        pub(crate) saved: Sheets,
        pub(crate) dirty: Sheets,
        pub(crate) flight: Option<Flight>,
        pub(crate) faults: Vec<usize>,
        pub(crate) slots: [Slot; 2],
        pub(crate) head: Option<(usize, Head)>,
        pub(crate) image: Option<(usize, Head)>,
        pub(crate) object: Vec<u8>,
}
