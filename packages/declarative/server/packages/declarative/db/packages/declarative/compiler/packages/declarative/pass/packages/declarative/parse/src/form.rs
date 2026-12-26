use crate::field::{
        CELL, CELLS, COL, COL_ADD, COLS, FIND, Field, GROW, ID, IDS, NAME, NAMES, NOW, PAGE, PAINT, ROW, ROW_ADD, ROWS,
        SEEN, SQL, STYLE, TURN, VALUE, VIEW, WHO, WINDOW,
};
use crate::kind::{Kind, is_kind};
use ai_ax_server_db_compiler_pass_parse_share::{Json, misworn};
use alloc::format;
use alloc::string::String;

const _RULE: &str =
        " (a name has 1 to 64 letters, does not start with _ or sqlite_, is not constructor, and is not repeated)";

pub(crate) const FORMS: [(&str, &[Field]); 37] = [
        ("open", &[]),
        ("save", &[("light", Kind::Flag, false)]),
        ("verify", &[]),
        ("publish", &[]),
        ("window", &WINDOW),
        ("read", &[PAGE, COLS, SEEN]),
        ("seat", &[PAGE, ROW, SEEN]),
        ("find", &FIND),
        ("leave", &[ID]),
        ("page.add", &[WHO, PAGE, ("names", Kind::Names, false), TURN]),
        ("page.del", &[WHO, PAGE, TURN]),
        ("page.name", &[WHO, PAGE, NAME, TURN]),
        ("page.copy", &[WHO, PAGE, NAME, ("bare", Kind::Flag, false), TURN]),
        ("col.add", &COL_ADD),
        ("col.del", &[WHO, PAGE, ("col", Kind::Cols, true), TURN]),
        ("col.name", &[WHO, PAGE, COL, NAME, TURN]),
        ("col.clear", &[WHO, PAGE, COL, TURN]),
        ("row.add", &ROW_ADD),
        ("row.copy", &[WHO, PAGE, ROW, TURN]),
        ("row.del", &[WHO, PAGE, IDS, VIEW, TURN]),
        ("row.clear", &[WHO, PAGE, ROW, TURN]),
        ("cell", &CELL),
        ("cells", &CELLS),
        ("paint", &PAINT),
        ("style", &STYLE),
        ("meta", &[("key", Kind::Text, false), VALUE, ("patch", Kind::Cells, false), ("under", Kind::Text, false)]),
        ("import", &[WHO, PAGE, NAMES, ROWS, GROW, NOW, TURN]),
        ("absorb", &[PAGE, NAMES, ROWS]),
        ("undo", &[WHO]),
        ("redo", &[WHO]),
        ("blend", &[WHO, ("redo", Kind::Flag, true), ("notes", Kind::List, true)]),
        ("log", &[WHO, ("from", Kind::Map, true), ("to", Kind::Map, true), TURN]),
        ("forget", &[]),
        ("sql", &[SQL]),
        ("exec", &[SQL]),
        ("query", &[SQL, ("params", Kind::List, false), ("names", Kind::Map, false)]),
        ("apply", &[("steps", Kind::List, true)]),
];

pub fn check(op: &Json) -> Result<(), String> {
        let kind = op.str("type");
        let form = FORMS.iter().find(|it| it.0 == kind).ok_or_else(|| format!("unknown op: {kind}"))?;
        let is_bad = |it: &&Field| match op.part(it.0) {
                Json::Null => it.2,
                value => !is_kind(it.1, value),
        };
        let hint = |it: &Field| {
                if matches!(it.1, Kind::Name | Kind::Names | Kind::Cols | Kind::Titles) { _RULE } else { "" }
        };
        let bad = form.1.iter().find(is_bad).map(|it| format!("invalid {kind}.{}{}", it.0, hint(it)));
        bad.or_else(|| ["marks", "looks"].iter().find_map(|it| misworn(op.part(it)))).map_or(Ok(()), Err)
}
