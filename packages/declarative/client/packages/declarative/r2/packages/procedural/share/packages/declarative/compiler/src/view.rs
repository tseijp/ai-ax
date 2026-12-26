use ai_ax_client_share_patch::{Json, call, emit, is_text, kept, put, said, state};
use alloc::format;
use alloc::vec::Vec;

pub(crate) const AREA: &str = "drive";

const _FILES: &str = "files/";

pub(crate) const LIMIT: f64 = 104_857_600.0;

const _PAGES: [&str; 6] = ["recent", "trash", "storage", "settings", "help", "shortcuts"];

pub(crate) struct View<'a> {
        pub(crate) facts: &'a Json,
        pub(crate) local: &'a Json,
}

pub(crate) fn pages() -> Json {
        _PAGES.map(Json::from).into()
}

pub(crate) fn fresh() -> Json {
        let last = ["mode", "folder", "file"].map(|it| (it, "".into()));
        let flags = ["isDrawer", "isReady", "isWaiting"].map(|it| (it, false.into()));
        let head = [("calls", Json::map([])), ("self", "".into()), ("limit", LIMIT.into()), ("refuse", "".into())];
        let rest = [
                ("checked", [].into()),
                ("anchor", "".into()),
                ("sending", Json::Null),
                ("lost", "".into()),
                ("gone", "".into()),
                ("held", [].into()),
                ("last", Json::map(last)),
        ];
        Json::Map(head.into_iter().chain(flags).chain(rest).map(|it| (it.0.into(), it.1)).collect())
}

pub(crate) fn is_drive(mode: &Json) -> bool {
        !_PAGES.contains(&mode.text().unwrap_or(""))
}

pub(crate) fn is_folder(entry: &Json) -> bool {
        entry.str("kind") == "folder"
}

pub(crate) fn reply(kind: &'static str) -> Json {
        [AREA.into(), kind.into()].into()
}

pub(crate) fn local(patch: Json) -> Json {
        put(AREA, patch)
}

pub(crate) fn alert(text: &Json) -> Vec<Json> {
        [emit("alert", text.clone())].into()
}

pub(crate) fn shown(entry: &Json) -> Vec<Json> {
        let kind = if entry.part("site").is_true() { entry.part("kind").clone() } else { "".into() };
        [emit("open", kept(entry, &["id"]).with("kind", kind))].into()
}

impl<'a> View<'a> {
        pub(crate) fn of(facts: &'a Json) -> View<'a> {
                View { facts, local: facts.part(AREA) }
        }
        pub(crate) fn entry(&self, id: &Json) -> Option<&'a Json> {
                self.facts.get(&format!("{_FILES}{}", said(id))).filter(|it| it.is_true())
        }
        pub(crate) fn files(&self) -> impl Iterator<Item = &'a Json> {
                let facts = if let Json::Map(facts) = self.facts { &facts[..] } else { &[] };
                facts.iter().filter(|it| it.0.starts_with(_FILES)).map(|it| &it.1)
        }
        pub(crate) fn is_own(&self, entry: &Json) -> bool {
                entry.part("kind").text() == Some(self.local.str("self"))
        }
        pub(crate) fn watched(&self, id: &Json) -> Json {
                let site = self.entry(id).map_or(Json::Null, |it| it.part("site").clone());
                local(Json::map([("held", [id.clone(), site].into())]))
        }
        pub(crate) fn gone(&self, id: &Json) -> Json {
                format!("{}: {}", self.local.str("gone"), said(id)).into()
        }
        pub(crate) fn named(&self, name: &str, input: Json, reply: Json) -> Vec<Json> {
                let reply = if reply == Json::Null { self::reply("failed") } else { reply };
                call(self.local.part("calls").part(name), input, reply).into_iter().collect()
        }
        pub(crate) fn closed(&self) -> Vec<Json> {
                let menu = is_text(self.facts.part("menu")).then(|| state(Json::map([("menu", "".into())]), false));
                let drawer = self.local.part("isDrawer").is_true();
                let drawer = drawer.then(|| local(Json::map([("isDrawer", false.into())])));
                let point = state(Json::map([("point", Json::Null)]), true);
                menu.into_iter().chain([point]).chain(drawer).collect()
        }
        pub(crate) fn goto(&self, to: &Json, reply: Json) -> Vec<Json> {
                let text = |key: &str| Json::word(to.str(key));
                let [file, folder, mode] = ["file", "folder", "mode"].map(text);
                let here = self.facts.str("file");
                let is_editor = self.local.part("calls").part("file").is_true() && (is_text(&file) || !here.is_empty());
                if is_editor && file.text() == Some(here) {
                        return Vec::new();
                }
                if is_editor {
                        return self.named(
                                "file",
                                Json::map([("path", file), ("mode", mode), ("folder", folder)]),
                                reply,
                        );
                }
                if is_text(&folder) {
                        return self.named("folder", Json::map([("path", folder)]), reply);
                }
                self.named("mode", Json::map([("mode", mode)]), reply)
        }
}
