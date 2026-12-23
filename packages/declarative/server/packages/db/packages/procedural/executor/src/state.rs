use ai_ax_server_db_share::{Code, Json, Lane, Op};
use ai_ax_server_db_executor_page::Pages;
use ai_ax_server_db_executor_tree::{Undos, Views};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) type Reply = Result<Json, String>;

#[derive(Default)]
pub(crate) enum Wait {
        #[default]
        None,
        Code(Code),
        View(String),
        Part(usize),
}

#[derive(Default)]
pub struct Machine {
        pub(crate) lane: Lane,
        pub(crate) is_open: bool,
        pub(crate) wait: Wait,
        pub(crate) error: Option<String>,
        pub(crate) is_back: bool,
        pub(crate) fault: Option<usize>,
        pub(crate) queue: Vec<String>,
        pub(crate) notes: Vec<(Op, Json)>,
        pub(crate) schema: Option<Json>,
        pub(crate) next: Json,
        pub(crate) pages: Pages,
        pub(crate) views: Views,
        pub(crate) undos: Undos,
}
