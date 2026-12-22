use std::{env, fs, path::PathBuf, process::Command};

fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    let out = PathBuf::from(env::var_os("OUT_DIR").unwrap());
    let sizes = [16usize, 20, 24, 32, 40, 48, 64, 96, 128, 256];
    let mut ico = vec![0,0,1,0,sizes.len() as u8,0];
    let mut images = Vec::new();
    for n in sizes {
        let mut rgba = Vec::new();
        for row in 0..n {
            for col in 0..n {
                let mut sum = [0u32; 4];
                for sy in 0..4 {
                    for sx in 0..4 {
                        let at = |v: usize| (v as f32 + 0.5) * 100.0 / (4*n) as f32;
                        if let Some(rgb) = pixel(at(4*col+sx),at(4*row+sy)) {
                            for k in 0..3 { sum[k] += rgb[k] as u32; }
                            sum[3] += 1;
                        }
                    }
                }
                for k in 0..3 { rgba.push((sum[k]/sum[3].max(1)) as u8); }
                rgba.push((sum[3]*255/16) as u8);
            }
        }
        if n == 64 { fs::write(out.join("window.rgba"), &rgba).unwrap(); }
        let mask = n * n.div_ceil(32) * 4;
        let len = 40 + rgba.len() + mask;
        ico.extend([n as u8,n as u8,0,0,1,0,32,0]);
        ico.extend((len as u32).to_le_bytes());
        ico.extend(((6+16*sizes.len()+images.len()) as u32).to_le_bytes());
        for field in [40,n as u32,2*n as u32,0x00200001,0,rgba.len() as u32,0,0,0,0] {
            images.extend(field.to_le_bytes());
        }
        for row in rgba.chunks_exact(4*n).rev() {
            for c in row.chunks_exact(4) { images.extend([c[2],c[1],c[0],c[3]]); }
        }
        // Bottom-up, DWORD-aligned AND mask for shell icon readers.
        let stride = mask/n;
        let offset = images.len();
        images.resize(offset+mask,0);
        for (y,row) in rgba.chunks_exact(4*n).rev().enumerate() {
            for (x,c) in row.chunks_exact(4).enumerate() {
                if c[3] == 0 { images[offset+y*stride+x/8] |= 0x80 >> (x%8); }
            }
        }
    }
    ico.extend(images);
    fs::write(out.join("app.ico"), ico).unwrap();
    fs::write(out.join("app.rc"), "1 ICON \"app.ico\"\r\n").unwrap();
    let sdk = PathBuf::from(env::var_os("ProgramFiles(x86)").unwrap()).join("Windows Kits/10/bin");
    let rc = fs::read_dir(sdk).unwrap().flatten().map(|e| e.path().join("x64/rc.exe"))
        .filter(|p| p.is_file()).max().expect("Windows SDK resource compiler");
    assert!(Command::new(rc).current_dir(&out).args(["/nologo","app.rc"]).status().unwrap().success());
    println!("cargo:rustc-link-arg={}",out.join("app.res").display());
}

fn pixel(x: f32, y: f32) -> Option<[u8;3]> {
    let radius = |a:f32,b:f32| a*a+b*b;
    if radius(((x-50.).abs()-28.).max(0.),((y-50.).abs()-28.).max(0.)) > 400. { return None; }
    let sky = [48, (64. + y) as u8, 220];
    Some(if radius(x-68.,y-30.) < 100. { [255,218,97] }
        else if y > 36. + (x-37.).abs()*1.22 && y < 77. && x > 14. { [255,255,255] }
        else if y > 49. + (x-66.).abs()*1.18 && y < 77. && x < 87. { [123,255,239] }
        else { sky })
}
