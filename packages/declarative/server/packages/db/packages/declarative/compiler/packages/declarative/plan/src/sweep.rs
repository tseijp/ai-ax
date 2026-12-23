use crate::effect::is_guarded;
use crate::schema::ORPHANS;
use ai_ax_server_db_share::{Json, MUTE};
use alloc::vec::Vec;

const _SPARE: u8 = 9;

fn _raw(to: u8, text: impl Into<Json>, is_write: bool) -> Json {
        ["raw".into(), to.into(), text.into(), Json::Null, is_write.into(), Json::Null].into()
}

pub(crate) fn swept(node: Json) -> Vec<Json> {
        if !is_guarded(&node) {
                return [node].into();
        }
        [node, _raw(_SPARE, ORPHANS, false), _raw(MUTE, Json::Ref("9.0.0".into()), true)].into()
}
