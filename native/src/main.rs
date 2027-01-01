#![windows_subsystem = "windows"]
use anyhow::{ensure, Context, Result};
use fs2::FileExt;
use std::sync::atomic::{AtomicU64, Ordering};
use rfd::{FileDialog, MessageButtons, MessageDialog as Dialog, MessageDialogResult};
use serde_json::{json, Value as V};
use sha2::{Digest, Sha256};
use std::{
    collections::HashMap,
    fs,
    io::{Cursor, Read, Write},
    os::windows::{fs::MetadataExt, process::CommandExt},
    path::{Path, PathBuf},
    process::Command,
    sync::{Arc, Mutex},
    time::Duration,
};
use tao::{
    dpi::LogicalSize,
    event::{Event, WindowEvent},
    event_loop::{ControlFlow, EventLoopBuilder},
    window::WindowBuilder,
};
use webview2_com::Microsoft::Web::WebView2::Win32::{
    ICoreWebView2_3, COREWEBVIEW2_HOST_RESOURCE_ACCESS_KIND_DENY_CORS,
};
use windows::core::{Interface, PCWSTR};
use wry::{MemoryUsageLevel, NewWindowResponse, WebContext, WebViewBuilder, WebViewExtWindows};
const SITE: &str = "https://c13ank1ll-afterdark-wallpapers.sublimeoleander9.chatgpt.site/";
const LOCAL: &str = "https://afterdark.invalid/index.html";
const VERSION: &str = env!("CARGO_PKG_VERSION");
const TITLE: &str = concat!("Afterdark Wallpapers v", env!("CARGO_PKG_VERSION"));
type Links = Arc<Mutex<HashMap<String, PathBuf>>>;
fn id() -> String {
    uuid::Uuid::new_v4().simple().to_string()
}
fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(Some(0)).collect()
}
fn alert(s: &str) {
    Dialog::new().set_title(TITLE).set_description(s).show();
}
fn ask(s: &str) -> bool {
    Dialog::new()
        .set_title(TITLE)
        .set_description(s)
        .set_buttons(MessageButtons::YesNo)
        .show()
        == MessageDialogResult::Yes
}
fn get(url: &str, cap: u64) -> Result<Vec<u8>> {
    ensure!(url.starts_with("https://"));
    let c = reqwest::blocking::Client::builder()
        .user_agent("AfterdarkWallpapers/2")
        .https_only(true)
        .connect_timeout(Duration::from_secs(15))
        .timeout(Duration::from_secs(100))
        .build()?;
    let mut b = vec![];
    c.get(url)
        .send()?
        .error_for_status()?
        .take(cap + 1)
        .read_to_end(&mut b)?;
    ensure!(b.len() as u64 <= cap, "Download too large");
    Ok(b)
}
fn hash(b: &[u8]) -> String {
    format!("{:x}", Sha256::digest(b))
}
fn save(p: &Path, b: &[u8], replace: bool) -> Result<()> {
    let mut t = tempfile::NamedTempFile::new_in(p.parent().context("Missing folder")?)?;
    t.write_all(b)?;
    t.as_file().sync_all()?;
    if replace {
        t.persist(p)?;
    } else {
        t.persist_noclobber(p)?;
    }
    Ok(())
}
fn decode(b: &[u8]) -> Result<image::DynamicImage> {
    let mut r = image::ImageReader::new(Cursor::new(b)).with_guessed_format()?;
    let mut l = image::Limits::default();
    l.max_image_width = Some(16384);
    l.max_image_height = Some(16384);
    l.max_alloc = Some(400_000_000);
    r.limits(l);
    Ok(r.decode()?)
}
fn jpeg(im: &image::DynamicImage) -> Result<Vec<u8>> {
    let mut out = vec![];
    let mut encoder = image::codecs::jpeg::JpegEncoder::new_with_quality(&mut out, 96);
    if let Some(rgb) = im.as_rgb8() {
        encoder.encode_image(rgb)?;
    } else {
        encoder.encode_image(&im.to_rgb8())?;
    }
    Ok(out)
}
// Preserve original JPEG bytes for the known native 4K collections.
fn direct_4k(row: &V) -> bool {
    matches!(row["game"].as_str(), Some("Square One" | "GTA VI" | "BioShock Remastered" | "BioShock 2 Remastered"))
        && row["width"] == 3840 && row["height"] == 2160
}
fn render(b: &[u8], native: bool) -> Result<Vec<u8>> {
    let im = decode(b)?;
    if native {
        ensure!(
            im.width() == 3840 && im.height() == 2160 && b.starts_with(&[255, 216]),
            "Unexpected native artwork"
        );
        return Ok(b.to_vec());
    }
    render_scene(im)
}
fn render_scene(im: image::DynamicImage) -> Result<Vec<u8>> {
    let resized = im.resize_to_fill(3840, 2160, image::imageops::FilterType::Lanczos3);
    drop(im);
    let out = resized.adjust_contrast(2.0)
        .unsharpen(0.7, 4);
    jpeg(&out)
}
fn clean(s: &str) -> String {
    s.chars()
        .filter(|c| !c.is_control() && !r#"\/:*?"<>|"#.contains(*c))
        .take(152)
        .collect()
}
fn free(dir: &Path, base: &str, ext: &str) -> PathBuf {
    for n in 0..100000 {
        let p = dir.join(if n == 0 {
            format!("{base}.{ext}")
        } else {
            format!("{base} ({n}).{ext}")
        });
        if !p.exists() {
            return p;
        }
    }
    unreachable!()
}
mod desktop;
fn export(m: &str, root: &Path, catalog: &V, atomic: &V, desktop_dir: Option<&Path>) -> Result<String> {
    let pics = root.join("Wallpapers");
    if let Some(k) = m.strip_prefix("wallpaper:") {
        let refs: V = serde_json::from_str(include_str!("../originals.json"))?;
        let row = refs.get(k).context("Unknown artwork")?;
        let b = get(
            &format!("https://afterdark-wallpaper-downloads.halecloud131.chatgpt.site/assets/{k}"),
            33554432,
        )?;
        ensure!(
            row[1].as_str() == Some(hash(&b).as_str()),
            "Original checksum failed"
        );
        if let Some(dir)=desktop_dir { return desktop::set(dir,&b,false); }
        let name = clean(row[0].as_str().unwrap());
        save(
            &free(&pics, &name, k.rsplit('.').next().unwrap()),
            &b,
            false,
        )?;
        save(
            &free(&pics, &format!("{name} - enhanced 4K"), "jpg"),
            &render(&b, false)?,
            false,
        )?;
    } else {
        let batch = m.starts_with("batch1:");
        let row = if batch {
            let i = m[7..].parse::<i64>()?;
            catalog
                .as_array()
                .context("Missing catalogue")?
                .iter()
                .find(|v| v["id"] == i)
                .context("Unknown item")?
        } else {
            atomic
                .get(
                    m.strip_prefix("export:")
                        .context("Invalid export")?
                        .parse::<usize>()?,
                )
                .context("Unknown screenshot")?
        };
        let native = direct_4k(row);
        let title = clean(&format!(
            "{} - {}",
            row["game"].as_str().unwrap_or("Atomic Heart"),
            row["name"].as_str().context("Missing title")?
        ));
        let output = if desktop_dir.is_some() { None } else {
        let Some(path) = FileDialog::new()
            .set_directory(&pics)
            .add_filter("JPEG", &["jpg"])
            .set_file_name(format!("{title} - {} 4K.jpg",if native {"native"} else {"enhanced"}))
            .save_file()
        else {
            return Ok("Cancelled".into());
        };
        ensure!(
            path.extension()
                .is_some_and(|e| e.eq_ignore_ascii_case("jpg")),
            "Choose a .jpg file"
        );
            Some(path)
        };
        let b = if let Some(url) = row["url"].as_str() {
            let b = get(url, 33554432)?;
            let h = hash(&b);
            ensure!(
                ["sha256","alternateSha256"].iter().any(|&key|row[key].as_str().is_some_and(|s|s.eq_ignore_ascii_case(&h))),
                "Screenshot verification failed"
            );
            b
        } else {
            fs::read(pics.join(row["file"].as_str().context("Missing file")?))?
        };
        // Use the same 16:9 framing as the gallery preview.
        let courtyard = row["courtyardCrop"] == true;
        let motel_crop = row["game"] == "GTA VI" && (courtyard || row["signCrop"] == true);
        let b=if row["game"]=="GTA VI" && row["highwayCrop"]==true {
            let source=decode(&b)?;
            ensure!(source.width()==3840 && source.height()==2160,"Unexpected highway dimensions");
            let width = row["width"].as_u64().context("Missing crop width")? as u32;
            ensure!(matches!(width, 2784 | 3008), "Unexpected highway crop");
            render_scene(source.crop_imm((3840-width)/2,0,width,width*9/16))?
        }else if motel_crop {
            let source = decode(&b)?;
            let w = row["width"].as_u64().context("Missing motel crop width")? as u32;
            let h = row["height"].as_u64().context("Missing motel crop height")? as u32;
            ensure!(w > 0 && h > 0 && w <= source.width() && h <= source.height() && w*9 == h*16, "Invalid motel crop");
            let x = if courtyard {source.width()-w} else {(source.width()-w)/2};
            let y = if courtyard {0} else {(source.height()-h)/2};
            render_scene(source.crop_imm(x,y,w,h))?
        }else{b};
        let native=native || motel_crop || (row["game"]=="GTA VI" && row["highwayCrop"]==true);
        if let Some(dir)=desktop_dir { return desktop::set(dir,&b,native); }
        save(&output.context("Missing output path")?, &render(&b, native)?, true)?;
    }
    Ok("Saved 4K wallpaper".into())
}

fn image_file(p: &Path) -> bool {
    matches!(
        p.extension()
            .and_then(|e| e.to_str())
            .unwrap_or("")
            .to_ascii_lowercase()
            .as_str(),
        "jpg" | "jpeg" | "png" | "bmp" | "webp" | "avif"
    )
}
fn folders(data: &Path) -> Vec<PathBuf> {
    fs::read_to_string(data.join("wallpaper-folders.txt"))
        .unwrap_or_default()
        .trim_start_matches('\u{feff}')
        .lines()
        .filter(|s| !s.is_empty())
        .map(PathBuf::from)
        .collect()
}
fn scan(p: &Path) -> impl Iterator<Item = PathBuf> {
    walkdir::WalkDir::new(p)
        .follow_links(false)
        .into_iter()
        .filter_map(|x| x.ok())
        .filter(|e| e.file_type().is_file() && image_file(e.path()))
        .map(|e| e.into_path())
}
fn drive(data: &Path) -> Result<PathBuf> {
    let path = fs::read_to_string(data.join("google-drive-folder.txt"))
        .context("Choose your Google Drive for desktop folder first")?;
    let root = PathBuf::from(path);
    ensure!(root.is_absolute() && root.is_dir(), "Google Drive folder unavailable. Start Drive for desktop or choose your folder again.");
    Ok(root.join("Afterdark Wallpapers"))
}
fn choose_drive(data: &Path) -> Result<String> {
    let root = FileDialog::new().set_title("Google Drive for desktop — choose My Drive or a synced folder").pick_folder().context("Cancelled")?;
    ensure!(ask(&format!("Use {} for Google Drive copies? Choose a folder synced by Google Drive for desktop. The app cannot verify cloud sync.",root.display())), "Cancelled");
    fs::create_dir_all(root.join("Afterdark Wallpapers"))?;
    fs::write(data.join("google-drive-folder.txt"), root.to_str().context("Unsupported path")?)?;
    Ok("Google Drive folder saved".into())
}
#[test]
fn drive_requires_an_available_selection() {
    let tmp = tempfile::tempdir().unwrap();
    let root = tmp.path().join("My Drive");
    assert!(drive(tmp.path()).is_err());
    fs::write(tmp.path().join("google-drive-folder.txt"),root.to_str().unwrap()).unwrap();
    assert!(drive(tmp.path()).is_err());
    fs::create_dir(&root).unwrap();
    assert_eq!(drive(tmp.path()).unwrap(),root.join("Afterdark Wallpapers"));
}
fn fingerprint(p: &Path) -> Result<String> {
    let mut f = fs::File::open(p)?;
    let mut h = Sha256::new();
    std::io::copy(&mut f, &mut h)?;
    Ok(h.finalize()
        .iter()
        .map(|x| format!("{x:02X}"))
        .collect::<Vec<_>>()
        .join("-"))
}
#[link(name = "user32")]
extern "system" {
    fn SystemParametersInfoW(action: u32, param: u32, value: *const u16, flags: u32) -> i32;
}
fn cloud(data: &Path, cancelled: impl Fn() -> bool) -> Vec<(PathBuf, String, String)> {
    let mut rows = vec![];
    let Ok(base) = drive(data) else { return rows };
    for e in fs::read_dir(data.join("google-drive-library"))
        .into_iter()
        .flatten()
        .flatten()
    {
        if e.path().extension().is_none_or(|x| x != "list") {
            continue;
        }
        let Ok(t) = fs::read_to_string(e.path()) else {
            continue;
        };
        let mut lines = t.trim_start_matches('\u{feff}').lines();
        let Some(dir) = lines.next().map(PathBuf::from) else {
            continue;
        };
        if !dir.starts_with(&base) {
            continue;
        }
        for line in lines {
            if cancelled() { return vec![]; }
            let f: Vec<_> = line.split('\t').collect();
            if f.len() < 3
                || f[1].len() != 95
                || !f[1].bytes().all(|b| b.is_ascii_hexdigit() || b == 45)
            {
                continue;
            }
            let p = dir.join(f[0]);
            if !p.starts_with(&base)
                || p.components().any(|c| c == std::path::Component::ParentDir)
                || !image_file(&p)
            {
                continue;
            }
            let status = match p.metadata() {
                Err(_) => "Unavailable",
                Ok(m) if m.len().to_string() != f[2] => "Changed since import",
                _ => "Available in folder",
            };
            rows.push((p, f[1].into(), status.into()));
        }
    }
    rows
}
fn cloud_action(msg: &str, data: &Path) -> Result<String> {
    if msg == "cloud-choose" { return choose_drive(data); }
    let base = drive(data)?;
    let catalog = data.join("google-drive-library");
    if msg == "cloud-open" {
        open::that(base)?;
        return Ok("Opened Google Drive folder".into());
    }
    ensure!(msg == "cloud-all" || msg.starts_with("cloud-copy:"), "Unknown Google Drive action");
    let mut dirs = folders(data);
    if let Some(v) = msg.strip_prefix("cloud-copy:") {
        dirs = if v.is_empty() {
            vec![FileDialog::new().pick_folder().context("Cancelled")?]
        } else {
            ensure!(dirs.contains(&PathBuf::from(v)));
            vec![PathBuf::from(v)]
        }
    }
    ensure!(
        ask(&format!(
            "Copy images from {} folder(s) into {}? Existing files will be kept.",
            dirs.len(),
            base.display()
        )),
        "Cancelled"
    );
    fs::create_dir_all(&base)?;
    fs::create_dir_all(&catalog)?;
    let base = base.canonicalize()?;
    let mut count = 0;
    for dir in dirs {
        let dir = dir.canonicalize()?;
        ensure!(
            !dir.starts_with(&base) && !base.starts_with(&dir),
            "Overlapping source and destination"
        );
        let dest = base.join(dir.file_name().context("Choose a subfolder")?);
        fs::create_dir_all(&dest)?;
        let mut index = fs::File::create(catalog.join(format!("{}.list", id())))?;
        let normal = drive(data)?.join(dir.file_name().unwrap());
        writeln!(index, "{}", normal.display())?;
        for p in scan(&dir) {
            let rel = p.strip_prefix(&dir)?;
            let target = dest.join(rel);
            if target.exists() {
                continue;
            }
            fs::create_dir_all(target.parent().unwrap())?;
            ensure!(target.parent().unwrap().canonicalize()?.starts_with(&base));
            let h = fingerprint(&p)?;
            let mut tmp = tempfile::NamedTempFile::new_in(target.parent().unwrap())?;
            std::io::copy(&mut fs::File::open(&p)?, &mut tmp)?;
            tmp.as_file().sync_all()?;
            ensure!(fingerprint(tmp.path())? == h);
            tmp.persist_noclobber(&target)?;
            let meta = target.metadata()?;
            writeln!(
                index,
                "{}\t{}\t{}\t{}",
                rel.display(),
                h,
                meta.len(),
                meta.last_write_time()
            )?;
            if let Ok(im) = image::open(&p) {
                let _ = im
                    .thumbnail(360, 360)
                    .save(catalog.join(format!("{h}.jpg")));
            }
            count += 1;
        }
    }
    Ok(format!("Verified {count} new local copies. Check sync in Google Drive."))
}
fn link(links: &Links, p: PathBuf) -> String {
    let key = id();
    links.lock().unwrap().insert(key.clone(), p);
    key
}
fn post(view: &wry::WebView, v: V) {
    let s = wide(&v.to_string());
    unsafe {
        let _ = view.webview().PostWebMessageAsJson(PCWSTR(s.as_ptr()));
    }
}
fn apply_wall(p: &Path, data: &Path) -> Result<()> {
    if ask(&format!("Set {} as your desktop background?", p.display())) {
        let dest = data.join("Desktop.bmp");
        decode(&fs::read(p)?)?.to_rgb8().save(&dest)?;
        ensure!(
            unsafe { SystemParametersInfoW(20, 0, wide(&dest.to_string_lossy()).as_ptr(), 3) } != 0,
            "Windows could not change wallpaper"
        );
    }
    Ok(())
}

fn update(root: &Path) -> Result<Option<PathBuf>> {
    let api = "https://api.github.com/repos/C13ANK1LL01/wallpaper";
    let owner: V = serde_json::from_slice(&get(api, 1048576)?)?;
    ensure!(
        owner["owner"]["id"] == 323831270i64 && owner["full_name"] == "C13ANK1LL01/wallpaper",
        "Unexpected publisher"
    );
    let release: V = serde_json::from_slice(&get(&format!("{api}/releases/latest"), 1048576)?)?;
    let tag = release["tag_name"].as_str().context("Missing release")?;
    let v = semver::Version::parse(tag.strip_prefix('v').context("Unexpected version")?)?;
    ensure!(v.pre.is_empty() && v.build.is_empty());
    if v <= semver::Version::parse(VERSION)? {
        return Ok(None);
    }
    let url = format!("https://github.com/C13ANK1LL01/wallpaper/releases/download/{tag}/Afterdark");
    let digest = String::from_utf8(get(&format!("{url}.sha256"), 1024)?)?;
    let b = get(&format!("{url}.zip"), 33554432)?;
    ensure!(
        digest.trim().eq_ignore_ascii_case(&hash(&b)),
        "Update checksum mismatch"
    );
    let mut archive = zip::ZipArchive::new(Cursor::new(b))?;
    let temp = tempfile::tempdir_in(root)?;
    fs::create_dir(temp.path().join("ui"))?;
    for n in [
        "ui/index.html",
        "ui/atomic.js",
        "ui/batch1.js",
        "ui/batch1.json",
        "Apply.exe",
        "AfterdarkWallpapers.exe",
    ] {
        let entry = archive.by_name(n)?;
        let size = entry.size();
        ensure!(size > 0 && size <= 33554432);
        let mut file = fs::File::create(temp.path().join(n))?;
        ensure!(std::io::copy(&mut entry.take(size + 1), &mut file)? == size);
    }
    fs::copy(
        temp.path().join("Apply.exe"),
        temp.path().join("ApplyRunner.exe"),
    )?;
    let dst = root.join(format!("update-{}", id()));
    fs::rename(temp.path(), &dst)?;
    Ok(Some(dst))
}

enum Msg {
    Ipc(String, String),
    Check(bool),
    Checked(bool, Result<Option<PathBuf>>),
    Done(Result<String>, bool),
    List(u64, V),
    Fallback,
    Download(Option<PathBuf>),
}
type Proxy = tao::event_loop::EventLoopProxy<Msg>;
fn catalogues(root: &Path) -> Result<(V, V, String)> {
    let mut items = vec![];
    let mut rows = vec![];
    for n in [
        "Chelomey",
        "Hedgie",
        "Twins-Overlook",
        "Twins-Theatre",
        "Vavilov",
        "Winter-Station",
    ] {
        let file = format!("{n}.jpg");
        let title = n.replace('-', " ");
        items.push(json!([
            title,
            format!("https://afterdark.invalid/Thumbnails/{file}"),
            file,
            ""
        ]));
        rows.push(json!({"name":title,"file":file}));
    }
    let shots: Vec<V> = serde_json::from_str(
        include_str!("../../catalog/atomic-heart-titles.json").trim_start_matches('\u{feff}'),
    )?;
    for mut row in shots {
        let file = format!(
            "Atomic Heart - {}.jpg",
            row["oldName"].as_str().context("Missing name")?
        );
        let src = if root.join("Wallpapers").join(&file).exists() {
            json!(format!("https://pictures.invalid/{file}"))
        } else {
            row["url"].clone()
        };
        items.push(json!([row["name"], src, file, row["url"]]));
        row["file"] = json!(file);
        rows.push(row);
    }
    let read = |n: &str| -> Result<String> {
        Ok(fs::read_to_string(root.join("ui").join(n))?
            .trim_start_matches('\u{feff}')
            .to_owned())
    };
    let catalogue: V = serde_json::from_str(&read("batch1.json")?)?;
    ensure!(catalogue.as_array().is_some_and(|a| !a.is_empty()));
    let atomic = read("atomic.js")?.replace("/*LOCAL_ITEMS*/[]", &serde_json::to_string(&items)?);
    let batch = read("batch1.js")?;
    ensure!(batch.contains("/*BATCH1_SHOTS*/[]"));
    let js=["(()=>{let n=0;function load(){if(!document.getElementById('grid')||!document.getElementById('title')||typeof render!=='function'){if(++n<120)setTimeout(load,250);return;}try{\n",&atomic,"\n}catch(e){console.error(e);}try{\n",&batch,"\n}catch(e){console.error(e);}}load();})()"].concat();
    Ok((catalogue, V::Array(rows), js))
}
fn top_images(dir: &Path) -> impl Iterator<Item = PathBuf> {
    fs::read_dir(dir).into_iter().flatten().flatten()
        .filter(|e| e.file_type().is_ok_and(|t| t.is_file()))
        .map(|e| e.path()).filter(|p| image_file(p))
}

#[test]
fn local_listing_skips_subfolders() -> Result<()> {
    let dir = tempfile::tempdir()?;
    let path = dir.path();
    fs::create_dir(path.join("nested"))?;
    for file in ["cover.JPG", "notes.txt", "nested/hidden.png"] {
        fs::write(path.join(file), [])?;
    }
    assert_eq!(top_images(path).collect::<Vec<_>>(), vec![path.join("cover.JPG")]);
    assert_eq!(scan(path).count(), 2);
    Ok(())
}

fn listing(
    proxy: Proxy,
    generation: u64,
    current: Arc<AtomicU64>,
    root: PathBuf,
    data: PathBuf,
    links: Links,
    atomic: Arc<V>,
    only: bool,
) {
    let cancelled = || current.load(Ordering::Relaxed) != generation;
    let send = |v| {
        let _ = proxy.send_event(Msg::List(generation, v));
    };
    let rows = atomic.as_array().unwrap();
    send(
        json!({"kind":"atomicTitles","rows":rows.iter().map(|r|json!([r["file"],r["name"]])).collect::<Vec<_>>()}),
    );
    for p in top_images(&root.join("Wallpapers")) {
        if cancelled() { return; }
        let file = p.file_name().unwrap().to_string_lossy();
        if only == rows.iter().any(|r| r["file"] == file.as_ref()) {
            send(json!(file))
        }
    }
    if only {
        let mut missing = 0;
        for row in rows.iter().skip(6) {
            if cancelled() { return; }
            let Some(name) = row["file"].as_str() else {continue};
            let target = root.join("Wallpapers").join(name);
            if target.exists() { continue; }
            let result = (|| -> Result<()> {
                let bytes = get(row["url"].as_str().context("Missing URL")?, 16777216)?;
                ensure!(row["sha256"] == hash(&bytes));
                save(&target, &bytes, false)
            })();
            if result.is_ok() {send(json!(name));} else {missing += 1;}
        }
        send(json!(format!(":shots:{}:{missing}", rows.len()-6)));
        send(json!({"kind":"syncDone"}));
        return;
    }
    let dirs = folders(&data);
    send(json!({"kind":"folders","folders":dirs}));
    for dir in dirs {
        let mut chunk = vec![];
        for p in scan(&dir) {
            if cancelled() { return; }
            chunk.push(json!([link(&links, p.clone()), p]));
            if chunk.len() == 100 {
                send(json!({"kind":"images","folder":dir,"rows":chunk,"complete":false}));
                chunk.clear()
            }
        }
        send(json!({"kind":"images","folder":dir,"rows":chunk,"complete":true,"skipped":0}));
    }
    for group in cloud(&data, cancelled).chunks(100) {
        if cancelled() { return; }
        let mut chunk = vec![];
        for (p, h, s) in group {
            let thumb = data.join(format!("google-drive-library/{h}.jpg"));
            let key = if thumb.exists() {
                link(&links, thumb)
            } else {
                String::new()
            };
            chunk.push(json!([link(&links, p.clone()), p, key, s]));
        }
        send(json!({"kind":"cloud","rows":chunk}));
    }
    send(json!({"kind":"syncDone"}));
}
fn local_action(m: &str, data: &Path, pics: &Path, links: &Links) -> Result<String> {
    if m.starts_with("cloud-") {
        return cloud_action(m, data);
    }
    if m == "add-folder" || m.starts_with("remove-folder:") {
        let mut dirs = folders(data);
        if m == "add-folder" {
            let p = FileDialog::new().pick_folder().context("Cancelled")?;
            if !dirs.contains(&p) {
                dirs.push(p)
            }
        } else {
            dirs.retain(|p| p != Path::new(&m[14..]));
        }
        save(
            &data.join("wallpaper-folders.txt"),
            dirs.iter()
                .map(|p| p.to_string_lossy())
                .collect::<Vec<_>>()
                .join("\r\n")
                .as_bytes(),
            true,
        )?;
        return Ok("Library updated".into());
    }
    let p = if let Some(k) = m.strip_prefix("linked:") {
        links
            .lock()
            .unwrap()
            .get(k)
            .context("Unknown image")?
            .clone()
    } else {
        ensure!(image_file(Path::new(m)) && clean(m) == m);
        pics.join(m)
    };
    apply_wall(&p, data)?;
    Ok(TITLE.into())
}
#[test]
fn export_sizes() -> Result<()> {
    for game in ["BioShock Remastered", "BioShock 2 Remastered"] {
        ensure!(direct_4k(&serde_json::json!({"game":game,"width":3840,"height":2160})));
        ensure!(!direct_4k(&serde_json::json!({"game":game,"width":1920,"height":1080})));
    }
    ensure!(!direct_4k(&serde_json::json!({"game":"BioShock Infinite","width":1920,"height":1080})));
    let b = jpeg(&image::DynamicImage::new_rgb8(640, 360))?;
    ensure!(render(&b, true).is_err());
    let out = render(&b, false)?;
    ensure!(render(&out, true)? == out);
    Ok(())
}

mod taskbar;
fn run() -> Result<()> {
    let smoke = std::env::args().any(|a| a == "--smoke");
    let root = std::env::current_exe()?.parent().unwrap().to_path_buf();
    let pics = root.join("Wallpapers");
    fs::create_dir_all(&pics)?;
    let data = if smoke {
        root.join("test-data")
    } else {
        PathBuf::from(std::env::var_os("LOCALAPPDATA").context("Missing user profile")?)
            .join("C13ANK1LL/WallpaperData")
    };
    fs::create_dir_all(&data)?;
    let lock = fs::OpenOptions::new()
        .create(true)
        .write(true)
        .truncate(false)
        .open(data.join("native.lock"))?;
    lock.try_lock_exclusive()
        .context("Wallpapers is already running")?;
    let (catalog, atomic, script) = catalogues(&root)?;
    let catalog = Arc::new(catalog);
    let atomic = Arc::new(atomic);
    let events = EventLoopBuilder::<Msg>::with_user_event().build();
    use tao::platform::windows::WindowBuilderExtWindows;
    let icon = tao::window::Icon::from_rgba(
        include_bytes!(concat!(env!("OUT_DIR"), "/window.rgba")).to_vec(), 64, 64
    ).expect("embedded application icon");
    let window = WindowBuilder::new()
        .with_window_icon(Some(icon.clone()))
        .with_taskbar_icon(Some(icon))
        .with_visible(false)
        .with_title(TITLE)
        .with_inner_size(LogicalSize::new(1280, 850))
        .build(&events)?;
    let mut ctx = WebContext::new(Some(data.clone()));
    let proxy = events.create_proxy();
    let ipc = proxy.clone();
    let dl = proxy.clone();
    let links: Links = Default::default();
    let paths = links.clone();
    use tao::platform::windows::WindowExtWindows;
    let owner=window.hwnd() as isize;
    let staged=tempfile::Builder::new().prefix("background-").tempdir_in(&data)?;
    let incoming=staged.path().to_path_buf();
    let dest = pics.clone();
    let count = Arc::new(std::sync::atomic::AtomicUsize::new(0));
    let active = count.clone();
    let view=WebViewBuilder::new_with_web_context(&mut ctx).with_url("about:blank").with_devtools(false)
 .with_navigation_handler(|u|u=="about:blank"||u.starts_with(SITE)||u.starts_with(LOCAL))
 .with_new_window_req_handler(|_,_|NewWindowResponse::Deny)
 .with_initialization_script("if(window===top&&location.protocol==='https:')addEventListener('DOMContentLoaded',()=>window.chrome.webview.postMessage('native-ready'),{once:true})")
 .with_ipc_handler(move|r|{if r.body().len()<4096{let _=ipc.send_event(Msg::Ipc(r.uri().to_string(),r.body().clone()));}})
 .with_asynchronous_custom_protocol("linked".into(),move|_,r,responder|{
 let key=r.uri().path().trim_start_matches('/');
 let p=paths.lock().unwrap().get(key).cloned();
 std::thread::spawn(move||{
 let bytes=p.and_then(|p|{if p.metadata().ok()?.len()>64000000{return None}fs::read(p).ok()});
 let mime=match bytes.as_deref().and_then(|b|image::guess_format(b).ok()){Some(f)=>f.to_mime_type(),None=>"application/octet-stream"};
 responder.respond(wry::http::Response::builder().status(if bytes.is_some(){200}else{404}).header("Content-Type",mime).header("Cache-Control","no-store").body(bytes.unwrap_or_default()).unwrap());
 });})
 .with_download_started_handler(move|_,path|{
 if !image_file(path){return false}
 let Some(name)=path.file_name().and_then(|s|s.to_str())else{return false};if clean(name)!=name{return false}
 match desktop::choose(owner) {
    desktop::Action::Cancel=>return false,
    desktop::Action::Desktop=>{
        let ext=path.extension().unwrap().to_owned();
        *path=incoming.join(id()).with_extension(ext);
        active.fetch_add(1,std::sync::atomic::Ordering::SeqCst);
        return true
    }
    desktop::Action::Save=>{}
 }
 let mut p=dest.join(name);if p.exists(){p=dest.join(format!("{}-{name}",id()))}
 *path=p;active.fetch_add(1,std::sync::atomic::Ordering::SeqCst);true})
 .with_download_completed_handler(move|_,p,ok|{let _=dl.send_event(Msg::Download(if ok{p}else{None}));})
 .build(&window)?;
    let icons_ok = taskbar::apply(&window);
    if smoke { assert!(icons_ok, "Windows did not load both embedded icons"); }
    else { taskbar::repair(data.clone()); window.set_visible(true); }
    let core = view.webview().cast::<ICoreWebView2_3>()?;
    for (host, dir) in [
        ("afterdark.invalid", root.join("ui")),
        ("pictures.invalid", pics.clone()),
    ] {
        unsafe {
            core.SetVirtualHostNameToFolderMapping(
                PCWSTR(wide(host).as_ptr()),
                PCWSTR(wide(&dir.to_string_lossy()).as_ptr()),
                COREWEBVIEW2_HOST_RESOURCE_ACCESS_KIND_DENY_CORS,
            )?;
        }
    }
    view.load_url(LOCAL)?;
    let mut started = false;
    let mut waiting = false;
    let mut checking = false;
    let mut busy = 0usize;
    let mut generation = 0u64;
    let current = Arc::new(AtomicU64::new(0));
    let mut minimized = false;
    let tick = proxy.clone();
    if !smoke {
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_secs(10));
            while tick.send_event(Msg::Check(false)).is_ok() {
                std::thread::sleep(Duration::from_secs(900))
            }
        });
    }
    events.run(move|event,_,flow|{
 let _=(&ctx,&lock);*flow=ControlFlow::Wait;
 let idle=busy==0&&count.load(std::sync::atomic::Ordering::SeqCst)==0;
 match event{
 Event::WindowEvent{event:WindowEvent::ScaleFactorChanged{..},..}=>{taskbar::apply(&window);}
            Event::WindowEvent{event:WindowEvent::CloseRequested,..}=>if idle{*flow=ControlFlow::Exit}else{window.set_title("Afterdark Wallpapers | Waiting for downloads to finish")},
 Event::WindowEvent{event:WindowEvent::Focused(f),..}=>{let _=view.set_memory_usage_level(if f{MemoryUsageLevel::Normal}else{MemoryUsageLevel::Low});},
 Event::WindowEvent{event:WindowEvent::Resized(_),..}=>{
 let now=window.is_minimized();
 if now==minimized{return}
 minimized=now;
 let _=view.evaluate_script(&format!("window.afterdarkMinimized={};window.dispatchEvent(new Event('afterdark-visibility'))",window.is_minimized()));},
 Event::UserEvent(msg)=>match msg{
 Msg::Fallback=>if waiting{waiting=false;let _=view.load_url(&format!("{LOCAL}?atomic"));},
 Msg::List(g,v)=>if g==generation&&view.url().is_ok_and(|s|s.starts_with(LOCAL)){post(&view,v)},
 Msg::Check(manual)=>if !checking&&idle{
 checking=true;let p=proxy.clone();let r=root.clone();if manual{window.set_title("Afterdark Wallpapers | Checking for updates")}
 std::thread::spawn(move||{let _=p.send_event(Msg::Checked(manual,update(&r)));});
 }else if manual{alert("Check again once current work finishes.")},
 Msg::Checked(manual,r)=>{checking=false;window.set_title(TITLE);match r{
 Ok(Some(stage)) if idle=>{let result=Command::new(stage.join("ApplyRunner.exe")).arg(std::process::id().to_string()).arg(stage.file_name().unwrap().to_string_lossy().trim_start_matches("update-")).spawn();
 match result{Ok(_)=>*flow=ControlFlow::Exit,Err(e)=>alert(&e.to_string())}},
 Ok(Some(stage))=>{let _=fs::remove_dir_all(stage);window.set_title("Afterdark Wallpapers | Update deferred during download")},
 Ok(None)=>if manual{alert("Wallpapers is up to date.")},
 Err(e)=>{window.set_title("Afterdark Wallpapers | Update check failed");if manual{alert(&e.to_string())}}
 }},
 Msg::Download(path)=>{
 count.fetch_update(std::sync::atomic::Ordering::SeqCst,std::sync::atomic::Ordering::SeqCst,|v|v.checked_sub(1)).ok();
 if let Some(path)=path.as_ref().filter(|p|p.parent()==Some(staged.path())&&image_file(p)){
    busy+=1;
    let (p,d,file)=(proxy.clone(),data.clone(),path.clone());
    std::thread::spawn(move||{
        let result=fs::read(&file).map_err(anyhow::Error::from).and_then(|b|desktop::set(&d,&b,false));
        let _=fs::remove_file(file);
        let _=p.send_event(Msg::Done(result,false));
    });
 } else if let Some(path)=path.filter(|p|p.parent()==Some(pics.as_path())&&image_file(p)){
 busy+=1;let p=proxy.clone();std::thread::spawn(move||{
 let result=(||->Result<String>{let out=free(path.parent().unwrap(),&format!("{} - enhanced 4K",path.file_stem().unwrap().to_string_lossy()),"jpg");
 save(&out,&render(&fs::read(path)?,false)?,false)?;Ok("Saved original and 4K copy".into())})();
 let _=p.send_event(Msg::Done(result,false));});}},
 Msg::Done(result,reload)=>{busy=busy.saturating_sub(1);match result{Ok(s)=>{window.set_title(&s);if reload&&view.url().is_ok_and(|s|s.starts_with(LOCAL)){let _=view.reload();}},Err(e)=>{window.set_title(TITLE);alert(&e.to_string())}}},
 Msg::Ipc(url,m)=>{
 let local=url.starts_with(LOCAL);let live=url.starts_with(SITE);
 if !(local||live)||!view.url().is_ok_and(|s|s==url){return}
 if m=="native-ready"{
 if window.is_minimized(){let _=view.evaluate_script("window.afterdarkMinimized=true");}
 if local&&!started{
 started=true;if fs::write(root.join("native-started.txt"),VERSION).is_err(){return}
 if smoke{*flow=ControlFlow::Exit;return}
 waiting=true;let _=view.load_url(SITE);let p=proxy.clone();std::thread::spawn(move||{std::thread::sleep(Duration::from_secs(20));let _=p.send_event(Msg::Fallback);});
 }else if live{
 generation+=1;current.store(generation,Ordering::Relaxed);
 *links.lock().unwrap()=HashMap::new();
 waiting=false;
 let injected=script.replace("/*BATCH1_SHOTS*/[]",&catalog.to_string());
 let _=view.evaluate_script(&injected);
 }else if url.contains("?atomic"){
 let _=view.evaluate_script(r#"(()=>{const nav=document.createElement('nav');for(const [key,label] of [['live','Live gallery'],['local','On this PC'],['refresh','Refresh'],['update','Check for updates'],['folder','Open folder']]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>window.chrome.webview.postMessage('toolbar:'+key);nav.append(b)}document.querySelector('header').after(nav)})()"#);
 }
 return}
 if !started||smoke{return}
 match m.as_str(){
 "toolbar:live"=>{waiting=true;let _=view.load_url(SITE);let p=proxy.clone();std::thread::spawn(move||{std::thread::sleep(Duration::from_secs(20));let _=p.send_event(Msg::Fallback);});},
 "toolbar:local"=>{waiting=false;let _=view.load_url(LOCAL);},
 "toolbar:refresh"|"cloud-refresh"=>{let _=view.reload();},
 "toolbar:update"=>{let _=proxy.send_event(Msg::Check(true));},
 "toolbar:folder"=>{let _=open::that(&pics);},
 "toolbar:ready"=>{},
 "list" if local&&!waiting=>{
 generation+=1;current.store(generation,Ordering::Relaxed);links.lock().unwrap().clear();
 let active_scan=current.clone();
 let args=(proxy.clone(),generation,root.clone(),data.clone(),links.clone(),atomic.clone(),url.contains("?atomic"));
 std::thread::spawn(move||listing(args.0,args.1,active_scan,args.2,args.3,args.4,args.5,args.6));},
 "list"=>{},
 _ if local||m.starts_with("batch1:")||m.starts_with("export:")||m.starts_with("wallpaper:")=>{
 if !idle{alert("Please wait for the current operation to finish.");return}
 let background=if local {false} else {
    match desktop::choose(owner) {
        desktop::Action::Cancel=>return,
        desktop::Action::Desktop=>true,
        desktop::Action::Save=>false
    }
 };
 busy+=1;let(p,r,d,l,c,a)=(proxy.clone(),root.clone(),data.clone(),links.clone(),catalog.clone(),atomic.clone());
 std::thread::spawn(move||{let res=if local{local_action(&m,&d,&r.join("Wallpapers"),&l)}else{export(&m,&r,&c,&a,background.then_some(d.as_path()))};
 let _=p.send_event(Msg::Done(res,local));});},
 _=>{}
 }
 }
 },_=>{}
 }
 })
}
fn main() {
    if let Err(e) = run() {
        if std::env::args().any(|a| a == "--smoke") {
            let _ = fs::write("smoke-error.txt", format!("{e:?}"));
            std::process::exit(1)
        }
        alert(&format!("{e:#}"));
    }
}
