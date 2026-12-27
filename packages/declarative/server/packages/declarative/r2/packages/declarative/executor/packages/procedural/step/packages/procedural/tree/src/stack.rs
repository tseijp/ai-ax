use crate::name::is_within;
use crate::shelf::Shelf;
use ai_ax_server_r2_share::Json;
use alloc::string::ToString;
use alloc::vec::Vec;

fn _slots(it: &Json) -> Vec<&str> {
        let own = it.part("from").text();
        it.list().iter().chain(it.part("ops").list()).flat_map(_slots).chain(own).collect()
}

impl Shelf {
        pub fn pin(&mut self, id: &str) -> Json {
                let mut pins = self.get("pins").list().to_vec();
                let size = pins.len();
                pins.retain(|it| it.text() != Some(id));
                let is_pinned = pins.len() == size;
                pins.extend(is_pinned.then(|| Json::word(id)));
                self.set("pins", pins.into());
                is_pinned.into()
        }
        pub fn note(&mut self, at: u32, args: Json) {
                self.backs.push((at, args));
        }
        pub fn close(&mut self, at: u32) {
                let (own, rest) = core::mem::take(&mut self.backs).into_iter().partition(|it| it.0 == at);
                self.backs = rest;
                let own: Vec<(u32, Json)> = own;
                let Some((_, last)) = own.last() else { return };
                let ops = own.iter().rev().map(|it| it.1.part("1").clone()).collect();
                self._push(last.str("0"), ops, last.part("2").num().unwrap_or(0.0) as usize, last.str("3"));
        }
        fn _push(&mut self, stack: &str, ops: Vec<Json>, depth: usize, group: &str) {
                let mut held = self.get(stack).list().to_vec();
                let old = held.pop_if(|it| !group.is_empty() && it.str("group") == group).unwrap_or_default();
                let olds = old.part("ops").list();
                let is_in = |it: &Json| olds.iter().any(|old| is_within(it.str("id"), old.str("id")));
                let ops: Vec<Json> = ops.into_iter().filter(|it| !is_in(it)).chain(olds.iter().cloned()).collect();
                let many = || [("type", "many".into()), ("group", Json::word(group)), ("ops", ops.clone().into())];
                let is_one = group.is_empty() && ops.len() == 1;
                held.push(if is_one { ops[0].clone() } else { Json::map(many()) });
                self.set(stack, held.split_off(held.len().saturating_sub(depth)).into());
        }
        pub fn pop(&mut self, stack: &str) -> Json {
                let mut held = self.get(stack).list().to_vec();
                let last = held.pop();
                if last.is_some() {
                        self.set(stack, held.into());
                }
                self.last = last.unwrap_or_default();
                self.last.clone()
        }
        pub fn past(&self) -> Json {
                let backs = self.backs.iter().map(|it| it.1.part("1"));
                let all = [self.get("undo"), self.get("redo"), &self.last].into_iter().chain(backs);
                let held: Vec<&str> = all.flat_map(_slots).collect();
                let is_free = |it: &alloc::string::String| !held.contains(&&**it);
                (0..).map(|at: u32| at.to_string()).find(is_free).unwrap_or_default().into()
        }
}
