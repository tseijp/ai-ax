use crate::act::BARE;
use crate::check::gap;
use crate::world::{Node, World};
use ai_ax_chore_lite_test_scene::{dates, lasting, made, undated, user};
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _LOOSE: &str = "at";

const _PICKS: [&str; 5] = ["a", "it's", "x y", "日本", "q\\\"r"];

fn _listed(items: &[&str]) -> Json {
        format!("[\"{}\"]", items.join("\",\"")).into()
}

impl<N: Node> World<N> {
        fn _anew(&mut self, user: &str) {
                if !self.turned(user, "undo").is_ok_and(|it| it != Json::Null) {
                        return;
                }
                let (kinds, before, is_made) = self.made(user, 1);
                let [was, now] = lasting([&before.facts, &self.now.facts]);
                if !is_made || was == now || BARE.contains(&kinds[0]) {
                        return;
                }
                let want = self.now.clone();
                let found = self.turned(user, "redo");
                let note =
                        || format!("{user} redo after {kinds:?} {found:?}\n    {}", gap(&want.facts, &self.now.facts));
                self.report.is("round", found == Ok(Json::Null) && want == self.now, note);
        }
        pub(crate) fn both(&mut self) -> bool {
                let key = ["style", "Sheet", "0", "o'k", "kind"].map(String::from).to_vec();
                let kind = self.now.facts.get(&key).and_then(Json::text);
                let at = ["text", "multi"].iter().position(|it| Some(*it) == kind);
                let Some(is_multi) = at.filter(|_| self.rand.is_one_in(4)).map(|it| it == 1) else { return false };
                let (row, gone, base) = (1.0 + self.rand.below(3) as f64, self.rand.below(4), &_PICKS[..3]);
                let [new, own] = [3, 4].map(|at| &_PICKS[at..=at]);
                let mine: Vec<&str> = match (is_multi, base.get(gone)) {
                        (false, _) => [&base[..2], own].concat(),
                        (_, None) => [base, own].concat(),
                        (_, Some(gone)) => base.iter().copied().filter(|it| it != gone).collect(),
                };
                let other = if is_multi { [base, new].concat() } else { [new, &base[1..]].concat() };
                let want = if is_multi { [&mine[..], new].concat() } else { [new, &mine[1..]].concat() };
                let shown = |items: &[&str]| if is_multi { _listed(items) } else { items.join(" ").into() };
                let size = |items: &[&str]| items.join(" ").encode_utf16().count() as f64 + 1.0;
                let ends = |head: &[&str]| [size(head), size(head) + size(own) - 1.0];
                let cell = |user: &str, text: &[&str], was: Json, marks: Json| {
                        let head = [("id", Json::word(user)), ("page", "Sheet".into()), ("row", row.into())];
                        let more = [("col", "o'k".into()), ("text", shown(text)), ("was", was), ("marks", marks)];
                        made("cell", head.into_iter().chain(more).collect())
                };
                let (was, [from, to]) = (Json::map([("text", shown(base))]), ends(&mine[..2]));
                let bold: Json = [[from.into(), to.into(), "bold".into(), "1".into()].into()].into();
                let ops = [
                        cell("ann", base, Json::Null, Json::Null),
                        cell("bob", &other, was.clone(), Json::Null),
                        cell("ann", &mine, was, if is_multi { Json::Null } else { bold }),
                ];
                let is_made = ops.iter().all(|it| self.run(core::slice::from_ref(it)).is_ok());
                (self.now, self.is_edited) = (self.shot(), true);
                let (at, [from, to]) = (format!("{row}"), ends(&want[..2]));
                let held = |it: &Self| {
                        let key = ["cell", "Sheet", &at, "o'k"].map(String::from).to_vec();
                        it.now.facts.get(&key).cloned().unwrap_or(Json::Null)
                };
                let is_bold = |key: &Vec<String>| {
                        let ends = [4, 5].map(|it| key.get(it).and_then(|it| it.parse::<f64>().ok()));
                        let is_over = ends[0].is_some_and(|it| it <= from) && ends[1].is_some_and(|it| it >= to);
                        is_over && key[..4] == ["mark", "Sheet", &at, "o'k"] && key[6] == "bold"
                };
                let (found, is_dressed) = (held(self), is_multi || self.now.facts.keys().any(is_bold));
                let is_same = |found: &Json, items: &[&str]| {
                        let seen: Vec<&str> = found.text().unwrap_or("").split("\",\"").collect();
                        let is_in = |it: &&str| seen.iter().any(|on| on.trim_matches(['[', '"', ']']) == *it);
                        *found == shown(items) || (is_multi && seen.len() == items.len() && items.iter().all(is_in))
                };
                let note = || format!("{ops:?}\n    want {want:?} found {found:?} bold {is_dressed}");
                if !is_made || !self.report.is("both", is_same(&found, &want) && is_dressed, note) {
                        return true;
                }
                let (mine, turns) = (&mine[..], [("ann", "undo"), ("bob", "undo"), ("ann", "redo"), ("bob", "redo")]);
                for ((user, kind), items) in turns.into_iter().cycle().zip([&other, base, mine, &want, &other, base]) {
                        let (found, back) = (self.turned(user, kind), held(self));
                        let note = || format!("{user} {kind} {found:?} want {items:?} found {back:?}");
                        if !self.report.is("both", found.is_ok() && is_same(&back, items), note) {
                                break;
                        }
                }
                true
        }
        pub(crate) fn turn(&mut self) {
                let user = user(&mut self.rand, &self.region);
                if self.rand.is_one_in(5) {
                        return self._anew(user);
                }
                if self.rand.is_one_in(3) {
                        let kind = ["undo", "undo", "redo"][self.rand.below(3)];
                        let found = self.turned(user, kind);
                        let is_told = found.as_ref().map_or_else(|it| it.contains("changed since"), |_| true);
                        self.report.is("round", is_told, || format!("{found:?}"));
                        return;
                }
                let (before, count) = (self.now.clone(), 1 + self.rand.below(8));
                let mut once = dates(&before.facts);
                let mut is_done = |it: &mut Self, kind| {
                        let is_made = it.turned(user, kind).is_ok_and(|it| it != Json::Null);
                        once.extend(dates(&it.now.facts));
                        is_made
                };
                let done = (0..count).filter(|_| is_done(self, "undo")).count();
                self.sleep();
                let more = (0..done).filter(|_| is_done(self, "redo")).count();
                let mut sides = [&before.facts, &self.now.facts].map(|it| undated(it, &once));
                sides.iter_mut().for_each(|it| it.retain(|key, _| key.last().is_none_or(|it| it != _LOOSE)));
                let [want, seen] = sides;
                let note = || format!("{user} undo {done} redo {more}\n    {}", gap(&want, &seen));
                self.report.is("round", done == more && want == seen, note);
        }
}
