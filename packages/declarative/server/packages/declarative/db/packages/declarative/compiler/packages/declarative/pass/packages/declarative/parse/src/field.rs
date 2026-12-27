use crate::kind::Kind;
use ai_ax_server_db_compiler_pass_parse_share::FAR;

pub(crate) type Field = (&'static str, Kind, bool);

pub(crate) const WHO: Field = ("id", Kind::Text, false);
pub(crate) const TURN: Field = ("turn", Kind::Count(0.0, FAR), false);
pub(crate) const ID: Field = ("id", Kind::Word, true);
pub(crate) const PAGE: Field = ("page", Kind::Name, true);
pub(crate) const NAME: Field = ("name", Kind::Name, true);
pub(crate) const COL: Field = ("col", Kind::Name, true);
pub(crate) const ROW: Field = ("row", Kind::Count(1.0, FAR), true);
pub(crate) const IDS: Field = ("row", Kind::Ids(FAR), false);
pub(crate) const NOW: Field = ("now", Kind::Text, false);
pub(crate) const VALUE: Field = ("value", Kind::Text, false);

pub(crate) const LOOSE: Field = ("loose", Kind::Flag, false);
pub(crate) const SQL: Field = ("text", Kind::Word, true);
pub(crate) const NAMES: Field = ("names", Kind::Names, true);
pub(crate) const GROW: Field = ("grow", Kind::Flag, false);
pub(crate) const ROWS: Field = ("rows", Kind::Rows, true);
pub(crate) const COLS: Field = ("cols", Kind::Names, true);
pub(crate) const SEEN: Field = ("view", Kind::Map, true);
pub(crate) const VIEW: Field = ("view", Kind::Map, false);

pub(crate) const WINDOW: [Field; 14] = [
        ID,
        PAGE,
        ("size", Kind::Count(1.0, 200.0), true),
        ("first", Kind::Count(0.0, 200.0), false),
        ("cols", Kind::Words, false),
        ("top", Kind::Count(0.0, FAR), false),
        ("skip", Kind::Count(0.0, FAR), false),
        ("by", Kind::Text, false),
        ("desc", Kind::Flag, false),
        ("search", Kind::Text, false),
        ("scan", Kind::Words, false),
        ("below", Kind::Pair, false),
        ("keep", Kind::Ids(FAR), false),
        ("equal", Kind::Pair, false),
];

pub(crate) const FIND: [Field; 4] = [
        ("page", Kind::Name, false),
        ("row", Kind::Count(1.0, FAR), false),
        ("cols", Kind::List, false),
        ("free", Kind::Flag, false),
];

pub(crate) const COL_ADD: [Field; 6] =
        [WHO, PAGE, ("col", Kind::Cols, true), ("before", Kind::Text, false), ("styles", Kind::Traits, false), TURN];

pub(crate) const ROW_ADD: [Field; 7] = [
        WHO,
        PAGE,
        ("at", Kind::Count(0.0, FAR), false),
        ("size", Kind::Count(1.0, 1000.0), false),
        ("cells", Kind::Cells, false),
        NOW,
        TURN,
];

pub(crate) const CELL: [Field; 9] = [
        WHO,
        PAGE,
        ROW,
        COL,
        ("text", Kind::Text, false),
        ("marks", Kind::Marks, false),
        ("was", Kind::Side, false),
        NOW,
        TURN,
];

pub(crate) const CELLS: [Field; 12] = [
        WHO,
        PAGE,
        ("row", Kind::Count(0.0, FAR), false),
        COLS,
        ("rows", Kind::Rows, false),
        ("looks", Kind::Looks, false),
        ("names", Kind::Titles, false),
        ("down", Kind::Flag, false),
        GROW,
        VIEW,
        NOW,
        TURN,
];

pub(crate) const PAINT: [Field; 9] =
        [WHO, PAGE, IDS, COLS, VIEW, ("name", Kind::Text, false), VALUE, ("text", Kind::Flag, false), TURN];

pub(crate) const STYLE: [Field; 8] = [
        WHO,
        PAGE,
        ("row", Kind::Count(0.0, FAR), true),
        ("col", Kind::Text, true),
        ("name", Kind::Word, true),
        VALUE,
        LOOSE,
        TURN,
];
