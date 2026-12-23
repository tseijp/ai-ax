#[macro_export]
macro_rules! area {
        ($compile:path, $reads:expr $(, fresh $fresh:path)? $(, seen $seen:path)?) => {
                pub fn ask(kind: usize, given: &[$crate::Json]) -> Option<$crate::Json> {
                        match (kind, given) {
                                (0, [event, facts]) => Some($compile(event, facts)),
                                (1, _) => Some([$crate::table(&$reads) $(, $fresh())?].into()),
                                $((2, [name, facts, args]) => $seen(name.text()?, facts, args),)?
                                _ => None,
                        }
                }
        };
}
