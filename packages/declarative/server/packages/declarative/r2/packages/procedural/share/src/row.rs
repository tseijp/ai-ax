use ai_ax_share_engine_port::Json;
use alloc::format;

#[derive(Clone, Copy)]
#[repr(u8)]
pub enum Row {
        Path,
        Size,
        Date,
        Kind,
        Site,
        Etag,
}

impl Row {
        pub fn of(self, row: &Json) -> &Json {
                row.list().get(self as usize).unwrap_or(&Json::Null)
        }
        pub fn at(self, reg: u8) -> Json {
                Json::Ref(format!("{reg}.{}", self as u8).into())
        }
}
