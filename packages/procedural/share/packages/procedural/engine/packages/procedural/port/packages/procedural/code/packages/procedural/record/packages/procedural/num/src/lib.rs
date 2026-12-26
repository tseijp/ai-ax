#![no_std]

extern crate alloc;

use alloc::string::String;
use core::cmp::Ordering;
use core::iter::repeat_n;

const _WORDS: usize = 36;

const _NONE: Big = [0; _WORDS];

type Big = [u32; _WORDS];

#[inline(never)]
fn _grown(value: u64, bits: u32) -> Big {
        let (mut out, wide) = (_NONE, u128::from(value) << (bits % 32));
        for (nth, it) in out[(bits / 32) as usize..].iter_mut().take(3).enumerate() {
                *it = (wide >> (32 * nth)) as u32;
        }
        out
}

#[inline(never)]
fn _scale(big: &mut Big) {
        let mut carry = 0;
        for it in big.iter_mut() {
                let all = u64::from(*it) * 10 + carry;
                (*it, carry) = (all as u32, all >> 32);
        }
}

#[inline(never)]
fn _is_over(left: &Big, more: &Big, right: &Big, is_met: bool) -> bool {
        let (mut sum, mut carry) = (_NONE, 0);
        for (at, it) in sum.iter_mut().enumerate() {
                let all = u64::from(left[at]) + u64::from(more[at]) + carry;
                (*it, carry) = (all as u32, all >> 32);
        }
        match sum.iter().rev().cmp(right.iter().rev()) {
                Ordering::Greater => true,
                Ordering::Equal => is_met,
                Ordering::Less => false,
        }
}

#[inline(never)]
fn _cut(left: &mut Big, right: &Big) -> u8 {
        let mut digit = 0;
        while _is_over(left, &_NONE, right, true) {
                let mut lent = 0;
                for (it, on) in left.iter_mut().zip(right) {
                        let all = i64::from(*it) - i64::from(*on) - lent;
                        (*it, lent) = (all as u32, i64::from(all < 0));
                }
                digit += 1;
        }
        digit
}

#[inline(never)]
fn _digits(bits: u64, out: &mut String) -> i32 {
        let (frac, power) = (bits & ((1 << 52) - 1), (bits >> 52 & 0x7ff) as i32);
        let (mant, exp) = if power == 0 { (frac, -1074) } else { (frac | 1 << 52, power - 1075) };
        let (is_even, edge) = (mant & 1 == 0, u32::from(frac == 0 && power > 1));
        let [up, down] = [exp.max(0) as u32, (-exp).max(0) as u32];
        let mut rest = _grown(mant, up + 1 + edge);
        let mut unit = _grown(1, down + 1 + edge);
        let mut high = _grown(1, up + edge);
        let mut low = _grown(1, up);
        let mut at = 0;
        while _is_over(&rest, &high, &unit, is_even) {
                _scale(&mut unit);
                at += 1;
        }
        loop {
                [&mut rest, &mut high, &mut low].into_iter().for_each(_scale);
                if out.is_empty() && !_is_over(&rest, &high, &unit, is_even) {
                        at -= 1;
                        continue;
                }
                let digit = _cut(&mut rest, &unit);
                let is_low = _is_over(&low, &_NONE, &rest, is_even);
                let is_high = _is_over(&rest, &high, &unit, is_even);
                let is_up = is_high && (!is_low || _is_over(&rest, &rest, &unit, true));
                out.push(char::from(b'0' + digit + u8::from(is_up)));
                if is_low || is_high {
                        return at;
                }
        }
}

pub fn shown(it: f64) -> String {
        let (size, mut out, mut text) = (it.abs(), String::new(), String::new());
        out.extend(it.is_sign_negative().then_some('-'));
        if size == (size as u64) as f64 && size < 9_007_199_254_740_992.0 {
                let (mut left, mut digits) = (size as u64, [b'0'; 16]);
                for it in digits.iter_mut().rev() {
                        *it += (left % 10) as u8;
                        left /= 10;
                }
                let lead = digits.iter().take(15).take_while(|it| **it == b'0').count();
                out.extend(digits.iter().skip(lead).map(|it| char::from(*it)));
                return out;
        }
        let at = _digits(size.to_bits(), &mut text);
        let zeros = |count: i32| repeat_n('0', count.max(0) as usize);
        if at <= 0 {
                out.push_str("0.");
                out.extend(zeros(-at));
        }
        for (nth, digit) in text.chars().enumerate() {
                out.extend((nth > 0 && nth as i32 == at).then_some('.'));
                out.push(digit);
        }
        out.extend(zeros(at - text.len() as i32));
        out
}
