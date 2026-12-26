#[derive(Clone, Copy, PartialEq)]
#[repr(u8)]
pub enum Many {
        Dirs,
        All,
        Some,
        One,
}

pub const MANY: [(&str, Many); 4] = [("**/", Many::Dirs), ("**", Many::All), ("*", Many::Some), ("?", Many::One)];
