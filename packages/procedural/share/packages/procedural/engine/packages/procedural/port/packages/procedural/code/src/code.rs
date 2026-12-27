use ai_ax_share_engine_port_code_record::{Json, read, write};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;
use core::fmt::Debug;

const _MAGIC: [u8; 4] = *b"AXBC";

pub const MUTE: u8 = u8::MAX;

pub const BOTH: u8 = 128;

#[derive(Clone, Debug, PartialEq)]
pub struct Code<O> {
        pub op: O,
        pub at: u16,
        pub to: u8,
        pub args: Json,
}

#[macro_export]
macro_rules! ops {
        ($($name:ident)*) => {
                #[derive(Clone, Copy, Debug, PartialEq, Eq)]
                #[repr(u8)]
                pub enum Op {
                        $($name),*
                }

                const _OPS: &[Op] = &[$(Op::$name),*];

                impl From<Op> for u8 {
                        fn from(op: Op) -> u8 {
                                op as u8
                        }
                }

                impl TryFrom<u8> for Op {
                        type Error = ();
                        fn try_from(at: u8) -> Result<Op, ()> {
                                _OPS.get(usize::from(at)).copied().ok_or(())
                        }
                }

                pub fn ops() -> $crate::Json {
                        _OPS.iter().map(|it| $crate::name_of(it).into()).collect::<alloc::vec::Vec<$crate::Json>>().into()
                }
        };
}

pub fn name_of(op: &impl Debug) -> String {
        format!("{op:?}").to_ascii_lowercase()
}

pub fn encode<O: Copy + Into<u8>>(codes: &[Code<O>]) -> Vec<u8> {
        let mut out = Vec::from(_MAGIC);
        for it in codes {
                out.extend_from_slice(&[it.op.into(), it.to]);
                out.extend_from_slice(&it.at.to_be_bytes());
                write(&mut out, &it.args);
        }
        out
}

fn _code<O: TryFrom<u8>>(bytes: &mut &[u8]) -> Option<Code<O>> {
        let ([op, to, high, low], tail) = bytes.split_first_chunk::<4>()?;
        *bytes = tail;
        let op = O::try_from(*op).ok()?;
        Some(Code { op, to: *to, at: u16::from_be_bytes([*high, *low]), args: read(bytes)? })
}

pub fn decode<O: TryFrom<u8>>(bytes: &[u8]) -> Option<Vec<Code<O>>> {
        let mut rest = bytes.strip_prefix(&_MAGIC)?;
        let mut codes = Vec::new();
        while !rest.is_empty() {
                codes.push(_code(&mut rest)?);
        }
        Some(codes)
}
