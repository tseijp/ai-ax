#[macro_export]
macro_rules! area {
        ($compile:path, $reads:expr $(, fresh $fresh:path)? $(, seen $seen:path)?) => {
                fn _turned(_: &mut (), kind: usize, input: alloc::vec::Vec<u8>) -> Option<$crate::Json> {
                        match (kind, &*$crate::read(&mut &*input)?.items()) {
                                (0, [event, facts]) => Some($compile(event, facts)),
                                (1, _) => Some([$crate::table(&$reads) $(, $fresh())?].into()),
                                $((2, [name, facts, args]) => $seen(name.text()?, facts, args),)?
                                _ => None,
                        }
                }

                $crate::port!((), _turned);
        };
}
