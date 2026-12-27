use crate::view::{Step, step};
use ai_ax_client_share_patch::{Json, emit};

pub(crate) fn open() -> Step {
        step([("isOpen", true.into())], [])
}

fn _hushed() -> [Json; 2] {
        [emit("hush", Json::Null), emit("listen", false.into())]
}

pub(crate) fn close() -> Step {
        let next = [
                ("isOpen", false.into()),
                ("isListening", false.into()),
                ("isVoice", false.into()),
                ("place", [0.0.into(), 0.0.into()].into()),
                ("list", Json::Null),
                ("pick", 0.0.into()),
        ];
        step(next, _hushed())
}

pub(crate) fn hear(is_on: bool) -> Step {
        let hush = is_on.then(|| emit("hush", Json::Null));
        step([("isListening", is_on.into())], hush.into_iter().chain([emit("listen", is_on.into())]))
}

pub(crate) fn voice(chat: &Json) -> Step {
        if chat.part("isVoice").is_true() {
                return step([("isVoice", false.into()), ("isListening", false.into())], _hushed());
        }
        let on = step([("isVoice", true.into())], []);
        if chat.part("isBusy").is_true() { on } else { on.and(hear(true)) }
}
