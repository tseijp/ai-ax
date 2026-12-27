use alloc::vec;
use alloc::vec::Vec;

const _ORDER: [usize; 19] = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

const _HEAD: [u8; 4] = [0x1f, 0x8b, 8, 0];

const _END: usize = 256;

struct Bits<'a> {
        bytes: &'a [u8],
        at: usize,
        held: u64,
        count: usize,
}

impl Bits<'_> {
        fn _fill(&mut self) {
                while self.count <= 56 {
                        self.held |= u64::from(self.bytes.get(self.at).copied().unwrap_or(0)) << self.count;
                        (self.at, self.count) = (self.at + 1, self.count + 8);
                }
        }
        fn _take(&mut self, size: usize) -> usize {
                self._fill();
                let out = self.held & ((1 << size) - 1);
                (self.held, self.count) = (self.held >> size, self.count - size);
                out as usize
        }
        fn _name(&mut self, tree: &[u16]) -> Option<usize> {
                self._fill();
                let found = usize::from(tree[self.held as usize & (tree.len() - 1)]);
                self._take(found & 15);
                (found & 15 > 0).then_some(found >> 4)
        }
        fn _span(&mut self, code: usize, step: usize) -> usize {
                if code < step * 2 {
                        return code;
                }
                let more = code / step - 1;
                ((step + code % step) << more) + self._take(more)
        }
}

fn _tree(sizes: &[u8]) -> Vec<u16> {
        let most = usize::from(sizes.iter().copied().max().unwrap_or(0));
        let (mut out, mut code) = (vec![0; 1 << most], 0usize);
        for size in 1..=most {
                for (name, _) in sizes.iter().enumerate().filter(|it| usize::from(*it.1) == size) {
                        let from = code.reverse_bits() >> (usize::BITS as usize - size);
                        out.iter_mut().skip(from).step_by(1 << size).for_each(|it| *it = (name << 4 | size) as u16);
                        code += 1;
                }
                code <<= 1;
        }
        out
}

fn _fixed() -> [Vec<u16>; 2] {
        let sizes = [(8, 144), (9, 112), (7, 24), (8, 8)].map(|it| vec![it.0; it.1]).concat();
        [_tree(&sizes), _tree(&[5; 30])]
}

fn _trees(bits: &mut Bits) -> Option<[Vec<u16>; 2]> {
        let [names, spans, count] = [(5, 257), (5, 1), (4, 4)].map(|it| bits._take(it.0) + it.1);
        let mut small = [0; 19];
        _ORDER[..count].iter().for_each(|it| small[*it] = bits._take(3) as u8);
        let (tree, mut sizes) = (_tree(&small), Vec::new());
        while sizes.len() < names + spans {
                let (size, times) = match bits._name(&tree)? {
                        16 => (*sizes.last()?, 3 + bits._take(2)),
                        17 => (0, 3 + bits._take(3)),
                        18 => (0, 11 + bits._take(7)),
                        size => (size as u8, 1),
                };
                sizes.resize(sizes.len() + times, size);
        }
        Some([_tree(&sizes[..names]), _tree(&sizes[names..names + spans])])
}

fn _plain(bits: &mut Bits, out: &mut Vec<u8>) -> Option<()> {
        bits._take(bits.count % 8);
        let [size, other] = [16; 2].map(|it| bits._take(it));
        let from = bits.at - bits.count / 8;
        out.extend_from_slice(bits.bytes.get(from..from + size).filter(|_| size ^ other == 0xffff)?);
        (bits.at, bits.held, bits.count) = (from + size, 0, 0);
        Some(())
}

fn _block(bits: &mut Bits, out: &mut Vec<u8>, most: usize, [names, spans]: [Vec<u16>; 2]) -> Option<()> {
        while out.len() <= most {
                let name = bits._name(&names)?;
                if name == _END {
                        return Some(());
                }
                if name < _END {
                        out.push(name as u8);
                        continue;
                }
                let size = if name == 285 { 258 } else { bits._span(name - 257, 4) + 3 };
                let far = bits._name(&spans)?;
                let from = out.len().checked_sub(bits._span(far, 2) + 1)?;
                (from..from + size).for_each(|at| out.push(out[at]));
        }
        None
}

fn _sum(bytes: &[u8]) -> u32 {
        let step = |sum: u32, _: u8| sum >> 1 ^ (0xedb8_8320 & (sum & 1).wrapping_neg());
        let table: Vec<u32> = (0..256).map(|it| (0..8).fold(it, step)).collect();
        !bytes.iter().fold(!0, |sum, byte| sum >> 8 ^ table[(sum as u8 ^ byte) as usize])
}

pub(crate) fn unpack(bytes: &[u8]) -> Option<Vec<u8>> {
        let (body, tail) = bytes.strip_prefix(&_HEAD)?.get(6..)?.split_last_chunk::<8>()?;
        let [sum, size] = [0, 4].map(|at| tail[at..].first_chunk::<4>().map_or(0, |it| u32::from_le_bytes(*it)));
        let mut bits = Bits { bytes: body, at: 0, held: 0, count: 0 };
        let mut out = Vec::with_capacity((size as usize).min(body.len() * 1032));
        let mut is_last = false;
        while !is_last {
                is_last = bits._take(1) == 1;
                match bits._take(2) {
                        0 => _plain(&mut bits, &mut out)?,
                        1 => _block(&mut bits, &mut out, size as usize, _fixed())?,
                        2 => _trees(&mut bits).and_then(|it| _block(&mut bits, &mut out, size as usize, it))?,
                        _ => return None,
                }
        }
        (out.len() == size as usize && _sum(&out) == sum).then_some(out)
}
