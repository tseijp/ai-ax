use alloc::format;
use alloc::string::String;

fn _size(text: &str) -> usize {
        text.find(|it: char| !it.is_ascii_digit()).unwrap_or(text.len())
}

fn _near(text: &str, most: u32) -> Option<(u32, &str)> {
        let (own, rest) = text.split_at(_size(text));
        own.parse().ok().filter(|it| own.len() < 3 && (1..=most).contains(it)).map(|it| (it, rest))
}

fn _year(text: &str, now: &str) -> Option<String> {
        let (month, rest) = _near(text, 12)?;
        let mark = if rest.starts_with('月') { '年' } else { '/' };
        let (_, rest) = _near(rest.strip_prefix(['/', '月'])?, 31)?;
        let is_next = month == 1 && now.get(5..10) == Some("12-31");
        let year = now.get(..4)?.parse::<u32>().ok()? + u32::from(is_next);
        (!rest.starts_with('/')).then(|| format!("{year}{mark}"))
}

pub(crate) fn dashed(text: &str) -> String {
        let day = _near(text.trim(), 12).and_then(|it| _near(it.1.strip_prefix('-')?, 31));
        if day.is_some_and(|it| it.1.is_empty()) { text.replace('-', "/") } else { text.into() }
}

pub(crate) fn dated(text: &str, now: &str) -> String {
        let (mut out, mut last) = (String::new(), ' ');
        for (at, it) in text.char_indices() {
                let is_first = it.is_ascii_digit() && !last.is_ascii_digit() && !"/年.:".contains(last);
                out.extend(is_first.then(|| _year(&text[at..], now)).flatten());
                out.push(it);
                last = it;
        }
        out
}

pub(crate) fn plain(text: &str) -> Option<String> {
        let mut parts = text.trim().trim_end_matches('日').splitn(3, ['/', '-', '.', '年', '月']);
        let year = parts.next().filter(|it| it.len() == 4 && _size(it) == 4)?;
        let [month, day] = [(parts.next()?, 12), (parts.next()?, 31)].map(|it| _near(it.0, it.1));
        let ((month, ""), (day, "")) = (month?, day?) else { return None };
        let is_leap = year.parse::<u32>().is_ok_and(|it| it % 4 == 0 && (it % 100 != 0 || it % 400 == 0));
        let most = if month == 2 { 28 + u32::from(is_leap) } else { 30 + (month + month / 8) % 2 };
        (day <= most).then(|| format!("{year}-{month:0>2}-{day:0>2}"))
}
