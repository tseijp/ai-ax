use ai_ax_share_engine_port::Json;

ai_ax_share_engine_port::ops! {
        Say Set Del Wipe Dev Unless Dump Load If Jump Hold Free Go Get Bind
}

pub type Code = ai_ax_share_engine_port::Code<Op>;

pub type Item = ai_ax_share_engine_port::Item<Op>;

pub type Lane = ai_ax_share_engine_port::Lane<Op>;

pub fn filled(slots: &Json, input: &Json) -> Json {
        let Json::Map(items) = slots else { return Json::Null };
        Json::Map(items.iter().map(|it| (it.0.clone(), input.part(&it.0).clone())).collect())
}
