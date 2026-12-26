use ai_ax_server_r2_compiler_pass_parse::{Sample, parse, samples, types};
use ai_ax_server_r2_compiler_pass_plan::plan;
use ai_ax_server_r2_share::{
        Code, FILES, Json, MAX_HITS, MAX_PATH, MAX_READ, MAX_SCAN, MAX_WRITE, MUTE, Op, compiled, encode, explained,
        normalize, ops, read, shown,
};
use alloc::string::String;
use alloc::vec::Vec;

fn _compile(op: &Json) -> Result<Vec<u8>, String> {
        parse(op).map(|it| plan(&it))
}

fn _linked(given: &Json) -> Option<Json> {
        let [op, into] = given.list() else { return None };
        let fail = |text: String| encode(&[Code { op: Op::Fail, at: 0, to: MUTE, args: text.into() }]);
        let made = _compile(&op.clone().with("into", into.clone()).with("isFresh", false));
        Some(Json::Bytes(made.unwrap_or_else(fail)))
}

fn _listing() -> Json {
        let one = |it: Sample| (it.name.into(), shown::<Op>(_compile(&it.op).ok(), &it.inputs));
        Json::Map(samples().into_iter().map(one).collect())
}

fn _facts() -> Json {
        Json::map([
                ("OPS", ops()),
                ("types", types().into()),
                ("FILES", FILES.into()),
                ("MAX_HITS", MAX_HITS.into()),
                ("MAX_PATH", (MAX_PATH as u32).into()),
                ("MAX_READ", MAX_READ.into()),
                ("MAX_SCAN", MAX_SCAN.into()),
                ("MAX_WRITE", MAX_WRITE.into()),
        ])
}

fn _turned(_: &mut (), kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        match kind {
                0 => Some(compiled(_compile(&given))),
                1 => explained::<Op>(&given),
                2 => Some(_facts()),
                3 => Some(_listing()),
                4 => _linked(&given),
                _ => Some(normalize(given.text().unwrap_or("")).into()),
        }
}

ai_ax_server_r2_share::port!((), _turned);
