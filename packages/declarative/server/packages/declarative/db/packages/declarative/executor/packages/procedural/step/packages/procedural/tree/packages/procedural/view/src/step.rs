use ai_ax_server_db_share::{Json, print};
use alloc::collections::BTreeMap;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
pub(crate) struct Rule {
        pub(crate) tags: Vec<String>,
        pub(crate) head: Json,
        pub(crate) query: Json,
        pub(crate) on: String,
        pub(crate) is_keyed: bool,
}

#[derive(Default)]
pub(crate) struct View {
        pub(crate) rule: Rule,
        pub(crate) rows: Vec<Json>,
}

pub(crate) enum Step {
        Rule(String, Option<Rule>),
        Rows(String, Vec<Json>),
        Cell(String, [usize; 2], Json),
        Op(String, Option<Json>),
}

pub(crate) type Ops = BTreeMap<String, Json>;

pub(crate) fn undo(views: &mut BTreeMap<String, View>, ops: &mut Ops, step: Step) {
        match step {
                Step::Rule(name, None) => _ = views.remove(&name),
                Step::Rule(name, Some(rule)) => views.entry(name).or_default().rule = rule,
                Step::Rows(name, rows) => views.entry(name).or_default().rows = rows,
                Step::Cell(name, [at, spot], old) => {
                        let row = views.get_mut(&name).and_then(|it| it.rows.get_mut(at));
                        row.and_then(|it| it.at(spot)).into_iter().for_each(|it| it.clone_from(&old));
                }
                Step::Op(id, None) => _ = ops.remove(&id),
                Step::Op(id, Some(op)) => _ = ops.insert(id, op),
        }
}

pub(crate) fn held(query: &Json, rows: &[Json]) -> Json {
        let ids: Vec<Json> = rows.iter().map(|it| it.part("0")).filter(|it| it.num().is_some()).cloned().collect();
        let params = [query.part("2").list(), &[print(&ids.into()).into()]].concat();
        [query.part("0").clone(), query.part("1").clone(), params.into()].into()
}
