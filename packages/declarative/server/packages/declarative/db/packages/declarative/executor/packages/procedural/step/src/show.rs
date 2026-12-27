use crate::state::Machine;
use ai_ax_server_db_share::Json;

pub(crate) fn view(it: &mut Machine, args: &Json) -> Option<Json> {
        let [Json::Text(name), rest @ ..] = args.list() else { return None };
        it.tree.views.keep(name, rest);
        it.queue.push((**name).into());
        None
}

pub(crate) fn show(it: &mut Machine, args: &Json) -> Option<Json> {
        let [Json::Text(name), rows] = args.list() else { return None };
        it.tree.views.show(name, rows.list().to_vec());
        None
}

pub(crate) fn touch(it: &mut Machine, args: &Json) -> Option<Json> {
        let names = it.tree.views.touched(args);
        it.queue.extend(names);
        None
}

pub(crate) fn set(it: &mut Machine, args: &Json) -> Option<Json> {
        it.tree.views.set(args);
        None
}

pub(crate) fn splice(it: &mut Machine, args: &Json) -> Option<Json> {
        it.tree.views.splice(args);
        None
}

pub(crate) fn drop(it: &mut Machine, args: &Json) -> Option<Json> {
        it.tree.views.drop(args.text().unwrap_or(""));
        None
}

pub(crate) fn track(it: &mut Machine, args: &Json) -> Option<Json> {
        it.tree.views.track(args.str("0"), args.get("1").cloned());
        None
}
