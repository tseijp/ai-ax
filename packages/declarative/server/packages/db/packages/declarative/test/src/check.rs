use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
pub struct Report {
        pub steps: usize,
        pub gets: usize,
        pub puts: usize,
        pub bytes: usize,
        pub axes: BTreeMap<&'static str, [usize; 2]>,
        pub fails: Vec<String>,
        pub ops: Vec<String>,
}

const _MOST: usize = 5;

impl Report {
        pub(crate) fn is(&mut self, axis: &'static str, is_ok: bool, text: impl FnOnce() -> String) -> bool {
                self.axes.entry(axis).or_default()[usize::from(!is_ok)] += 1;
                if !is_ok && self.fails.len() < _MOST {
                        self.fails.push(format!("[{axis}] #{} {}", self.steps, text()));
                }
                is_ok
        }
}
