use crate::item::{Items, clear, found, into, join, kept, label, leave, reg, run, say, when};
use ai_ax_server_r2_share::{FOLDER, Json, Op, TRASH, parent_of};

fn _is_gone(dir: &Json) -> bool {
        dir.text().and_then(|it| it.strip_prefix(TRASH)).is_some_and(|it| it.is_empty() || it.starts_with('/'))
}

fn _shifted(given: &Json, dest: &Json, is_gone: bool) -> Items {
        let id = given.part("id");
        let shut = |at: &Json| is_gone.then(|| run(Op::Shut, [at.clone()])).into_iter().collect::<Items>();
        let mark = [[dest.clone(), "/".into()].into(), "".into(), Json::map([("kind", FOLDER.into())])];
        let moved = [
                into(Op::Move, 4, [id.clone(), dest.clone()]),
                when(reg("1.kind"), "=", FOLDER, "file"),
                run(Op::Put, mark),
                label("file"),
                when(reg("4"), "=", 0u8, "moved"),
                when(reg("1.kind"), "!=", FOLDER, "moved"),
                run(Op::Fail, ["missing: ".into(), id.clone()]),
                label("moved"),
                run(Op::Shift, [id.clone(), dest.clone()]),
        ];
        let back = [("type", "relocate".into()), ("id", dest.clone()), ("to", id.clone())];
        join([clear(given, dest), shut(id), moved.into(), kept(given, back), shut(dest)])
}

fn _free(name: Json, dir: Json) -> Items {
        [into(Op::Free, 2, [name, dir])].into()
}

fn _said(text: &'static str) -> Items {
        [say([("text", text.into()), ("id", reg("2")), ("name", reg("1.name"))])].into()
}

pub(crate) fn moved(given: &Json) -> Items {
        let (id, dir) = (given.part("id"), given.part("dir"));
        let is_in = dir == id || dir.text().zip(id.text()).is_some_and(|it| it.0.starts_with(&[it.1, "/"].concat()));
        let here = when(reg("1.trashed"), "!=", true, "missing");
        if is_in {
                let say = say([("text", "cannot move into itself".into()), ("id", id.clone())]);
                return found(given, [here, say].into());
        }
        let done = [("text", "moved".into()), ("id", reg("2")), ("name", reg("1.name")), ("dir", dir.clone())];
        let same = say([("text", "already there".into()), ("id", id.clone()), ("dir", dir.clone())]);
        let body = [
                [here, when(reg("1.parent"), "!=", dir.clone(), "already")].into(),
                _free(reg("1.name"), dir.clone()),
                _shifted(given, &reg("2"), _is_gone(dir)),
                [say(done)].into_iter().chain(leave("already")).chain([same]).collect(),
        ];
        found(given, join(body))
}

pub(crate) fn renamed(given: &Json) -> Items {
        let (id, name) = (given.part("id"), given.part("name"));
        let done = |id: Json| say([("text", "renamed".into()), ("id", id)]);
        if *name == "".into() {
                return found(given, [done(id.clone())].into());
        }
        let dir = Json::word(parent_of(id.text().unwrap_or("")));
        let body = [
                [when(reg("1.name"), "!=", name.clone(), "same")].into(),
                _free(name.clone(), dir),
                _shifted(given, &reg("2"), false),
                [done(reg("2"))].into_iter().chain(leave("same")).chain([done(id.clone())]).collect(),
        ];
        found(given, join(body))
}

pub(crate) fn removed(given: &Json) -> Items {
        let id = given.part("id");
        let gone = [
                when(reg("1.trashed"), "=", true, "trash"),
                run(Op::Purge, [id.clone()]),
                say([("text", "deleted".into()), ("id", id.clone()), ("name", reg("1.name"))]),
        ];
        let free = _free(reg("1.name"), [TRASH.into(), "/".into(), reg("1.parent")].into());
        let body = [gone.into(), leave("trash").into(), free, _shifted(given, &reg("2"), true), _said("trashed")];
        found(given, join(body))
}

pub(crate) fn restored(given: &Json) -> Items {
        let here = when(reg("1.trashed"), "=", true, "missing");
        let free = _free(reg("1.name"), reg("1.parent"));
        found(given, join([[here].into(), free, _shifted(given, &reg("2"), false), _said("restored")]))
}

pub(crate) fn relocated(given: &Json) -> Items {
        let to = given.part("to");
        let shift = if to == given.part("id") { Items::new() } else { _shifted(given, to, _is_gone(to)) };
        found(given, join([shift, [say([("text", "moved".into()), ("id", to.clone())])].into()]))
}
