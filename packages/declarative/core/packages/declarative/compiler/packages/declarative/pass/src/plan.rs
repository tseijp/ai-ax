use ai_ax_core_share::{BIND, BOTH, GOT, Item, Json, MUTE, Op, SIDES, Text, print};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

struct Plan<'a> {
        sides: &'a Json,
        names: Vec<Json>,
        slots: Vec<Text>,
        out: Vec<Item>,
        here: &'a str,
}

fn _word(value: &Json) -> String {
        value.text().map_or_else(|| if *value == Json::Null { String::new() } else { print(value) }, String::from)
}

fn _side<'a>(sides: &'a Json, name: &Json) -> Result<&'a str, String> {
        let name = name.text().unwrap_or("");
        let side = sides.part(name).text().filter(|it| SIDES.contains(it));
        side.ok_or_else(|| format!("unknown device: {name}"))
}

impl Plan<'_> {
        fn _marked(&mut self, name: &str, value: &Json, gets: &mut Vec<Json>) -> Option<Json> {
                let path = _word(value);
                match name {
                        "$reg" => Some(Json::Ref(path.into())),
                        "$acc" if path.is_empty() => Some(Json::Ref("0".into())),
                        "$acc" => Some(Json::Ref(format!("0.{path}").into())),
                        "$get" => {
                                let key = self._lowered(value, &mut Vec::new());
                                let at = gets.iter().position(|it| *it == key).unwrap_or(gets.len());
                                if at == gets.len() {
                                        gets.push(key);
                                }
                                Some(Json::Ref(format!("{GOT}.{at}").into()))
                        }
                        "$" => {
                                if !self.slots.iter().any(|it| **it == *path) {
                                        self.slots.push(path.clone().into());
                                }
                                Some(Json::Ref(format!("{BIND}.{path}").into()))
                        }
                        _ => None,
                }
        }
        fn _lowered(&mut self, value: &Json, gets: &mut Vec<Json>) -> Json {
                match value {
                        Json::Map(items) => {
                                let mark = if let [(name, value)] = &items[..] {
                                        self._marked(name, value, gets)
                                } else {
                                        None
                                };
                                let one = |it: &(Text, Json)| (it.0.clone(), self._lowered(&it.1, gets));
                                mark.unwrap_or_else(|| Json::Map(items.iter().map(one).collect()))
                        }
                        Json::List(items) => Json::List(items.iter().map(|it| self._lowered(it, gets)).collect()),
                        value => value.clone(),
                }
        }
        fn _args(&mut self, args: &Json) -> Json {
                let mut gets = Vec::new();
                let args = self._lowered(args, &mut gets);
                if !gets.is_empty() {
                        self.out.push(Item::Do(Op::Get, GOT, gets.into()));
                }
                args
        }
        fn _go(&mut self, name: &Json) -> Result<(), String> {
                let side = _side(self.sides, name)?;
                if side == SIDES[0] && !self.here.is_empty() {
                        self.out.push(Item::Do(Op::Free, MUTE, Json::Null));
                }
                if side != SIDES[0] && self.here != side {
                        self.out.push(Item::Do(Op::Go, 0, [Json::word(side)].into()));
                }
                if side == SIDES[1] && self.here != side {
                        self.out.push(Item::Do(Op::Hold, MUTE, self.names.clone().into()));
                }
                self.here = if side == SIDES[0] { "" } else { SIDES[if side == SIDES[1] { 1 } else { 2 }] };
                Ok(())
        }
        fn _put(&mut self, item: Item) -> Result<(), String> {
                if let Item::Label(_) = item {
                        self.here = "";
                }
                let made = match item {
                        Item::Do(op, to, args) => {
                                if op == Op::Dev {
                                        self._go(&args.list()[0])?;
                                }
                                let args = self._args(&args);
                                Item::Do(op, if to > 0 && to < BOTH { to | BOTH } else { to }, args)
                        }
                        Item::Hop(Op::Unless, _, label) => {
                                Item::Hop(Op::Unless, [Json::Ref("0".into()), "?".into(), Json::Null].into(), label)
                        }
                        Item::Hop(op, args, label) => Item::Hop(op, self._args(&args), label),
                        label => label,
                };
                self.out.push(made);
                Ok(())
        }
}

fn _locked(items: &[Item], sides: &Json) -> Vec<Json> {
        let mut out = Vec::new();
        for it in items {
                let Item::Do(Op::Dev, _, args) = it else { continue };
                let name = &args.list()[0];
                if _side(sides, name) == Ok(SIDES[1]) && !out.contains(name) {
                        out.push(name.clone());
                }
        }
        out
}

pub(crate) fn plan(items: Vec<Item>, sides: &Json) -> Result<Vec<Item>, String> {
        let names = _locked(&items, sides);
        let mut plan = Plan { sides, names, slots: Vec::new(), out: Vec::new(), here: "" };
        items.into_iter().try_for_each(|it| plan._put(it))?;
        let bind = Json::Map(plan.slots.into_iter().map(|it| (it, Json::Null)).collect());
        let bind = (bind != Json::Map(Vec::new())).then_some(Item::Do(Op::Bind, BIND, bind));
        Ok(bind.into_iter().chain(plan.out).collect())
}
