use crate::text::Text;
use ai_ax_server_db_share::Json;

const _RANK: &str = "case when {} > '' and not {} glob '*[^0-9.]*' then cast({} as real) \
when {} glob '[-+ ¥￥$.0-9]*' and not trim({}, ' +-¥￥$%円') glob '*[^0-9.,]*' \
then cast(replace(replace(ltrim({}, ' ￥$+'), '¥', ''), ',', '') as real) \
when {} glob '[12][0-9][0-9][0-9][-/年][0-9]*' and not {} glob '?????[0-9][0-9][0-9]*' \
then (cast({} as integer) * 12 + cast(substr({}, 6) as integer)) * 31 \
+ cast(substr(ltrim(substr({}, 6), '0123456789'), 2) as integer) \
+ cast(substr(ltrim(substr(ltrim(substr({}, 6), '0123456789'), 2), '0123456789'), 2) as integer) / 24.0 \
when {} > '' then 9e307 else ";

pub(crate) fn ranked(out: &mut Text, col: &Json, is_desc: bool) {
        for (at, it) in _RANK.split("{}").enumerate() {
                if at > 0 {
                        out.name(col);
                }
                out.put(it);
        }
        out.put(if is_desc { "-9e999 end desc, " } else { "9e999 end, " }).name(col).put(" collate nocase");
}
