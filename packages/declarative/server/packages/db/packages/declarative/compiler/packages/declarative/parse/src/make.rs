use ai_ax_server_db_share::{Json, MUTE, Op, Text};
use alloc::vec::Vec;

pub(crate) const STYLE: &str = "_style";

pub(crate) const MARK: &str = "_mark";

pub(crate) const META: &str = "_meta";

pub(crate) fn node<const N: usize>(kind: &'static str, to: u8, args: [Json; N]) -> Json {
        Json::List([kind.into(), to.into()].into_iter().chain(args).collect())
}

pub(crate) fn texts(names: impl IntoIterator<Item = impl Into<Json>>) -> Json {
        Json::List(names.into_iter().map(Into::into).collect())
}

pub(crate) fn cond(cmp: &'static str, col: impl Into<Json>, value: impl Into<Json>) -> Json {
        [cmp.into(), col.into(), value.into()].into()
}

pub(crate) fn is(col: impl Into<Json>, value: impl Into<Json>) -> Json {
        cond("=", col, value)
}

pub(crate) fn any(conds: Vec<Json>) -> Json {
        ["or".into(), Json::List(conds)].into()
}

pub(crate) fn val(value: impl Into<Json>) -> Json {
        ["val".into(), value.into()].into()
}

pub(crate) fn cols(names: impl IntoIterator<Item = impl Into<Json>>) -> Vec<Json> {
        names.into_iter().map(|it| ["col".into(), it.into()].into()).collect()
}

pub(crate) fn select<const N: usize>(
        from: impl Into<Json>,
        cols: impl Into<Json>,
        by: impl Into<Json>,
        order: [&'static str; N],
) -> Json {
        let order = order.map(|it| [it.into(), false.into(), false.into()].into()).into();
        [cols.into(), from.into(), by.into(), order, Json::Null, 0u8.into()].into()
}

pub(crate) fn pick(to: u8, select: Json) -> Json {
        node("pick", to, [select])
}

pub(crate) fn view(name: &str, head: Json, select: Json, on: Json) -> Json {
        node("view", MUTE, [Json::word(name), head, select, Json::Null, on])
}

pub(crate) fn insert(to: impl Into<Json>, cols: Json, rows: impl Into<Json>) -> Json {
        node("insert", MUTE, [to.into(), cols, rows.into(), Json::Null])
}

pub(crate) fn upsert<const N: usize>(to: &'static str, keys: [&'static str; N], row: Vec<Json>) -> Json {
        let cols = keys.into_iter().chain(["value"]);
        node("insert", MUTE, [to.into(), texts(cols), [Json::List(row)].into(), texts(keys)])
}

pub(crate) fn next(value: impl Into<Json>) -> Json {
        make(Op::Next, value)
}

pub(crate) fn update(to: impl Into<Json>, set: impl Into<Json>, by: impl Into<Json>) -> Json {
        node("update", MUTE, [to.into(), set.into(), by.into()])
}

pub(crate) fn delete(from: impl Into<Json>, by: impl Into<Json>) -> Json {
        node("delete", MUTE, [from.into(), by.into()])
}

pub(crate) fn shape<const N: usize>(kind: &'static str, names: [&str; N]) -> Json {
        node(kind, MUTE, names.map(Json::word))
}

pub(crate) fn style(page: &str, row: &Json, col: &str, name: &str, value: Json) -> Json {
        let row = [Json::word(page), row.clone(), Json::word(col), Json::word(name), value].into();
        upsert(STYLE, ["page", "row", "col", "name"], row)
}

pub(crate) fn raw(to: u8, text: impl Into<Json>) -> Json {
        node("raw", to, [text.into(), Json::Null, false.into(), Json::Null])
}

pub(crate) fn seen(path: impl Into<Text>) -> Json {
        Json::Ref(path.into())
}

pub(crate) fn put(to: u8, op: Op, args: impl Into<Json>) -> Json {
        node("do", to, [(op as u8).into(), args.into()])
}

pub(crate) fn make(op: Op, args: impl Into<Json>) -> Json {
        put(MUTE, op, args)
}

pub(crate) fn say(value: impl Into<Json>) -> Json {
        put(0, Op::Say, value)
}

pub(crate) fn need(path: &'static str, text: impl Into<Json>) -> Json {
        make(Op::Need, [seen(path), text.into()])
}

pub(crate) fn when(left: impl Into<Text>, cmp: &'static str, right: impl Into<Json>, to: &'static str) -> Json {
        node("when", MUTE, [to.into(), [seen(left), cmp.into(), right.into()].into()])
}

pub(crate) fn jump(to: &'static str) -> Json {
        node("jump", MUTE, [to.into()])
}

pub(crate) fn label(name: &'static str) -> Json {
        node("label", MUTE, [name.into()])
}
