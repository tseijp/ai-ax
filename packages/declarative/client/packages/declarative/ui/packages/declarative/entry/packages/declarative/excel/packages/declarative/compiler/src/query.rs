use ai_ax_client_share_patch::{Json, said};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _name(value: &Json) -> String {
        format!("\"{}\"", said(value).replace('"', "\"\""))
}

fn _value(value: &Json) -> String {
        let text = if *value == Json::Null { String::new() } else { said(value) };
        format!("'{}'", text.replace('\'', "''"))
}

pub(crate) fn sql_of(event: &Json, facts: &Json) -> String {
        let cols = event.part("cols").list();
        let known = |it: &&Json| cols.contains(it);
        let shown: Vec<&Json> = facts.part("shown").list().iter().filter(known).collect();
        let list = if shown.is_empty() { cols.iter().collect() } else { shown };
        let names: Vec<String> = [Json::from("_id")].iter().chain(list).map(_name).collect();
        let [by, sort] = ["filterCol", "sortCol"].map(|it| Some(facts.part(it)).filter(known));
        let is_down = facts.str("sortDir") == "desc";
        let only =
                by.map(|it| format!(" where {} is {}", _name(it), _value(facts.part("filterVal")))).unwrap_or_default();
        let last = sort.map(|it| format!(" order by {} {}", _name(it), if is_down { "desc" } else { "asc" }));
        format!("select {} from {}{only}{}", names.join(", "), _name(event.part("page")), last.unwrap_or_default())
}
