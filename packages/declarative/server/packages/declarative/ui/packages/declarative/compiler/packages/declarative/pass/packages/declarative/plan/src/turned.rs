use crate::cast::{back, cast, renamed};
use ai_ax_server_ui_compiler_pass_plan_edit::edit;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, Text, bare, numbered, section_path};
use ai_ax_server_ui_compiler_pass_plan_turn::turn;
use alloc::collections::{BTreeMap, BTreeSet};
use alloc::string::String;
use alloc::vec::Vec;

type Side = BTreeMap<Text, Json>;

type Spots = BTreeMap<String, BTreeSet<String>>;

fn _noted(side: &Side, path: &str) -> Json {
        let item = side.get(path).cloned().unwrap_or(Json::Null);
        if matches!(item, Json::Map(_)) { bare(&item, &["open", "seq"]) } else { item }
}

fn _seen(draft: &Draft, pages: &BTreeSet<&str>) -> Side {
        let paths = pages.iter().flat_map(|it| draft.whole(it));
        paths.filter_map(|it| Some((Text::from(it.clone()), Json::clone(draft.get(&it)?)))).collect()
}

fn _changed<'a>(was: &'a Side, now: &'a Side) -> impl Iterator<Item = &'a str> {
        was.keys().chain(now.keys()).map(|it| &**it).filter(|it| was.get(*it) != now.get(*it))
}

fn _spots(was: &Side, now: &Side) -> Spots {
        let mut out = Spots::new();
        for (page, rest) in _changed(was, now).filter_map(|it| it.strip_prefix("pages/")?.split_once("/sections/")) {
                let sid = rest.split('/').next().unwrap_or("");
                out.entry(page.into()).or_default().insert(sid.into());
        }
        out
}

fn _tidied(draft: &mut Draft, spots: &Spots) {
        for (page, sids) in spots {
                for sid in sids {
                        let op = [("type", "item.tidy".into()), ("page", Json::word(page)), ("id", Json::word(sid))];
                        edit(draft, &Json::map(op));
                }
                let list = draft.sections(page);
                numbered(draft, list, &section_path(page, ""));
        }
}

// @NOTE 前と後が undo log と同じなら Null を返す。異なる時は、undo log にある path と変わった path の全ての前後を返し、次の redo の log にする
fn _told(was: &Side, now: &Side, [from, to]: [&Json; 2]) -> Json {
        let Json::Map(all) = to else { return Json::Null };
        let paths: BTreeSet<&str> = _changed(was, now).chain(all.iter().map(|it| &*it.0)).collect();
        let is_same = |it: &&str| _noted(was, it) == *from.part(it) && _noted(now, it) == *to.part(it);
        if paths.len() == all.len() && paths.iter().all(is_same) {
                return Json::Null;
        }
        Json::Map(
                paths.into_iter()
                        .map(|it| (String::from(it).into(), [_noted(was, it), _noted(now, it)].into()))
                        .collect(),
        )
}

fn _turned(draft: &mut Draft, [from, to]: [&Json; 2], names: &[Json]) -> Json {
        let Json::Map(all) = to else { return Json::Null };
        let pages: BTreeSet<&str> = all.iter().filter_map(|it| it.0.split("/sections/").next()).collect();
        let mut was = _seen(draft, &pages);
        let lost = all.iter().filter(|it| *from.part(&it.0) != Json::Null && !was.contains_key(&it.0));
        let lost: Vec<_> = lost.filter_map(|it| Some((it.0.clone(), Json::clone(draft.was(&it.0)?)))).collect();
        was.extend(lost);
        let now: Json = Json::Map(was.iter().map(|it| (it.0.clone(), it.1.clone())).collect());
        let Json::Map(made) = turn(&now, [from, to], names) else { return Json::Null };
        let made: Side = made.into_iter().collect();
        pages.iter().for_each(|it| draft.cut(it));
        made.iter().for_each(|it| draft.put((**it.0).into(), it.1.clone()));
        _tidied(draft, &_spots(&was, &made));
        _told(&was, &_seen(draft, &pages), [from, to])
}

pub(crate) fn since(draft: &mut Draft, refs: &Json, [from, to]: [&Json; 2], names: &[Json]) -> Json {
        let [from, to] = [from, to].map(|it| renamed(it, refs, names));
        let undone: Vec<Json> = names.iter().rev().map(back).collect();
        let Json::Map(all) = _turned(draft, [&from, &to], names) else { return Json::Null };
        let cased = |(path, pair): (Text, Json)| {
                let [held, made] = ["0", "1"].map(|it| (path.clone(), pair.part(it).clone()));
                let [held, made] = [held, made].map(|it| undone.iter().fold(it, |it, by| cast(it, refs, by)));
                (held.0, [held.1, made.1].into())
        };
        Json::Map(all.into_iter().map(cased).collect())
}
