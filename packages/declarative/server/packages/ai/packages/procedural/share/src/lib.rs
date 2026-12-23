#![no_std]

extern crate alloc;

mod code;

pub use ai_ax_share::{
        Host, Item, Json, MUTE, Machine, Step, assemble, compiled, decode, encode, masked, port, print, read, rows,
};
pub use code::{Code, Op, ops};

pub const CLAUDE_URL: &str = "https://api.anthropic.com/v1/messages";

pub const BETAS: &str = "mcp-client-2025-11-20,server-side-fallback-2026-07-01";

pub const MODEL: &str = "claude-opus-5-5";

pub const MAX_TOKENS: u32 = 64000;

pub const MAX_TURNS: u32 = 8;

pub const TIMEOUT: u32 = 10000;

pub const PRAGMA: &str = "// ai-ax:";
