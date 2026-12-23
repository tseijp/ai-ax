const _HELD: &[&str] = &["id", "page", "sel", "edit", "menu", "cols", "rows", "head", "marks", "held"];

const _MOVED: &[&str] = &[
        "id", "page", "sel", "edit", "menu", "cols", "rows", "head", "marks", "held", "top", "skip", "tall", "left", "look",
        "wide", "lefts",
];

const _NAMED: &[&str] = &["id", "page", "sel", "menu", "cols", "rows", "pages", "fields", "tall", "last"];

const _WANT: &[&str] = &[
        "id", "page", "pages", "want", "got", "shown", "top", "skip", "tall", "left", "wide", "look", "asked", "fields",
        "cols", "head", "lefts",
];

pub(crate) const READS: [(&str, &[&str]); 46] = [
        ("boot", _WANT),
        ("sync", &[]),
        ("page", _HELD),
        ("pick", _HELD),
        ("leave", _HELD),
        ("edit", _HELD),
        ("type", &["edit"]),
        ("commit", _MOVED),
        ("cancel", &[]),
        ("move", _MOVED),
        ("scroll", _MOVED),
        ("slide", _MOVED),
        ("fit", &["wide", "tall"]),
        ("look", &["look"]),
        ("sort", &["look", "cols", "menu", "sel"]),
        ("menu", _HELD),
        ("close", &["menu"]),
        ("drag", &[]),
        ("meta", &[]),
        ("undo", &["id"]),
        ("redo", &["id"]),
        ("save", &[]),
        ("open", &[]),
        ("sql", &[]),
        ("exec", &[]),
        ("clear", _HELD),
        ("put", _HELD),
        ("add", _NAMED),
        ("insert", _NAMED),
        ("remove", _NAMED),
        ("wipe", _HELD),
        ("copy", _HELD),
        ("cut", _HELD),
        ("paste", _HELD),
        ("resize", &["id", "page", "cols", "drag"]),
        ("kind", &["id", "page", "cols"]),
        ("mark", _HELD),
        ("paint", _HELD),
        ("load", &["pages"]),
        ("key", _MOVED),
        ("wheel", _MOVED),
        ("press", _HELD),
        ("tap", _HELD),
        ("file", &["pages"]),
        ("bold", _HELD),
        ("fill", _HELD),
];
