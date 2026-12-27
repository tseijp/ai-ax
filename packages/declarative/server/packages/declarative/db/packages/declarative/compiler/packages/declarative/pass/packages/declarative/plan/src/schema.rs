pub(crate) const STYLE: &str = "_style";

pub(crate) const MARK: &str = "_mark";

pub(crate) const META: &str = "_meta";

pub(crate) const SCHEMA: &str = r#"select m."name", i."name", w."value", k."value", o."value" from "sqlite_master" m left join pragma_table_info(m."name") i on i."cid" > 0 left join "_style" w on w."page" = m."name" and w."row" = 0 and w."col" = i."name" and w."name" = 'width' left join "_style" k on k."page" = m."name" and k."row" = 0 and k."col" = i."name" and k."name" = 'kind' left join "_style" o on o."page" = m."name" and o."row" = 0 and o."col" = i."name" and o."name" = 'order' where m."type" = 'table' and substr(m."name", 1, 1) <> '_' and lower(substr(m."name", 1, 7)) <> 'sqlite_' order by m."rowid", i."cid""#;

pub(crate) const ORPHANS: &str = r#"select coalesce(group_concat(printf('delete from "%w" where "page" = %Q and "row" > 0 and "row" not in (select "_id" from "%w");', t."column1", m."name", m."name"), ''), '') from "sqlite_master" m, (values ('_style'), ('_mark')) t where m."type" = 'table' and substr(m."name", 1, 1) <> '_' and lower(substr(m."name", 1, 7)) <> 'sqlite_'"#;
