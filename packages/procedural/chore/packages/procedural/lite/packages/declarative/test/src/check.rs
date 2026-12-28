use ai_ax_chore_lite_test_scene::{Facts, is_kept, is_said, lasting, lined, moved, named, stamped};
use ai_ax_share_engine_port::Json;
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub const AXES: [(&str, &str); 19] = [
        ("open", "open した database は、必ず read できる"),
        ("half", "reject された入力は、何も変更しない"),
        ("said", "reject の理由に、sqlite の内部の message を含めない"),
        ("kept", "accept した入力の値は、table に有る"),
        (
                "dated",
                "追加した行の作成日時と更新日時、値が変わった行の更新日時は入力の時刻になり、既存の行の作成日時は変わらない",
        ),
        ("lined", "列の追加、削除、rename の後、追加した列は指定した列の前に入り、他の列の並び順は変わらない"),
        ("batch", "まとめて送った変更は、1 つずつ送った結果と一致する"),
        ("undo", "undo すると編集の前と、redo すると編集の後と一致する"),
        (
                "round",
                "続けて undo してから同じ回数だけ redo すると、元と一致する。undo した後に新しく編集したら、redo は何もしない",
        ),
        ("two", "自分の編集を undo しても、他の client の編集は残る"),
        ("both", "同じ cell を 2 人が concurrent に変更すると両方が残り、undo と redo は自分の変更だけを対象にする"),
        ("view", "開いている view は、同じ条件の SQL の結果と一致する"),
        ("ink", "view に表示されている書式は、保存されている書式と一致する"),
        ("lost", "read に失敗した入力は、何も変更しない"),
        ("save", "保存の response は、store の成否と一致する"),
        ("count", "保存は store に 1 回だけ write し、変更が無ければ write しない"),
        ("durable", "reopen した内容は、最後に保存できた内容と一致する"),
        ("writer", "後から open した方だけが write でき、先の方は reject される"),
        ("intact", "database の整合性の検査 (integrity check) は、ok を返す"),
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
        pub(crate) fn told(&mut self, kind: &str, [op, reply]: [&Json; 2], [from, to]: [&Facts; 2]) {
                let (sides, op) = (lasting([from, to]), &named(kind, op, from));
                let is_ok = is_said(kind, op, reply) && is_kept(kind, op, reply, [&sides[0], &sides[1]]);
                self.is("kept", is_ok, || format!("{op:?} {reply:?}\n    {}", gap(&sides[0], &sides[1])));
                let more = [("dated", stamped(kind, op, [from, to])), ("lined", lined(kind, op, [from, to]))];
                for (axis, is_ok) in more.into_iter().filter_map(|it| Some((it.0, it.1?))) {
                        self.is(axis, is_ok, || format!("{op:?}\n    {}", gap(from, to)));
                }
        }
        pub(crate) fn tally(&mut self, kinds: &[&'static str], is_ok: bool) {
                kinds.iter().for_each(|it| self.used.entry(it).or_default()[usize::from(!is_ok)] += 1);
        }
}
