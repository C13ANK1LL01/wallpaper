use tao::{platform::windows::WindowExtWindows, window::Window};

#[link(name="kernel32")]
extern "system" {
    fn GetModuleHandleW(name:*const u16)->isize;
}
#[link(name="user32")]
extern "system" {
    fn GetDpiForWindow(hwnd:isize)->u32;
    fn GetSystemMetricsForDpi(metric:i32,dpi:u32)->i32;
    fn LoadImageW(module:isize,name:*const u16,kind:u32,width:i32,height:i32,flags:u32)->isize;
    fn SendMessageW(hwnd:isize,msg:u32,wparam:usize,lparam:isize)->isize;
}
#[link(name="shell32")]
extern "system" {
    fn SHChangeNotify(event:i32,flags:u32,item:*const u16,other:*const u16);
}

// Load the matching embedded resource at the window's current Windows scale.
// LR_SHARED keeps both handles valid for the entire lifetime of the process.
pub fn apply(window:&Window)->bool {
    const WM_SETICON:u32=0x80;
    const WM_GETICON:u32=0x7f;
    let hwnd=window.hwnd() as isize;
    unsafe {
        let module=GetModuleHandleW(std::ptr::null());
        let dpi=GetDpiForWindow(hwnd);
        if module==0 || dpi==0 {return false}
        let mut ok=true;
        for (kind,metric) in [(0usize,49),(1,11)] {
            let size=GetSystemMetricsForDpi(metric,dpi);
            let icon=LoadImageW(module,1usize as *const u16,1,size,size,0x8000);
            if icon==0 {ok=false;continue}
            SendMessageW(hwnd,WM_SETICON,kind,icon);
            ok &= SendMessageW(hwnd,WM_GETICON,kind,0)==icon;
        }
        ok
    }
}

// Notify Explorer about this executable only, without clearing the user's cache.
pub fn refresh() {
    use std::os::windows::ffi::OsStrExt;
    if let Ok(exe)=std::env::current_exe(){
        let name:Vec<u16>=exe.as_os_str().encode_wide().chain(Some(0)).collect();
        unsafe {SHChangeNotify(0x2000,0x0005,name.as_ptr(),std::ptr::null())}
    }
}

fn repair_links(data: &std::path::Path, fixture: bool) -> std::io::Result<()> {
    use std::{env,fs,os::windows::process::CommandExt,process::Command};
    let exe = env::current_exe()?;
    let marker = data.join("aurora-205.done");
    let icon = data.join("aurora-205.ico");
    if icon.is_file() && fs::read_to_string(&marker).ok().as_deref() == exe.to_str() && exe.to_str().is_some() {
        return Ok(());
    }
    fs::write(&icon,include_bytes!("../afterdark.ico"))?;
    let system = std::path::PathBuf::from(env::var_os("SystemRoot").ok_or_else(||std::io::Error::other("Windows directory missing"))?);
    let mut cmd = Command::new(system.join("System32/WindowsPowerShell/v1.0/powershell.exe"));
    cmd.env_remove("AD_WP_FIXTURE");
    if fixture { cmd.env("AD_WP_FIXTURE",data); }
    let result = cmd.env("AD_WP_EXE",&exe).env("AD_WP_ICON",&icon)
        .args(["-NoProfile","-NonInteractive","-Command",include_str!("shortcuts.ps1")])
        .creation_flags(0x08000000).output()?;
    if !result.status.success() {
        return Err(std::io::Error::other(String::from_utf8_lossy(&result.stderr).into_owned()));
    }
    fs::write(marker,exe.to_string_lossy().as_bytes())
}

pub fn repair(data: std::path::PathBuf) {
    std::thread::spawn(move || {
        if let Err(e) = repair_links(&data,false) {
            let _ = std::fs::write(data.join("shortcut-repair.log"),e.to_string());
        }
        refresh();
    });
}

#[test]
fn repair_only_our_shortcuts() {
    let dir=tempfile::tempdir().unwrap();
    repair_links(dir.path(),true).unwrap();
}
