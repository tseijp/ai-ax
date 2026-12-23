use crate::shelf::Shelf;
use ai_ax_server_r2_share::Json;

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
        pub fn push(&mut self, stack: &str, op: &Json, depth: usize) {
                let held = self.get(stack).list();
                let from = (held.len() + 1).saturating_sub(depth);
                let made = [&held[from..], core::slice::from_ref(op)].concat();
                self.set(stack, made.into());
        }
        pub fn pop(&mut self, stack: &str) -> Json {
                let mut held = self.get(stack).list().to_vec();
                let last = held.pop();
                if last.is_some() {
                        self.set(stack, held.into());
                }
                last.unwrap_or_default()
        }
}
