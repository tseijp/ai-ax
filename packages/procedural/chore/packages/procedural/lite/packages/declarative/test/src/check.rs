use ai_ax_chore_lite_test_scene::{Facts, moved};
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub const AXES: [(&str, &str); 18] = [
        ("open", "開いた database は、必ず読める"),
        ("half", "断られた入力は、何も変えない"),
        ("said", "断られた理由は、sqlite の内部の文ではない"),
        ("kept", "受け付けた入力の値は、table に有る"),
        ("batch", "まとめて送った変更は、1 つずつ送った結果と同じになる"),
        ("undo", "取り消すと編集の前と、やり直すと編集の後と一致する"),
        (
                "round",
                "続けて取り消してから同じ数だけやり直すと、元と一致する。取り消した後に新しく編集したら、やり直しは何もしない",
        ),
        ("two", "自分の編集を取り消しても、相手の編集は残る"),
        ("both", "同じ cell を 2 人が別々に変えると両方が残り、取り消しとやり直しは自分の変更だけを動かす"),
        ("view", "開いている窓は、同じ条件の SQL の答えと一致する"),
        ("ink", "窓に見えている書式は、保存されている書式と一致する"),
        ("lost", "読み込みに失敗した入力は、何も変えない"),
        ("save", "保存の答えは、store の成否と一致する"),
        ("count", "保存は store に 1 回だけ書き、変更が無ければ書かない"),
        ("durable", "開き直した内容は、最後に保存できた内容と一致する"),
        ("public", "公開した写しは、公開した時の内容と一致する"),
        ("writer", "後から開いた方だけが書け、先の方は断られる"),
        ("intact", "database の検査は、ok を返す"),
];

const _MOST: usize = 5;

pub struct Report {
        pub steps: usize,
        pub gets: usize,
        pub puts: usize,
        pub bytes: usize,
        pub axes: BTreeMap<&'static str, [usize; 2]>,
        pub used: BTreeMap<&'static str, [usize; 2]>,
        pub fails: Vec<String>,
        pub ops: Vec<String>,
}

pub(crate) fn report() -> Report {
        Report {
                steps: 0,
                gets: 0,
                puts: 0,
                bytes: 0,
                axes: AXES.map(|it| (it.0, [0, 0])).into(),
                used: BTreeMap::new(),
                fails: Vec::new(),
                ops: Vec::new(),
        }
}

pub(crate) fn gap(want: &Facts, found: &Facts) -> String {
        let line = |(key, value)| format!("{key:?} want {:?} found {value:?}", want.get(&key));
        moved(want, found).into_iter().take(4).map(line).collect::<Vec<String>>().join("\n    ")
}

impl Report {
        pub(crate) fn is(&mut self, axis: &'static str, is_ok: bool, text: impl FnOnce() -> String) -> bool {
                self.axes.entry(axis).or_default()[usize::from(!is_ok)] += 1;
                if !is_ok && self.fails.len() < _MOST {
                        self.fails.push(format!("[{axis}] #{} {}", self.steps, text()));
                }
                is_ok
        }
        pub(crate) fn tally(&mut self, kinds: &[&'static str], is_ok: bool) {
                kinds.iter().for_each(|it| self.used.entry(it).or_default()[usize::from(!is_ok)] += 1);
        }
}
