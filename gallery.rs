// Compile with rustc --target wasm32-unknown-unknown --crate-type cdylib -O gallery.rs
// Four viewports on small screens, capped on large displays and low-memory devices.
#[no_mangle]
pub extern "C" fn batch(width:u32,height:u32,ram:u32)->u32 {
    let cols=(width/230).clamp(2,12);
    let rows=(height/170+1).clamp(2,10);
    let cap=if ram>0 && ram<=4 {36} else {72};
    (cols*rows*4).clamp(24,cap)
}
