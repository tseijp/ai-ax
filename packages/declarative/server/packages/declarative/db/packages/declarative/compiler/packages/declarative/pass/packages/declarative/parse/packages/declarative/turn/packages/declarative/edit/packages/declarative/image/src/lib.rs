#![no_std]

extern crate alloc;

mod block;
mod date;
mod image;
mod paint;
mod shift;
mod spot;
mod whole;

pub use block::{block_blank, block_put, block_seen, block_worn, rows_fitted, rows_whole};
pub use date::{born, changed, dated, dates_put, dates_seen, fresh};
pub use image::{
        ORDER, col_blank, col_filled, col_gone, col_held, col_now, col_put, col_seen, page_gone, page_now, page_put,
        page_seen, rows_gone, rows_put, rows_seen,
};
pub use paint::{dressed, paint_put, paint_seen, painted};
pub use shift::{away, shifted};
pub use spot::{cell_put, cell_seen, log, marks_seen, spot, who};
pub use whole::{filled, fitted, gone, lasting, line, made, none, now, plain, row_seen, words};
