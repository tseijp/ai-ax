use ai_ax_share::Json;

ai_ax_share::ops! {
        Sql Read Begin Commit Schema View Show Touch Set Splice Drop Track Log Slide Undo Same Keep Open
        Get Load Patch Pack Put Adopt Lose Stat When Jump Need Say Ask Next Fail
}

pub type Code = ai_ax_share::Code<Op>;

pub type Lane = ai_ax_share::Lane<Op>;

impl Op {
        pub fn of(value: &Json) -> Option<Op> {
                Op::try_from(value.num()? as u8).ok()
        }
}
