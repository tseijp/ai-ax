use crate::mark::tidy;
use ai_ax_client_share::Json;
use alloc::vec::Vec;

pub(crate) fn lines(text: &str) -> Vec<(f64, f64)> {
        let step = |from: &mut f64, line: &str| {
                let at = *from;
                let end = at + line.encode_utf16().count() as f64;
                *from = end + 1.0;
                Some((at, end))
        };
        text.split('\n').scan(0.0, step).collect()
}

fn _same<'a>(a: impl Iterator<Item = &'a u16>, b: impl Iterator<Item = &'a u16>) -> usize {
        a.zip(b).take_while(|it| it.0 == it.1).count()
}

pub(crate) fn shifted(marks: &[Json], old: &str, new: &str) -> Vec<Json> {
        let [old, new] = [old, new].map(|it| it.encode_utf16().collect::<Vec<u16>>());
        let head = _same(old.iter(), new.iter());
        let most = old.len().min(new.len()) - head;
        let tail = _same(old.iter().rev().take(most), new.iter().rev().take(most));
        let [head, was, now] = [head, old.len() - tail, new.len() - tail].map(|it| it as f64);
        let one = |it: &Json| {
                let [from, to, rest @ ..] = it.list() else { return Json::Null };
                let (from, to) = (from.num().unwrap_or(0.0), to.num().unwrap_or(0.0));
                let start = if from < head { from } else { (from - was).max(0.0) + now };
                let stop = if to <= head { to } else if to >= was { to - was + now } else { head };
                [start.into(), stop.into()].into_iter().chain(rest.iter().cloned()).collect::<Vec<Json>>().into()
        };
        tidy(marks.iter().map(one).collect())
}
