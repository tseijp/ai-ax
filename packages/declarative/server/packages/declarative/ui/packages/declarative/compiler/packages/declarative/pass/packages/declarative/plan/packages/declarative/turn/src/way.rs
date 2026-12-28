use ai_ax_server_ui_compiler_pass_plan_share::Json;
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;

pub(crate) type Side = BTreeMap<String, Json>;

pub(crate) type Ways = BTreeMap<String, [String; 2]>;

pub(crate) fn up(path: &str) -> &str {
        path.rsplitn(3, '/').nth(2).filter(|it| it.contains('/')).unwrap_or("")
}

// @NOTE page と id の組。item を別の section や縦並びへ移動しても変わらない。page 自身は id が空になる
pub(crate) fn own(path: &str) -> String {
        let path = path.strip_prefix("pages/").unwrap_or("");
        let (page, rest) = path.split_once('/').unwrap_or((path, ""));
        format!("{page}/{}", rest.rsplit('/').next().unwrap_or(""))
}

// @NOTE page の中の item と、page の外の値 (site 設定など) に分ける
pub(crate) fn sided(side: &Json) -> [Side; 2] {
        let Json::Map(all) = side else { return Default::default() };
        let held = all.iter().filter(|it| it.1 != Json::Null).map(|it| (String::from(&*it.0), it.1.clone()));
        let (items, rest) = held.partition(|it| it.0.starts_with("pages/"));
        [items, rest]
}

pub(crate) fn homes(now: &Side) -> BTreeMap<String, &str> {
        now.keys().map(|it| (own(it), &**it)).collect()
}

pub(crate) fn ways(from: &Side, to: &Side) -> Ways {
        let mut out = Ways::new();
        for (at, side) in [from, to].into_iter().enumerate() {
                side.keys().for_each(|it| out.entry(own(it)).or_default()[at].clone_from(it));
        }
        out
}
