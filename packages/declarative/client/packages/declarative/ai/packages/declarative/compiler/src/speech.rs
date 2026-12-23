use ai_ax_client_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

const _FENCE: &str = "```";

fn _is_said(it: char) -> bool {
        it.is_ascii_alphanumeric() || matches!(it, '々' | 'ぁ'..='ん' | 'ァ'..='ヴ' | 'ー' | '\u{4e00}'..='\u{9fa0}')
}

fn _line(text: &str) -> String {
        let words: Vec<&str> = text.split(|it| !_is_said(it)).filter(|it| !it.is_empty()).collect();
        words.join(" ")
}

pub(crate) fn lines_of(text: &str, is_done: bool) -> Vec<String> {
        let open: String = text.split(_FENCE).step_by(2).collect();
        let end = if is_done { open.len() } else { open.rfind('\n').unwrap_or(0) };
        open[..end].split('\n').map(_line).filter(|it| !it.is_empty()).collect()
}

fn _latin(text: &str) -> usize {
        let (mut at, mut end) = (0, 0);
        for word in text.split(' ') {
                let size = word.find(|it: char| !it.is_ascii_alphanumeric()).unwrap_or(word.len());
                let is_word = word.starts_with(|it: char| it.is_ascii_alphabetic());
                let is_number = size > 0 && word.bytes().all(|it| it.is_ascii_digit());
                if is_word {
                        end = at + size;
                }
                if !is_number && !is_word || size < word.len() {
                        break;
                }
                at += word.len() + 1;
        }
        end
}

fn _parts(line: &str) -> Vec<Json> {
        let mut out = Vec::new();
        let mut rest = line;
        while !rest.is_empty() {
                let head = rest.find(|it: char| it.is_ascii_alphabetic()).unwrap_or(rest.len());
                let size = if head == 0 { _latin(rest) } else { head };
                let (text, next) = rest.split_at(size);
                if !text.trim().is_empty() {
                        out.push([Json::word(text), if head == 0 { "en-US" } else { "ja-JP" }.into()].into());
                }
                rest = next;
        }
        out
}

pub(crate) fn parts_of(lines: &[String]) -> Vec<Json> {
        lines.iter().flat_map(|it| _parts(it)).collect()
}
