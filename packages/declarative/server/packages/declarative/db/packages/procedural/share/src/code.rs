use ai_ax_share_engine_port::Json;

ai_ax_share_engine_port::ops! {
        Sql Read Begin Commit Schema View Show Touch Set Splice Drop Track Log Slide Undo Same Keep Open
        Get Load Patch Pack Put Adopt Lose Jot Jots Wipe Stat When Jump Need Say Ask Next Fail Spread Wear Seat
}

pub type Code = ai_ax_share_engine_port::Code<Op>;

pub type Lane = ai_ax_share_engine_port::Lane<Op>;

impl Op {
        pub fn of(value: &Json) -> Option<Op> {
                Op::try_from(value.num()? as u8).ok()
        }
}
