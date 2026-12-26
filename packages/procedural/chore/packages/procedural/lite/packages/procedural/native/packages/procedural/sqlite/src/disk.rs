use ai_ax_server_db_executor_step::Pages;
use rusqlite::{Connection, OpenFlags, Result};
use sqlite_vfs::{DatabaseHandle, LockKind, OpenOptions, Vfs, WalDisabled, register};
use std::collections::BTreeMap;
use std::io::{Error, ErrorKind};
use std::sync::{Arc, LazyLock, Mutex};
use std::time::Duration;

const _NAME: &str = "page";

pub(crate) type Slot = Arc<Mutex<Pages>>;

struct File {
        slot: Slot,
        lock: LockKind,
}

#[derive(Clone, Default)]
struct Disk(Arc<Mutex<(usize, BTreeMap<String, Slot>)>>);

static _DISK: LazyLock<Disk> = LazyLock::new(|| {
        let disk = Disk::default();
        register(_NAME, disk.clone(), false).unwrap();
        disk
});

impl DatabaseHandle for File {
        type WalIndex = WalDisabled;
        fn size(&self) -> Result<u64, Error> {
                Ok(self.slot.lock().unwrap().size() as u64)
        }
        fn read_exact_at(&mut self, out: &mut [u8], from: u64) -> Result<(), Error> {
                match self.slot.lock().unwrap().read(from as usize, out) {
                        Some(true) => Ok(()),
                        Some(false) => Err(ErrorKind::UnexpectedEof.into()),
                        None => Err(ErrorKind::NotFound.into()),
                }
        }
        fn write_all_at(&mut self, data: &[u8], from: u64) -> Result<(), Error> {
                self.slot.lock().unwrap().write(from as usize, data);
                Ok(())
        }
        fn sync(&mut self, _: bool) -> Result<(), Error> {
                Ok(())
        }
        fn set_len(&mut self, size: u64) -> Result<(), Error> {
                let mut pages = self.slot.lock().unwrap();
                if (size as usize) < pages.size() {
                        pages.cut(size as usize);
                }
                Ok(())
        }
        fn lock(&mut self, lock: LockKind) -> Result<bool, Error> {
                self.lock = lock;
                Ok(true)
        }
        fn reserved(&mut self) -> Result<bool, Error> {
                Ok(false)
        }
        fn current_lock(&self) -> Result<LockKind, Error> {
                Ok(self.lock)
        }
        fn wal_index(&self, _: bool) -> Result<WalDisabled, Error> {
                Ok(WalDisabled)
        }
}

impl Vfs for Disk {
        type Handle = File;
        fn open(&self, name: &str, _: OpenOptions) -> Result<File, Error> {
                let slot = self.0.lock().unwrap().1.remove(name).ok_or(ErrorKind::NotFound)?;
                Ok(File { slot, lock: LockKind::None })
        }
        fn delete(&self, _: &str) -> Result<(), Error> {
                Ok(())
        }
        fn exists(&self, _: &str) -> Result<bool, Error> {
                Ok(false)
        }
        fn temporary_name(&self) -> String {
                String::new()
        }
        fn random(&self, out: &mut [i8]) {
                out.fill(7);
        }
        fn sleep(&self, long: Duration) -> Duration {
                long
        }
}

pub(crate) fn open(slot: &Slot) -> Result<Connection> {
        let name = {
                let mut it = _DISK.0.lock().unwrap();
                it.0 += 1;
                let name = format!("db{}", it.0);
                it.1.insert(name.clone(), slot.clone());
                name
        };
        let flags = OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_CREATE | OpenFlags::SQLITE_OPEN_NO_MUTEX;
        Connection::open_with_flags_and_vfs(name, flags, _NAME)
}
