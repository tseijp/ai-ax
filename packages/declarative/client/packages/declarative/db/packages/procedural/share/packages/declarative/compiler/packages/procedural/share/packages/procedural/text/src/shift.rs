use crate::mark::{is_held, painted, tidy};
use ai_ax_client_share_patch::{Json, is_block, spanned};
use alloc::string::String;
use alloc::vec::Vec;

const _BREAK: u16 = 10;

fn _is_over(name: &str, [from, to]: [f64; 2], [head, was]: [f64; 2], is_start: bool) -> bool {
        let (is_left, is_own) = (from < head && head <= to, from == head && head < to);
        match name {
                "link" => false,
                _ if is_block(name) => {
                        if is_start {
                                from == head
                        } else {
                                is_left
                        }
                }
                _ if was > head => from <= head && head < to,
                _ => is_left || (is_start && is_own),
        }
}

fn _units(text: &str) -> Vec<u16> {
        text.encode_utf16().collect()
}

fn _typed(old: &[u16], new: &[u16], at: usize) -> Option<[usize; 3]> {
        let now = at + new.len().checked_sub(old.len())?;
        let is_so = old.get(..at)? == new.get(..at)? && old[at..] == new[now..];
        is_so.then_some([at, at, now])
}

pub fn shifted(marks: &[Json], [old, new]: [&str; 2], caret: Option<f64>) -> Vec<Json> {
        let [old, new] = [old, new].map(_units);
        let [head, was, now] =
                caret.and_then(|it| _typed(&old, &new, it as usize)).unwrap_or_else(|| spanned(&old, &new));
        let is_end = |text: &[u16]| text.last().is_none_or(|it| *it == _BREAK);
        let (is_start, is_broken) = (is_end(&old[..head]), head < now && is_end(&new[..now]));
        let room = (new.len() + usize::from(is_end(&new))) as f64;
        let [head, was, now] = [head, was, now].map(|it| it as f64);
        let one = |it: &Json| {
                let (from, to) = (it.part("0").num().unwrap_or(0.0), it.part("1").num().unwrap_or(0.0));
                let (name, is_over) = (it.str("2"), _is_over(it.str("2"), [from, to], [head, was], is_start));
                let start = if from < head || is_over { from } else { (from - was).max(0.0) + now };
                let stop = if to >= was { to - was + now } else { to.min(head) };
                let is_next = is_broken && is_block(name) && name != "heading";
                let least = if is_next { now + 1.0 } else { now };
                let stop = if is_over {
                        stop.max(least)
                } else if to <= head {
                        to
                } else {
                        stop
                };
                [&[start.into(), stop.min(room).into()], it.span(2, usize::MAX)].concat().into()
        };
        let (held, firm): (Vec<&Json>, Vec<&Json>) = marks.iter().partition(|it| is_held(it));
        let held = held.into_iter().filter(|it| head == was && it.part("0").num() == Some(head));
        held.fold(tidy(firm.into_iter().map(one).collect()), |out, it| {
                painted(&out, head, now, it.str("2"), it.part("3"))
        })
}

pub fn pasted(args: &Json) -> Json {
        let ([old, new], marks) =
                ([args, args.part("found")].map(|it| _units(it.str("text"))), args.part("marks").list());
        let [start, stop] = ["start", "stop"].map(|it| (args.part(it).num().unwrap_or(0.0) as usize).min(old.len()));
        let text = String::from_utf16_lossy(&[&old[..start], &new, &old[stop..]].concat());
        let is_head = old[..start].last().is_none_or(|it| *it == _BREAK);
        let [from, to, size] = [start, stop, new.len()].map(|it| it as f64);
        let one = |start: f64, stop: f64, it: &Json| {
                Json::List([&[start.into(), stop.into()], it.span(2, usize::MAX)].concat())
        };
        let ends = |it: &Json| (it.part("0").num().unwrap_or(0.0), it.part("1").num().unwrap_or(0.0));
        let (blocks, inks): (Vec<Json>, Vec<Json>) = marks.iter().cloned().partition(|it| is_block(it.str("2")));
        let split = |it: &Json| {
                let (low, high) = ends(it);
                [one(low, high.min(from), it), one(low.max(to) - to + from + size, high - to + from + size, it)]
        };
        let given = args.part("found").part("marks").list().iter().map(|it| (ends(it), it));
        let given: Vec<Json> = given
                .filter(|(at, it)| !is_block(it.str("2")) || at.0 > 0.0 || is_head)
                .map(|(at, it)| one(at.0 + from, at.1 + from, it))
                .collect();
        let is_over = |it: &Json| given.iter().any(|on| on.str("2") == it.str("2") && ends(on).0 == ends(it).0);
        let kept = shifted(&blocks, [args.str("text"), &text], None).into_iter().filter(|it| !is_over(it));
        let marks = tidy(kept.chain(inks.iter().flat_map(split)).chain(given.iter().cloned()).collect());
        Json::map([
                ("text", text.into()),
                ("marks", marks.into()),
                ("start", (from + size).into()),
                ("stop", (from + size).into()),
        ])
}
