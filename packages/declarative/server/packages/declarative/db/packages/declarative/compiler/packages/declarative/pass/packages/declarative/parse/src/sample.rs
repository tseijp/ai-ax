use crate::field::Field;
use crate::form::FORMS;
use crate::kind::Kind;
use ai_ax_server_db_compiler_pass_parse_share::{Json, SLOT};
use alloc::format;
use alloc::vec::Vec;

pub struct Sample {
        pub name: &'static str,
        pub inputs: Vec<&'static str>,
        pub op: Json,
        pub schemas: [Json; 3],
}

fn _given((at, (key, kind, is_needed)): (usize, &Field)) -> Json {
        let word = || Json::from(format!("${key}"));
        match kind {
                Kind::Text if *key == "name" => "link".into(),
                Kind::Word | Kind::Name | Kind::Cols | Kind::Text => word(),
                Kind::Flag => (*key != "down").into(),
                Kind::Count(..) if *key == "size" && !is_needed => 2.0.into(),
                Kind::Count(..) | Kind::Ids(_) => (SLOT + at as f64).into(),
                Kind::Names | Kind::Words | Kind::List if *key != "steps" => [word()].into(),
                Kind::Pair => [word(), word()].into(),
                Kind::Cells | Kind::Traits | Kind::Titles => Json::Map([(format!("${key}").into(), word())].into()),
                Kind::Marks => [[0.0.into(), 1.0.into(), "link".into(), word()].into()].into(),
                Kind::Looks => [[0.0.into(), 0.0.into(), "link".into(), word()].into()].into(),
                Kind::Side => Json::map([("text", word()), ("marks", Vec::new().into())]),
                Kind::Map => Json::Map(Vec::new()),
                _ => [[word()].into()].into(),
        }
}

fn _sample((name, form): &(&'static str, &[Field])) -> Sample {
        let given = form.iter().enumerate().map(|it| (it.1.0.into(), _given(it)));
        let op = Json::Map([("type".into(), (*name).into())].into_iter().chain(given).collect());
        let on = |col: Json| [Json::from("$page"), col, Json::Null, Json::Null, Json::Null].into();
        let cols: Vec<Json> =
                form.iter().filter(|it| it.0 != "name").map(|it| on(format!("${}", it.0).into())).collect();
        let schemas = [cols.into(), [on(Json::Null)].into(), Vec::new().into()];
        Sample { name, inputs: form.iter().map(|it| it.0).collect(), op, schemas }
}

pub fn samples() -> Vec<Sample> {
        FORMS.iter().map(_sample).collect()
}
