use crate::world::{Node, World};
use ai_ax_chore_lite_test_scene::{Page, inked, inks, near, quoted, ranked, sorted, span, window};
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

impl<N: Node> World<N> {
        fn _shown(&self, name: &str) -> Vec<Json> {
                (0..).map_while(|at| self.seen.get(&format!("{name}/{at}")).cloned()).collect()
        }
        fn _asked(&mut self, sql: String) -> Json {
                self.run(&[Json::map([("type", "query".into()), ("text", sql.into())])]).unwrap_or_default()
        }
        fn _ids(&mut self, op: &Json, page: &Page) -> Vec<f64> {
                let Some(by) = page.cols.iter().find(|it| *it == op.str("by")) else { return Vec::new() };
                let all = format!("select \"_id\", {} || '' from {}", quoted(by, '"'), quoted(&page.name, '"'));
                ranked(&self._asked(all), op.part("desc").is_true())
        }
        fn _read(&mut self, page: &Page) {
                let (cols, on) =
                        (page.cols.iter().map(|it| Json::word(it)).collect::<Vec<Json>>(), Json::word(&page.name));
                let find: Json =
                        if self.rand.is_one_in(4) { self.rand.text(self.region.text).into() } else { "".into() };
                let is_found = find.is_true();
                let view = span(&mut self.rand, Some(page)).with("scan", cols.clone()).with("search", find);
                let ask = |kind: &str| {
                        Json::map([("type", Json::word(kind)), ("page", on.clone()), ("view", view.clone())])
                };
                let [top, skip, to] = ["top", "skip", "to"].map(|it| view.part(it).num().unwrap_or(0.0));
                let is_known = page.cols.iter().any(|it| it == view.str("by"));
                let is_sorted = is_known || is_found || view.part("desc").is_true();
                let [top, until] = [top, to].map(|it| if is_sorted { Json::Null } else { it.into() });
                let wide = if is_sorted { to - skip + 1.0 } else { to };
                let bare = if is_found { view.clone() } else { view.clone().with("search", Json::Null) };
                let op = bare.with("top", top).with("until", until).with("size", wide);
                let ids = self._ids(&op, page);
                let want = self._asked(sorted(&op, page, &cols.clone().into(), &ids));
                let found = self.run(&[ask("read").with("cols", cols)]).map(|it| {
                        let bare = |row: &Json| Json::List(row.list()[1..].to_vec());
                        Json::List(it.part("rows").list().iter().map(bare).collect())
                });
                let note = || format!("read {view:?}\n    want {want:?}\n    seen {found:?}");
                self.report.is("view", found.as_ref() == Ok(&want), note);
                let whole = op.with("top", Json::Null).with("until", Json::Null).with("skip", 0.0).with("size", -1.0);
                self._seated(&whole, page, ask("seat"), &ids);
        }
        fn _seated(&mut self, op: &Json, page: &Page, ask: Json, ids: &[f64]) {
                let all = self._asked(sorted(op, page, &[Json::word("_id")].into(), ids));
                let row = 1.0 + self.rand.below(all.list().len() + 3) as f64;
                let want =
                        all.list().iter().position(|it| it.part("0").num() == Some(row)).map_or(-1.0, |it| it as f64);
                let at = self.run(&[ask.with("row", row)]);
                let is_so = at.as_ref().map(Json::num) == Ok(Some(want));
                self.report.is("view", is_so, || format!("seat {op:?} row {row} at {at:?} want {want:?}"));
        }
        fn _inked(&mut self, id: &str, page: &Page, rows: &[Json]) {
                let mut seen: Vec<String> =
                        ["marks", "styles"].iter().flat_map(|it| inks(&self._shown(&format!("{id}/{it}")))).collect();
                let mut want = inked(&self.now.facts, &page.name, rows);
                [&mut want, &mut seen].into_iter().for_each(|all| all.sort());
                self.report.is("ink", want == seen, || format!("{id} want {want:?}\n    seen {seen:?}"));
        }
        pub(crate) fn window(&mut self) {
                if let Some(page) = self.rand.pick(&self.now.pages).filter(|it| !it.cols.is_empty()).cloned() {
                        self._read(&page);
                }
                let id = self.rand.below(3);
                let op = window(&mut self.rand, &self.now.pages, id);
                let found = self.run(core::slice::from_ref(&op));
                let is_ok = found.is_ok() || self.now.pages.is_empty();
                self.report.is("view", is_ok, || format!("{op:?} {found:?}"));
                self.windows.retain(|it| it.0.part("id") != op.part("id"));
                let page = self.now.pages.iter().find(|it| it.name == op.str("page")).cloned();
                self.windows.extend(page.filter(|_| found.is_ok()).map(|it| (op, it.cols)));
        }
        pub(crate) fn look(&mut self) {
                let mut names: Vec<Json> = self.now.pages.iter().map(|it| [Json::word(&it.name)].into()).collect();
                let mut found = self._shown("pages");
                [&mut names, &mut found].into_iter().for_each(|all| all.sort_by_key(|it| format!("{it:?}")));
                self.report.is("view", names == found, || format!("pages {names:?} seen {found:?}"));
                for (op, cols) in core::mem::take(&mut self.windows) {
                        let on = self._shown(&format!("{}/page", op.str("id"))).pop().unwrap_or_default();
                        let page = self.now.pages.iter().find(|it| it.name == on.str("0")).cloned();
                        let mut shown = self._shown(&format!("{}/rows", op.str("id")));
                        let (Some(page), false) = (page, shown.is_empty()) else { continue };
                        let head = shown.remove(0);
                        let is_moved = page.cols != cols;
                        if is_moved {
                                shown.sort_by_key(|it| it.part("0").num().unwrap_or(0.0) as u32);
                        }
                        let ids = self._ids(&op, &page);
                        let sql = if is_moved { near(&page, &head, &shown) } else { sorted(&op, &page, &head, &ids) };
                        let want = self.run(&[Json::map([("type", "query".into()), ("text", sql.into())])]);
                        let is_same = want.as_ref().is_ok_and(|it| it.list() == shown);
                        self.report.is("view", is_same, || format!("{op:?}\n    want {want:?}\n    seen {shown:?}"));
                        self._inked(op.str("id"), &page, &shown);
                        self.windows.push((op, cols));
                }
        }
}
