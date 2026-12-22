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
