use ai_ax_client_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

fn _is_blank(row: &[Json]) -> bool {
        matches!(row, [Json::Text(text)] if text.is_empty())
}

pub(crate) fn to_rows(text: &str) -> Vec<Json> {
        let mut chars = text.trim_start_matches('\u{feff}').chars().peekable();
        let (mut rows, mut row, mut cell) = (Vec::<Vec<Json>>::new(), Vec::new(), String::new());
        let mut is_quoted = false;
        while let Some(it) = chars.next() {
                let is_twice = is_quoted && it == '"' && chars.peek() == Some(&'"');
                match it {
                        '"' if is_twice => cell.extend(chars.next()),
                        '"' => is_quoted = !is_quoted,
                        _ if is_quoted => cell.push(it),
                        ',' => row.push(core::mem::take(&mut cell).into()),
                        '\n' => {
                                row.push(core::mem::take(&mut cell).into());
                                rows.push(core::mem::take(&mut row));
                        }
                        '\r' => {}
                        _ => cell.push(it),
                }
        }
        row.push(cell.into());
        rows.push(row);
        rows.into_iter().filter(|it| !_is_blank(it)).map(Json::from).collect()
}

pub(crate) fn to_grid(text: &str) -> Vec<Vec<Json>> {
        let plain = text.replace('\r', "");
        let body = plain.strip_suffix('\n').unwrap_or(&plain);
        body.split('\n').map(|line| line.split('\t').map(Json::word).collect()).collect()
}
