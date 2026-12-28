use super::{decode, render, save, wide, SystemParametersInfoW};
use anyhow::{ensure, Result};
use std::{io::Cursor, path::Path};

#[derive(Debug, PartialEq, Eq)]
pub enum Action { Desktop, Save, Cancel }

#[repr(C)]
struct Point { x: i32, y: i32 }

#[link(name="user32")]
extern "system" {
    fn CreatePopupMenu() -> isize;
    fn AppendMenuW(menu:isize, flags:u32, id:usize, label:*const u16) -> i32;
    fn GetCursorPos(point:*mut Point) -> i32;
    fn TrackPopupMenuEx(menu:isize, flags:u32, x:i32, y:i32, owner:isize, params:*const std::ffi::c_void) -> i32;
    fn DestroyMenu(menu:isize) -> i32;
}
fn selection(command:i32) -> Action {
    match command { 1=>Action::Desktop, 2=>Action::Save, _=>Action::Cancel }
}

// Use the same native menu for gallery messages and WebView downloads.
// Only an explicit selection can change the Windows desktop.
pub fn choose(owner:isize) -> Action {
    let mut pt=Point{x:0,y:0};
    unsafe {
        if GetCursorPos(&mut pt)==0 {return Action::Cancel}
        let menu=CreatePopupMenu();
        if menu==0 {return Action::Cancel}
        for (id,text) in [(1,"Set as &desktop background (4K)"),(2,"&Save 4K image"),(3,"Cancel")] {
            if AppendMenuW(menu,0,id,wide(text).as_ptr())==0 {
                DestroyMenu(menu);
                return Action::Cancel
            }
        }
        // TPM_RETURNCMD | TPM_NONOTIFY | TPM_RIGHTBUTTON
        let command=TrackPopupMenuEx(menu,0x182,pt.x,pt.y,owner,std::ptr::null());
        DestroyMenu(menu);
        selection(command)
    }
}

fn apply_with(data:&Path, bytes:&[u8], apply:impl FnOnce(&Path)->bool) -> Result<String> {
    let image=decode(bytes)?.to_rgb8();
    ensure!(image.dimensions()==(3840,2160),"Expected a 4K wallpaper");
    let mut bmp=Cursor::new(Vec::new());
    image.write_to(&mut bmp,image::ImageFormat::Bmp)?;
    let path=data.join("Desktop.bmp");
    let previous=if path.try_exists()? {Some(std::fs::read(&path)?)}else{None};
    save(&path,bmp.get_ref(),true)?;
    if !apply(&path) {
        if let Some(old)=previous {save(&path,&old,true)?} else {std::fs::remove_file(&path)?}
        anyhow::bail!("Windows could not change the desktop background");
    }
    Ok("Desktop background set to 4K".into())
}

pub fn set(data:&Path, original:&[u8], native:bool) -> Result<String> {
    apply_with(data,&render(original,native)?,|p| unsafe {
        SystemParametersInfoW(20,0,wide(&p.to_string_lossy()).as_ptr(),3)!=0
    })
}

#[test]
fn only_explicit_desktop_selection_applies() {
    assert_eq!(selection(0),Action::Cancel);
    assert_eq!(selection(3),Action::Cancel);
    assert_eq!(selection(1),Action::Desktop);
    assert_eq!(selection(2),Action::Save);
}
#[test]
fn desktop_reuses_one_file_and_restores_on_error() -> Result<()> {
    let dir=tempfile::tempdir()?;
    let path=dir.path().join("Desktop.bmp");
    let jpg=super::jpeg(&image::DynamicImage::new_rgb8(3840,2160))?;
    std::fs::write(&path,b"previous")?;
    assert!(apply_with(dir.path(),&jpg,|_|false).is_err());
    assert_eq!(std::fs::read(&path)?,b"previous");
    apply_with(dir.path(),&jpg,|p|p==path && image::image_dimensions(p).ok()==Some((3840,2160)))?;
    assert_eq!(std::fs::read_dir(dir.path())?.count(),1);
    Ok(())
}
