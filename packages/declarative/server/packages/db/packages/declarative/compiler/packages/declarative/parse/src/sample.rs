use crate::form::{FORMS, Field, Kind};
use ai_ax_server_db_share::{Json, SLOT};
use alloc::format;
use alloc::vec::Vec;

pub struct Sample {
        pub name: &'static str,
        pub inputs: Vec<&'static str>,
        pub op: Json,
        pub schemas: [Json; 3],
}

fn _given((at, (key, kind, _)): (usize, &Field)) -> Json {
        let word = || Json::from(format!("${key}"));
        match kind {
                Kind::Word | Kind::Name | Kind::Text => word(),
                Kind::Flag => true.into(),
                Kind::Count(..) => (SLOT + at as f64).into(),
                Kind::Names | Kind::Words | Kind::List if *key != "steps" => [word()].into(),
                Kind::Pair => [word(), word()].into(),
                Kind::Cells => Json::Map([(format!("${key}").into(), word())].into()),
                Kind::Marks => [[0.0.into(), 1.0.into(), word(), word()].into()].into(),
                Kind::Map => Json::Map(Vec::new()),
                _ => [[word()].into()].into(),
        }
}

fn _sample((name, form): &(&'static str, &[Field])) -> Sample {
        let given = form.iter().enumerate().map(|it| (it.1.0.into(), _given(it)));
        let op = Json::Map([("type".into(), (*name).into())].into_iter().chain(given).collect());
        let on = |col: Json| [Json::from("$page"), col, Json::Null, Json::Null, Json::Null].into();
        let cols: Vec<Json> = form.iter().filter(|it| it.0 != "name").map(|it| on(format!("${}", it.0).into())).collect();
        let schemas = [cols.into(), [on(Json::Null)].into(), Vec::new().into()];
        Sample { name, inputs: form.iter().map(|it| it.0).collect(), op, schemas }
}

pub fn samples() -> Vec<Sample> {
        FORMS.iter().map(_sample).collect()
}
