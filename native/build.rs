use std::{env, fs, path::PathBuf, process::Command};

fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    let out = PathBuf::from(env::var_os("OUT_DIR").unwrap());
    println!("cargo:rerun-if-changed=afterdark.ico");
    println!("cargo:rerun-if-changed=afterdark.rgba");
    fs::copy("afterdark.ico",out.join("app.ico")).unwrap();
    fs::copy("afterdark.rgba",out.join("window.rgba")).unwrap();
    fs::write(out.join("app.rc"), "1 ICON \"app.ico\"\r\n").unwrap();
    let sdk = PathBuf::from(env::var_os("ProgramFiles(x86)").unwrap()).join("Windows Kits/10/bin");
    let rc = fs::read_dir(sdk).unwrap().flatten().map(|e| e.path().join("x64/rc.exe"))
        .filter(|p| p.is_file()).max().expect("Windows SDK resource compiler");
    assert!(Command::new(rc).current_dir(&out).args(["/nologo","app.rc"]).status().unwrap().success());
    println!("cargo:rustc-link-arg={}",out.join("app.res").display());
}

