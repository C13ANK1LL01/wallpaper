#![windows_subsystem = "windows"]
use std::{
    fs,
    io::{Error, Result},
    process::Command,
    time::Duration,
};
#[link(name = "kernel32")]
extern "system" {
    fn OpenProcess(access: u32, inherit: i32, pid: u32) -> isize;
    fn WaitForSingleObject(h: isize, ms: u32) -> u32;
    fn CloseHandle(h: isize) -> i32;
}
const FILES: [&str; 6] = [
    "ui/index.html",
    "ui/atomic.js",
    "ui/batch1.js",
    "ui/batch1.json",
    "Apply.exe",
    "AfterdarkWallpapers.exe",
];
fn run() -> Result<()> {
    let args: Vec<_> = std::env::args().collect();
    if args.len() != 3 || args[2].len() != 32 || !args[2].bytes().all(|x| x.is_ascii_hexdigit()) {
        return Err(Error::other("Invalid update ID"));
    }
    let stage = std::env::current_exe()?.parent().unwrap().to_path_buf();
    if stage.file_name().unwrap() != std::ffi::OsStr::new(&format!("update-{}", args[2])) {
        return Err(Error::other("Invalid staging path"));
    }
    let root = stage.parent().unwrap();
    let previous = stage.join("previous");
    fs::create_dir_all(previous.join("ui"))?;
    unsafe {
        let h = OpenProcess(0x100000, 0, args[1].parse().map_err(Error::other)?);
        if h != 0 {
            let state = WaitForSingleObject(h, 30000);
            CloseHandle(h);
            if state != 0 {
                return Err(Error::other("Application still open"));
            }
        }
    }
    let main = "AfterdarkWallpapers.exe";
    let check = root.join("native-started.txt");
    let test = std::env::var_os("AFTERDARK_MIGRATION_TEST").is_some();
    let launch = || {
        let mut c = Command::new(root.join(main));
        c.current_dir(root);
        if test {
            c.arg("--smoke");
        }
        c.spawn()
    };
    let mut changed = vec![];
    let result = (|| -> Result<()> {
        fs::write(
            stage.join(main),
            include_bytes!("target/release/afterdark-wallpapers.exe"),
        )?;
        let _ = fs::remove_file(&check);
        for name in FILES {
            let dst = root.join(name);
            if dst.exists() {
                fs::rename(&dst, previous.join(name))?;
            }
            changed.push(name);
            fs::rename(stage.join(name), dst)?;
        }
        let mut child = launch()?;
        for _ in 0..240 {
            if check.exists() {
                return Ok(());
            }
            if child.try_wait()?.is_some() {
                break;
            }
            std::thread::sleep(Duration::from_millis(250));
        }
        let _ = child.kill();
        let _ = child.wait();
        Err(Error::other("Rust host did not start"))
    })();
    if result.is_err() {
        for name in changed.into_iter().rev() {
            let _ = fs::remove_file(root.join(name));
            if previous.join(name).exists() {
                fs::rename(previous.join(name), root.join(name))?;
            }
        }
        if !test {
            let _ = launch();
        }
    }
    result
}
fn main() {
    if let Err(e) = run() {
        if let Ok(exe) = std::env::current_exe() {
            let _ = fs::write(exe.with_extension("error.txt"), e.to_string());
        }
        std::process::exit(1)
    }
}
