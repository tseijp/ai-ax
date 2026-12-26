use crate::ask::path;
use ai_ax_server_r2_executor_step_text::{show, splice};
use ai_ax_server_r2_executor_step_tree::Shelf;
use ai_ax_server_r2_share::{FOLDER, Json, Op, Row};

fn _first(found: Json) -> Json {
        found.items().into_iter().find(|it| *it != Json::Null).unwrap_or_default()
}

fn _taken(id: &str, kind: &Json, shelf: &Shelf, found: Json) -> Json {
        let is_over = *kind != FOLDER.into() && shelf.is_folder(id);
        if is_over { true.into() } else { _first(found) }
}

fn _synced(shelf: &mut Shelf, found: &Json, quota: &Json) -> Json {
        let used: f64 = found.list().iter().filter_map(|it| Row::Size.of(it).num()).sum();
        let bare = Json::map([("used", used.into())]);
        let made = if *quota == Json::Null { bare } else { bare.with("total", quota.clone()) };
        shelf.mirror(found, true);
        shelf.set("storage", made.clone());
        made
}

pub(crate) fn settle(op: Op, args: Json, shelf: &mut Shelf, reply: Json) -> Json {
        let id = path(&args, 0);
        let part = |at: usize| args.list().get(at).unwrap_or(&Json::Null);
        let text = |at: usize| part(at).text().unwrap_or("");
        let size = |at: usize| part(at).num().unwrap_or(0.0) as usize;
        match op {
                Op::Head | Op::Put => _first(reply),
                Op::Taken => _taken(&id, part(1), shelf, reply),
                Op::Dirs => {
                        shelf.mirror(&reply, false);
                        let top = reply.list().first().and_then(|it| Row::Path.of(it).text()).unwrap_or("");
                        if top.is_empty() { Json::Null } else { Json::word(top.trim_end_matches('/')) }
                }
                Op::Purge => shelf.purge(&id),
                Op::Mirror => shelf.mirror(part(0), false),
                Op::Ready if reply == Json::Null => reply,
                Op::Sync | Op::Ready => _synced(shelf, &reply, part(0)),
                Op::Find => shelf.find(&id).clone(),
                Op::Free => shelf.free(text(0), &path(&args, 1)).into(),
                Op::Past => shelf.past(),
                Op::Shift => {
                        shelf.shift(&id, &path(&args, 1));
                        Json::Null
                }
                Op::Pin => shelf.pin(&id),
                Op::Pop => shelf.pop(text(0)),
                Op::Set => {
                        shelf.set(text(0), part(1).clone());
                        Json::Null
                }
                Op::More => [part(0).list(), &[part(1).clone()]].concat().into(),
                Op::Show => show(text(0), size(1), part(2).is_true()),
                Op::Splice => splice(text(0), text(1), text(2)),
                Op::Say => args,
                _ => reply,
        }
}
