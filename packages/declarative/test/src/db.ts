const _TABLES = `select m."name", i."name" from "sqlite_master" m, pragma_table_info(m."name") i left join "_style" o on o."page" = m."name" and o."row" = 0 and o."col" = i."name" and o."name" = 'order' where m."type" = 'table' and substr(m."name", 1, 1) <> '_' and m."name" not like 'sqlite!_%' escape '!' order by m."name", coalesce(cast(o."value" as real), i."cid"), i."cid"`

const _LOOKS = `select "page", "row", "col", "name", "value" from "_style" where "name" <> 'order' union all select "page", "row", "col", "name" || ' ' || "start" || '-' || "stop", "value" from "_mark" order by 1, 2, 3, 4`

type Run = (op: any) => Promise<any>

const _quoted = (name: string) => `"${name.replace(/"/g, '""')}"`

const _query = (run: Run, text: string): Promise<any[][]> => run({ type: 'query', text })

export const tables = async (run: Run) => {
        const heads = await _query(run, _TABLES)
        const names = [...new Set(heads.map(([page]) => page))]
        const looks = await _query(run, _LOOKS)
        const looksOf = (page: string) => looks.filter(([name]) => name.toLowerCase() === page.toLowerCase()).map((look) => look.slice(1))
        const read = async (page: string) => {
                const cols = heads.filter(([name, col]) => name === page && col !== '_id').map(([, col]) => col)
                return [page, { cols, looks: looksOf(page), rows: await _query(run, `select ${['_id', ...cols].map(_quoted).join(', ')} from ${_quoted(page)} order by "_id"`) }]
        }
        return Object.fromEntries(await Promise.all(names.map(read)))
}

export const checked = async (run: Run) => {
        const rows: any[][] = await run({ type: 'verify' })
        if (rows[0]?.[0] !== 'ok') throw new Error(`integrity: ${JSON.stringify(rows).slice(0, 200)}`)
        return 'ok'
}
