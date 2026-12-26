use crate::scan::scan;
use ai_ax_server_ai_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Default)]
pub(crate) struct Turn {
        pub(crate) blocks: Vec<Json>,
        pub(crate) stop: String,
        pub(crate) tools: Vec<Json>,
        pub(crate) usage: [f64; 3],
        pub(crate) error: Option<String>,
        _input: String,
}

impl Turn {
        fn _started(&mut self, block: &Json) -> String {
                self.blocks.push(block.clone());
                self._input.clear();
                if block.str("type") == "text" {
                        return block.str("text").into();
                }
                if !["mcp_tool_use", "tool_use"].contains(&block.str("type")) {
                        return String::new();
                }
                self.tools.push(block.part("name").clone());
                let names = [block.str("server_name"), block.str("name")].join(" ");
                format!("\n[tool] {}\n", names.trim_start())
        }
        fn _grown(&mut self, delta: &Json) -> String {
                let Some(block) = self.blocks.last_mut() else { return String::new() };
                match delta.str("type") {
                        "text_delta" => {
                                block.grow("text", delta.str("text"));
                                return delta.str("text").into();
                        }
                        "thinking_delta" => block.grow("thinking", delta.str("thinking")),
                        "signature_delta" => block.grow("signature", delta.str("signature")),
                        "input_json_delta" => self._input.push_str(delta.str("partial_json")),
                        "citations_delta" => {
                                let held = block.part("citations").list();
                                let made = [held, &[delta.part("citation").clone()]].concat();
                                *block = core::mem::take(block).with("citations", made);
                        }
                        _ => {}
                }
                String::new()
        }
        fn _stopped(&mut self) {
                let made = scan(&core::mem::take(&mut self._input));
                if let (Some(input), Some(block)) = (made, self.blocks.last_mut()) {
                        *block = core::mem::take(block).with("input", input);
                }
        }
        fn _counted(&mut self, usage: &Json) {
                let [input, read, made] = ["input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"]
                        .map(|key| usage.part(key).num().unwrap_or(0.0));
                self.usage = [input + read + made, read, self.usage[2]];
        }
        pub(crate) fn apply(&mut self, event: &Json) -> String {
                match event.str("type") {
                        "message_start" => self._counted(event.part("message").part("usage")),
                        "content_block_start" => return self._started(event.part("content_block")),
                        "content_block_delta" => return self._grown(event.part("delta")),
                        "content_block_stop" => self._stopped(),
                        "message_delta" => {
                                self.stop = event.part("delta").str("stop_reason").into();
                                self.usage[2] =
                                        event.part("usage").part("output_tokens").num().unwrap_or(self.usage[2]);
                        }
                        "error" => self.error = Some(event.part("error").str("message").into()),
                        _ => {}
                }
                String::new()
        }
}
