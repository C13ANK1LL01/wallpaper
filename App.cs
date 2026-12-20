using System.Collections.Generic;
using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

partial class Gallery : Form {
 const string site="https://c13ank1ll-afterdark-wallpapers.sublimeoleander9.chatgpt.site/";
 const string local="https://afterdark.invalid/";
 string root=AppDomain.CurrentDomain.BaseDirectory;
 string data=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"C13ANK1LL","WallpaperData");
 WebView2 web=new WebView2();
 FlowLayoutPanel bar=new FlowLayoutPanel();
 Button online,library;
 [DllImport("user32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
 static extern bool SystemParametersInfo(int action,int param,string path,int flags);
 [STAThread] static void Main(){ Application.EnableVisualStyles(); Application.Run(new Gallery()); }
 Button Add(string label,System.Action fn){
 var b=new Button{Text=label,AutoSize=true,Height=36,FlatStyle=FlatStyle.Flat,ForeColor=Color.White,BackColor=Color.FromArgb(40,35,53),Padding=new Padding(9,3,9,3),Cursor=Cursors.Hand};
 b.FlatAppearance.BorderSize=0;b.Click+=delegate{fn();};bar.Controls.Add(b);return b;
 }
 Gallery(){
 Text="C13ANK1LL  /  Afterdark Wallpapers";Icon=System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
 Size=new Size(1320,860);MinimumSize=new Size(1040,600);StartPosition=FormStartPosition.CenterScreen;
 BackColor=Color.FromArgb(17,14,26);Font=new Font("Segoe UI",10);
 bar.Dock=DockStyle.Top;bar.AutoSize=true;bar.Padding=new Padding(10,6,10,6);bar.Enabled=false;
 bar.Controls.Add(new Label{Text="AFTERDARK   /   WALLPAPERS",AutoSize=true,Padding=new Padding(5,9,20,0),ForeColor=Color.Thistle,Font=new Font("Segoe UI",10,FontStyle.Bold)});
 online=Add("Live gallery",delegate{web.CoreWebView2.Navigate(site);});
 library=Add("On this PC",delegate{web.CoreWebView2.Navigate(local+"index.html");});
 Add("Refresh",delegate{web.Reload();});
 check=Add("Check for updates",delegate{CheckNow(true);});schedule.Tick+=delegate{CheckNow(false);};
 Add("Open folder",delegate{System.Diagnostics.Process.Start(Path.Combine(root,"Wallpapers"));});
 web.Dock=DockStyle.Fill;Controls.Add(web);Controls.Add(bar);Shown+=Start;
 Resize+=delegate{UpdateWindowVisibility();};
 }
 bool? lastMinimized;
 async void UpdateWindowVisibility(bool force=false){
   bool minimized=WindowState==FormWindowState.Minimized;
   if(!force&&lastMinimized==minimized)return;
   lastMinimized=minimized;
   if(IsDisposed)return;
   web.Visible=!minimized;
   var core=web.CoreWebView2;
   if(core==null)return;
   try{
     await core.ExecuteScriptAsync("window.afterdarkMinimized="+(minimized?"true":"false")+";window.dispatchEvent(new Event('afterdark-visibility'));");
   }catch(Exception){/* Navigation or shutdown can interrupt this optional update. */}
 }
 bool cloudBusy;
 string DriveRoot {
 get{
 string p=Environment.GetEnvironmentVariable("OneDriveConsumer");
 if(String.IsNullOrWhiteSpace(p))p=Microsoft.Win32.Registry.GetValue(@"HKEY_CURRENT_USER\Software\Microsoft\OneDrive\Accounts\Personal","UserFolder",null) as string;
 return String.IsNullOrWhiteSpace(p)?null:Path.GetFullPath(p);
 }}
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,EntryPoint="FindFirstFileW",ExactSpelling=true)]
 static extern IntPtr FindCloudFile(string path,IntPtr buffer);
 [DllImport("kernel32.dll")] static extern bool FindClose(IntPtr handle);
 [DllImport("cldapi.dll")] static extern uint CfGetPlaceholderStateFromFindData(IntPtr info);
 static uint CloudState(string path){
 IntPtr buf=Marshal.AllocHGlobal(640);
 try{
 var handle=FindCloudFile(path,buf);
 if(handle==new IntPtr(-1))return 0;
 try{uint value=CfGetPlaceholderStateFromFindData(buf);return value==uint.MaxValue?0:value;}
 finally{FindClose(handle);}
 }catch(DllNotFoundException){return 0;}catch(EntryPointNotFoundException){return 0;}
 finally{Marshal.FreeHGlobal(buf);}
 }
 string CatalogDir {get{return Path.Combine(data,"cloud-library");}}
 static string Fingerprint(string file){
 using(var stream=File.OpenRead(file))
 using(var hash=System.Security.Cryptography.SHA256.Create())return BitConverter.ToString(hash.ComputeHash(stream));
 }
 void TinyPreview(string source,string target){
 try{
 using(var image=System.Drawing.Image.FromFile(source)){
 double scale=Math.Min(1,360.0/Math.Max(image.Width,image.Height));
 using(var thumb=new Bitmap(image,Math.Max(1,(int)(image.Width*scale)),Math.Max(1,(int)(image.Height*scale))))thumb.Save(target,System.Drawing.Imaging.ImageFormat.Jpeg);
 }
 }catch(Exception){}
 }
 static bool Inside(string a,string b){
 return (Path.GetFullPath(a).TrimEnd('\\')+"\\").StartsWith(Path.GetFullPath(b).TrimEnd('\\')+"\\",StringComparison.OrdinalIgnoreCase);
 }
 class CopyReport {
 public int copied,existing,ignored;
 public List<string> errors=new List<string>();
 public HashSet<string> seen=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
 public HashSet<string> known=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
 }
 async void CopyAllFolders(){
 if(cloudBusy)return;
 try{
 var sources=ReadFolders();
 if(sources.Count==0){MessageBox.Show(this,"Add a wallpaper folder first.");return;}
 string drive=DriveRoot;
 if(drive==null||!Directory.Exists(drive)||(CloudState(drive)&2)==0){
 MessageBox.Show(this,"Sign in to personal OneDrive on Windows and enable Files On-Demand, then restart Afterdark.");return;
 }
 cloudBusy=true;downloads++;
 try{
 var report=new CopyReport();
 Text="Afterdark Wallpapers | Checking existing OneDrive copies…";
 await System.Threading.Tasks.Task.Run(()=>{
 Directory.CreateDirectory(CatalogDir);
 foreach(string index in Directory.GetFiles(CatalogDir,"*.list")){
 try{
 foreach(var row in CloudRows(index,drive)){
 if(row[2]=="Changed since import"||row[2]=="Unavailable")continue;
 string rel=row[0].Substring(Path.Combine(drive,"Afterdark Wallpapers").Length+1);
 int slash=rel.IndexOf('\\');
 if(slash>8)report.known.Add(rel.Substring(0,slash-8)+rel.Substring(slash)+"|"+row[3]);
 }
 }catch(Exception ex){report.errors.Add(index+" - "+ex.Message);}
 }
 });
 int current=0;
 sources.Sort((a,b)=>a.Length.CompareTo(b.Length));
 foreach(string source in sources){
 Text="Afterdark Wallpapers | Copying folder "+(++current)+" of "+sources.Count;
 try{
 if(!Directory.Exists(source)||Inside(source,drive)||Inside(drive,source)||(File.GetAttributes(source)&FileAttributes.ReparsePoint)!=0){
 report.errors.Add(source+" - unavailable, linked or overlaps OneDrive");continue;
 }
 string batch=Guid.NewGuid().ToString("N");
 string dest=Path.Combine(drive,"Afterdark Wallpapers",new DirectoryInfo(source).Name+"-"+batch.Substring(0,8));
 await System.Threading.Tasks.Task.Run(()=>CopyCloud(source,dest,batch,report));
 }catch(Exception ex){report.errors.Add(source+" - "+ex.Message);}
 }
 string details="";
 if(report.errors.Count>0){
 string log=Path.Combine(data,"OneDrive-copy-errors.txt");
 try{File.WriteAllLines(log,report.errors.ToArray());details="\nDetails in "+log;}
 catch{details="\n"+report.errors[0];}
 }
 if(!IsDisposed){
 MessageBox.Show(this,report.copied+" new copies verified on disk. "+report.existing+" already copied. "+report.ignored+" other or hidden items skipped. "+report.errors.Count+" errors."+details+"\n\nKeep originals until you verify your files on OneDrive.com. Skipped files and errors are not backed up.","OneDrive copy summary");
 if(web.CoreWebView2.Source.StartsWith(local))web.Reload();
 }
 }finally{cloudBusy=false;downloads--;if(!IsDisposed)Text="Afterdark Wallpapers";}
 }catch(Exception ex){MessageBox.Show(this,"Copy incomplete. Keep your originals. "+ex.Message);}
 }
 string CopyCloud(string source,string dest,string batch,CopyReport report=null){
 var dirs=new Stack<string>();dirs.Push(source);
 var rows=new List<string>();
 int ignored=0,failed=0;
 Directory.CreateDirectory(CatalogDir);

 string index=Path.Combine(CatalogDir,batch+".list");
 bool started=false;
 while(dirs.Count>0){
 string[] entries;
 string dir=dirs.Pop();try{entries=Directory.GetFileSystemEntries(dir);}catch(Exception ex){failed++;if(report!=null)report.errors.Add(dir+" - "+ex.Message);continue;}
 foreach(string file in entries){
 try{
 var attrs=File.GetAttributes(file);
 if((attrs&(FileAttributes.Hidden|FileAttributes.System|FileAttributes.ReparsePoint))!=0){ignored++;continue;}
 if((attrs&FileAttributes.Directory)!=0){dirs.Push(file);continue;}
 if(!ImageFile(file)){ignored++;continue;}
 string rel=file.Substring(source.TrimEnd('\\').Length+1);
 if(report!=null&&report.seen.Contains(file))continue;
 string digest=Fingerprint(file);
 if(report!=null&&report.known.Contains(new DirectoryInfo(source).Name+"-"+Path.DirectorySeparatorChar+rel+"|"+digest)){
 report.existing++;report.seen.Add(file);continue;
 }
 if(!started){
 Directory.CreateDirectory(dest);
 File.WriteAllText(index,dest+Environment.NewLine);
 started=true;
 }
 string target=Path.Combine(dest,rel);
 Directory.CreateDirectory(Path.GetDirectoryName(target));
 File.Copy(file,target,false);

 if(digest!=Fingerprint(target))throw new IOException("Verification failed");
 TinyPreview(file,Path.Combine(CatalogDir,digest+".jpg"));
 string row=rel+"\t"+digest+"\t"+new FileInfo(target).Length+"\t"+File.GetLastWriteTimeUtc(target).Ticks;
 File.AppendAllText(index,row+Environment.NewLine);
 rows.Add(row);if(report!=null){report.copied++;report.seen.Add(file);}
 }catch(Exception ex){failed++;if(report!=null)report.errors.Add(file+" - "+ex.Message);}
 }
 }
 if(report!=null)report.ignored+=ignored;
 return rows.Count+" wallpaper copies verified on disk. "+ignored+" other items skipped. "+failed+" errors.\n\nKeep originals until OneDrive finishes syncing and you verify them online. Skipped items and failed copies are not backed up.\n\n"+dest;
 }
 async void CloudImport(string source){
 if(cloudBusy)return;
 try{
 string drive=DriveRoot;
 if(drive==null||!Directory.Exists(drive)||(CloudState(drive)&2)==0){
 MessageBox.Show(this,"Sign in to personal OneDrive on Windows and enable Files On-Demand, then restart Afterdark.");return;
 }
 if(String.IsNullOrEmpty(source)){
 using(var dlg=new FolderBrowserDialog{Description="Choose a wallpaper folder to copy to personal OneDrive",ShowNewFolderButton=false}){
 if(dlg.ShowDialog(this)!=DialogResult.OK)return;
 source=dlg.SelectedPath;
 }
 }else if(!ReadFolders().Contains(source))return;
 if(Inside(source,drive)||Inside(drive,source)||!Directory.Exists(source)){
 MessageBox.Show(this,"Choose an available folder outside OneDrive that does not contain your OneDrive folder.");return;
 }
 string batch=Guid.NewGuid().ToString("N");
 string dest=Path.Combine(drive,"Afterdark Wallpapers",new DirectoryInfo(source).Name+"-"+batch.Substring(0,8));
 if(MessageBox.Show(this,"Copy supported wallpapers and subfolders from "+source+" to personal OneDrive?\n\n"+dest+"\n\nThis uses OneDrive storage and local space while syncing. Originals will stay in place.","Copy to OneDrive",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
 cloudBusy=true;downloads++;
 try{
 Text="Afterdark Wallpapers | Copying and verifying wallpapers…";
 string result=await System.Threading.Tasks.Task.Run(()=>CopyCloud(source,dest,batch));
 if(!IsDisposed){
 MessageBox.Show(this,result,"OneDrive import");
 if(web.CoreWebView2.Source.StartsWith(local))web.Reload();
 }
 }finally{downloads--;cloudBusy=false;if(!IsDisposed)Text="Afterdark Wallpapers";}
 }catch(Exception ex){if(!IsDisposed)MessageBox.Show(this,"Keep the originals. "+ex.Message);}
 }
 [DllImport("kernel32.dll",EntryPoint="CreateFileW",ExactSpelling=true,CharSet=CharSet.Unicode)]
 static extern Microsoft.Win32.SafeHandles.SafeFileHandle OpenCloudMetadata(string path,uint access,uint share,IntPtr security,uint creation,uint flags,IntPtr template);
 [DllImport("cldapi.dll",ExactSpelling=true)]
 static extern int CfGetPlaceholderInfo(Microsoft.Win32.SafeHandles.SafeFileHandle file,int level,[Out] byte[] info,uint size,out uint returned);
 static int SyncFlag(string path,uint state){
 try{
 using(var file=OpenCloudMetadata(path,0x80,7,IntPtr.Zero,3,0,IntPtr.Zero)){
 if(!file.IsInvalid){
 var info=new byte[8192];uint returned;
 if(CfGetPlaceholderInfo(file,0,info,(uint)info.Length,out returned)==0&&returned>=8){
 int value=BitConverter.ToInt32(info,4);
 if(value==0||value==1)return value;
 }
 }
 }
 }catch(EntryPointNotFoundException){}catch(DllNotFoundException){}
 return (state&9)==9?1:(state&1)!=0?0:-1;
 }
 static string CheckCopy(string path,string[] parts){
 var info=new FileInfo(path);
 if(!info.Exists)return "Unavailable";
 if(info.Length.ToString()!=parts[2])return "Changed since import";
 uint state=CloudState(path);
 bool remote=(state&16)!=0||((uint)info.Attributes&0x401000)!=0;
 int synced=SyncFlag(path,state);
 if(synced<0)return "Status unavailable";
 if(synced==0)return "Sync pending";
 if(info.LastWriteTimeUtc.Ticks.ToString()!=parts[3]){
 if(remote)return "Online - check version";
 if(Fingerprint(path)!=parts[1])return "Changed since import";
 }
 return remote?"Online only":"Synced";
 }
 List<string[]> CloudRows(string index,string drive){
 var rows=new List<string[]>();
 var lines=File.ReadAllLines(index);
 if(lines.Length==0||!Inside(lines[0],Path.Combine(drive,"Afterdark Wallpapers")))return rows;
 foreach(string line in lines){
 if(line==lines[0])continue;
 var parts=line.Split('\t');
 if(parts.Length!=4||parts[1].Length!=95||parts[1].IndexOfAny(new[]{'\\','/',':'})>=0)continue;
 string path=Path.Combine(lines[0],parts[0]);
 if(!Inside(path,lines[0])||!ImageFile(path))continue;
 string status="Unavailable";
 try{
 status=CheckCopy(path,parts);
 }catch{}
 rows.Add(new[]{path,Path.Combine(CatalogDir,parts[1]+".jpg"),status,parts[1]});
 }
 return rows;
 }
 async void ShowCloud(CoreWebView2 c,int id){
 try{
 string drive=DriveRoot;
 if(drive==null||!Directory.Exists(CatalogDir))return;
 var json=new System.Web.Script.Serialization.JavaScriptSerializer();
 foreach(string index in Directory.GetFiles(CatalogDir,"*.list")){
 var rows=await System.Threading.Tasks.Task.Run(()=>CloudRows(index,drive));
 if(IsDisposed||id!=scanId||!c.Source.StartsWith(local))return;
 var chunk=new List<string[]>();
 foreach(var row in rows){
 string key=Guid.NewGuid().ToString("N");
 linkedFiles[key]=row[0];
 string thumb="";
 if(File.Exists(row[1])){thumb=Guid.NewGuid().ToString("N");linkedFiles[thumb]=row[1];}
 chunk.Add(new[]{key,row[0],thumb,row[2]});
 if(chunk.Count==100){c.PostWebMessageAsJson(json.Serialize(new{kind="cloud",rows=chunk}));chunk.Clear();}
 }
 if(chunk.Count>0)c.PostWebMessageAsJson(json.Serialize(new{kind="cloud",rows=chunk}));
 }
 }catch(Exception ex){if(!IsDisposed)MessageBox.Show(this,"Could not read OneDrive library. "+ex.Message);}
 finally{if(!IsDisposed&&id==scanId&&c.Source.StartsWith(local))c.PostWebMessageAsJson("{\"kind\":\"syncDone\"}");}
 }
 async void FreeCloud(){
 if(cloudBusy)return;
 try{
 string drive=DriveRoot;
 if(drive==null||!Directory.Exists(CatalogDir)||(CloudState(drive)&2)==0)return;
 if(MessageBox.Show(this,"Make synced Afterdark copies online-only? Opening a full wallpaper will download it again. Originals stay untouched.","OneDrive",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
 cloudBusy=true;downloads++;
 try{
 int requested=0,skipped=0;
 await System.Threading.Tasks.Task.Run(()=>{
 foreach(string index in Directory.GetFiles(CatalogDir,"*.list")){
 foreach(var row in CloudRows(index,drive)){
 if(row[2]=="Online only")continue;
 if(row[2]!="Synced"){skipped++;continue;}
 try{
 if(Fingerprint(row[0])!=row[3]||SyncFlag(row[0],CloudState(row[0]))!=1){skipped++;continue;}
 var start=new System.Diagnostics.ProcessStartInfo(Path.Combine(Environment.SystemDirectory,"attrib.exe"),"+u -p \""+row[0]+"\""){UseShellExecute=false,CreateNoWindow=true};
 using(var proc=System.Diagnostics.Process.Start(start)){proc.WaitForExit();if(proc.ExitCode==0)requested++;else skipped++;}
 }catch{skipped++;}
 }
 }
 });
 if(!IsDisposed){MessageBox.Show(this,"Online-only requests sent for "+requested+" synced copies. "+skipped+" skipped. Refresh after OneDrive finishes.");if(web.CoreWebView2.Source.StartsWith(local))web.Reload();}
 }finally{cloudBusy=false;downloads--;}
 }catch(Exception ex){if(!IsDisposed)MessageBox.Show(this,ex.Message);}
 }
 readonly Dictionary<string,string> linkedFiles=new Dictionary<string,string>();
 volatile int scanId;
 string FolderList {get{return Path.Combine(data,"wallpaper-folders.txt");}}
 List<string> ReadFolders(){
 return File.Exists(FolderList)?new List<string>(File.ReadAllLines(FolderList)):new List<string>();
 }
 void EditFolders(string request){
 var folders=ReadFolders();
 if(request=="add-folder"){
 using(var picker=new FolderBrowserDialog{Description="Choose a wallpaper folder. Subfolders are included.",ShowNewFolderButton=false}){
 if(picker.ShowDialog(this)!=DialogResult.OK)return;
 string path=picker.SelectedPath;
 if(folders.Exists(x=>String.Equals(x,path,StringComparison.OrdinalIgnoreCase))){
 MessageBox.Show(this,"That folder is already in your library.");return;
 }
 folders.Add(path);
 }
 }else{
 string path=request.Substring("remove-folder:".Length);
 if(!folders.Contains(path))return;
 if(MessageBox.Show(this,"Remove "+path+" from On this PC? Your files will stay on disk.","Afterdark",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
 folders.Remove(path);
 }
 File.WriteAllLines(FolderList,folders.ToArray());
 web.Reload();
 }
 List<string> ScanFolder(string folder,out int skipped,int id){
 var found=new List<string>();
 var pending=new Stack<string>();pending.Push(folder);skipped=0;
 while(pending.Count>0&&scanId==id){
 string dir=pending.Pop();
 try{
 foreach(var path in Directory.EnumerateFileSystemEntries(dir)){
 if(scanId!=id)break;
 try{
 var flags=File.GetAttributes(path);
 if((flags&(FileAttributes.ReparsePoint|FileAttributes.System|FileAttributes.Hidden))!=0)continue;
 if((flags&FileAttributes.Directory)!=0)pending.Push(path);
 else if(ImageFile(path))found.Add(path);
 }catch(Exception){skipped++;}
 }
 }catch(Exception){skipped++;}
 }
 found.Sort(StringComparer.OrdinalIgnoreCase);
 return found;
 }
 async void ShowFolders(CoreWebView2 c,List<string> folders){
 int id=++scanId;
 linkedFiles.Clear();
 var json=new System.Web.Script.Serialization.JavaScriptSerializer();
 try{
 c.PostWebMessageAsJson(json.Serialize(new {kind="folders",folders=folders}));
 foreach(string path in folders){
 int skipped=0;
 var files=await System.Threading.Tasks.Task.Run(()=>ScanFolder(path,out skipped,id));
 if(IsDisposed||id!=scanId||!c.Source.StartsWith(local))return;
 var rows=new List<string[]>();
 foreach(string file in files){
 string key=Guid.NewGuid().ToString("N");
 linkedFiles[key]=file;
 rows.Add(new[]{key,file});
 if(rows.Count==150){
 c.PostWebMessageAsJson(json.Serialize(new{kind="images",folder=path,rows=rows}));
 rows.Clear();
 }
 }
 c.PostWebMessageAsJson(json.Serialize(new{kind="images",folder=path,rows=rows,skipped=skipped,complete=true}));
 }
 }catch(Exception ex){if(!IsDisposed&&id==scanId)MessageBox.Show(this,ex.Message);}
 }
 async void Start(object sender,EventArgs args){
 try{
 FormClosing+=delegate(object o,FormClosingEventArgs ev){if(cloudBusy&&ev.CloseReason==CloseReason.UserClosing){ev.Cancel=true;MessageBox.Show(this,"Please wait for the OneDrive operation to finish.");}};
 Directory.CreateDirectory(data);
 var env=await CoreWebView2Environment.CreateAsync(null,data);
 await web.EnsureCoreWebView2Async(env);
 var c=web.CoreWebView2;
 await c.AddScriptToExecuteOnDocumentCreatedAsync("document.addEventListener('DOMContentLoaded',()=>{const b=document.getElementById('more');if(b)b.style.display='none';},{once:true})");
 c.SetVirtualHostNameToFolderMapping("afterdark.invalid",Path.Combine(root,"ui"),CoreWebView2HostResourceAccessKind.DenyCors);
 c.AddWebResourceRequestedFilter("https://linked.invalid/*",CoreWebView2WebResourceContext.Image);
 c.WebResourceRequested+=(sender2,ev)=>{
 string file;
 const string prefix="https://linked.invalid/";
 if(!ev.Request.Uri.StartsWith(prefix))return;
 if(c.Source.StartsWith(local)&&linkedFiles.TryGetValue(ev.Request.Uri.Substring(prefix.Length),out file)){
 try{
 string ext=Path.GetExtension(file).Substring(1).ToLowerInvariant();
 if(ext=="jpg")ext="jpeg";
 ev.Response=env.CreateWebResourceResponse(File.Open(file,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete),200,"OK","Content-Type: image/"+ext+"\r\nCache-Control: no-store");
 return;
 }catch(Exception){}
 }
 ev.Response=env.CreateWebResourceResponse(null,404,"Unavailable","");
 };
 c.NavigationStarting+=delegate{bar.Visible=true;scanId++;linkedFiles.Clear();};
 c.NavigationStarting+=(s,e)=>{if(!e.Uri.StartsWith(local)&&!e.Uri.StartsWith(site))e.Cancel=true;};
 c.NavigationCompleted+=async (s,e)=>{
 bool disk=c.Source.StartsWith(local);
 online.BackColor=disk&&!c.Source.Contains("?atomic")?Color.FromArgb(40,35,53):Color.DarkSlateBlue;
 bool game=c.Source.StartsWith(local+"index.html?atomic");
 if(e.IsSuccess&&c.Source.StartsWith(site)){
 var atomic=AtomicScript();
 var scriptPath=Path.Combine(root,"ui","batch1.js");
 var manifestPath=Path.Combine(root,"ui","batch1.json");
 var batch=File.Exists(scriptPath)&&File.Exists(manifestPath)?File.ReadAllText(scriptPath).Replace("/*BATCH1_SHOTS*/[]",File.ReadAllText(manifestPath)):"";
 await c.ExecuteScriptAsync("(()=>{let n=0;function load(){if(!document.getElementById('grid')||!document.getElementById('title')||typeof render!=='function'){if(++n<120)setTimeout(load,250);return;}try{"+atomic+"}catch(e){console.error('Afterdark legacy gallery',e);}try{"+batch+"}catch(e){console.error('Afterdark batch gallery',e);}}load();})()");
 }
 UpdateWindowVisibility(true);
 library.BackColor=!disk||game?Color.FromArgb(40,35,53):Color.DarkSlateBlue;
 if(!e.IsSuccess&&!disk&&e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled)c.Navigate(local+"index.html?atomic");
 };
 c.DownloadStarting+=(s,e)=>{
  downloads++;
  var op=e.DownloadOperation;
  bool fromGallery=c.Source.StartsWith(site),counted=true;
  string name=Path.GetFileName(e.ResultFilePath);
  bool imageDownload=ImageFile(name)&&name==name.TrimEnd()&&name.IndexOfAny(Path.GetInvalidFileNameChars())<0;
  if(imageDownload){
    string path=Path.Combine(root,"Wallpapers",name);
    if(File.Exists(path))path=Path.Combine(root,"Wallpapers",Guid.NewGuid().ToString("N")+"-"+name);
    e.ResultFilePath=path;
  }
  op.StateChanged+=async delegate{
    if(!counted||op.State==CoreWebView2DownloadState.InProgress)return;
    counted=false;
    try{
      if(op.State==CoreWebView2DownloadState.Completed&&imageDownload&&fromGallery&&!IsDisposed){
        Text="Afterdark Wallpapers | Preparing enhanced 4K copy…";
        try{
          string enhanced=await SaveEnhancedCopy(op.ResultFilePath);
          if(!IsDisposed)Text="Afterdark Wallpapers | Saved "+enhanced;
        }catch(Exception ex){
          if(!IsDisposed)MessageBox.Show(this,"Original download saved. The enhanced copy could not be created.\n"+ex.Message,"Afterdark Wallpapers");
        }
      }
      if(!IsDisposed&&op.State==CoreWebView2DownloadState.Completed&&c.Source.StartsWith(local))web.Reload();
    }finally{downloads--;}
  };
  };
  c.WebMessageReceived+=(s,e)=>{
 if(e.Source.StartsWith(site)){
 string request=e.WebMessageAsJson;
 if(request.StartsWith("\"toolbar:",StringComparison.Ordinal)){
   switch(e.TryGetWebMessageAsString()){
     case "toolbar:ready": if(c.Source.StartsWith(site))bar.Visible=false;break;
     case "toolbar:live": c.Navigate(site);break;
     case "toolbar:local": c.Navigate(local+"index.html");break;
     case "toolbar:refresh": web.Reload();break;
     case "toolbar:update": CheckNow(true);break;
     case "toolbar:folder": System.Diagnostics.Process.Start(Path.Combine(root,"Wallpapers"));break;
   }
   return;
 }
 const string prefix="wallpaper:";
 if(request.StartsWith("\""+prefix,StringComparison.Ordinal)){
   string key=e.TryGetWebMessageAsString().Substring(prefix.Length);
   if(Originals.ContainsKey(key))SaveOriginal(key);
   else Text="Afterdark Wallpapers | Unknown wallpaper. Check for updates.";
   return;
 }
 for(int i=0;i<6+shotUrls.Length;i++)if(request=="\"export:"+i+"\"")ExportAtomic(i);
 if(request.StartsWith("\"batch1:",StringComparison.Ordinal)){int batchId;if(int.TryParse(e.TryGetWebMessageAsString().Substring(7),out batchId))SaveBatchOne(batchId);return;}
 return;
 }
 if(!e.Source.StartsWith(local))return;
 try{
 string toolbarMessage=e.TryGetWebMessageAsString();
 switch(toolbarMessage){case "toolbar:ready": if(c.Source.StartsWith(local+"index.html")&&!c.Source.Contains("?atomic"))bar.Visible=false;return;case "toolbar:live":c.Navigate(site);return;case "toolbar:local":c.Navigate(local+"index.html");return;case "toolbar:refresh":web.Reload();return;case "toolbar:update":CheckNow(true);return;case "toolbar:folder":System.Diagnostics.Process.Start(Path.Combine(root,"Wallpapers"));return;}

 string msg=e.TryGetWebMessageAsString();
 if(msg=="cloud-refresh"){web.Reload();return;}
 if(msg=="cloud-all"){CopyAllFolders();return;}
 if(msg.StartsWith("cloud-copy:")){CloudImport(msg.Substring(11));return;}
 if(msg=="cloud-free"){FreeCloud();return;}
 if(msg=="cloud-open"){
 string drive=DriveRoot;
 if(drive!=null&&Directory.Exists(Path.Combine(drive,"Afterdark Wallpapers")))System.Diagnostics.Process.Start(Path.Combine(drive,"Afterdark Wallpapers"));
 else MessageBox.Show(this,"Import a wallpaper folder into personal OneDrive first.");
 return;
 }
 if(msg=="add-folder"||msg.StartsWith("remove-folder:")){EditFolders(msg);return;}
 var list=new System.Collections.Generic.List<string>();
 foreach(string path in Directory.GetFiles(Path.Combine(root,"Wallpapers")))if(ImageFile(path))list.Add(Path.GetFileName(path));
 if(msg=="list"){if(e.Source.StartsWith(local+"index.html?atomic")){
 var titles=new List<string[]>();
 for(int i=0;i<shotDisplayNames.Length;i++)titles.Add(new[]{AtomicFile(i+artNames.Length),shotDisplayNames[i]});
 c.PostWebMessageAsJson(new System.Web.Script.Serialization.JavaScriptSerializer().Serialize(new{kind="atomicTitles",rows=titles}));
 LoadShots();
 }
 else {
 var bundled=new System.Collections.Generic.HashSet<string>(StringComparer.OrdinalIgnoreCase);
 for(int i=0;i<artNames.Length+shotNames.Length;i++)bundled.Add(AtomicFile(i));
 list.RemoveAll(n=>bundled.Contains(n));
 ShowFolders(c,ReadFolders());ShowCloud(c,scanId);
 }
 foreach(string n in list)c.PostWebMessageAsString(n);return;}
 string file;
 if(msg.StartsWith("linked:")){
 if(!linkedFiles.TryGetValue(msg.Substring(7),out file))return;
 msg=Path.GetFileName(file);
 }else{
 if(!list.Contains(msg))return;
 file=Path.Combine(root,"Wallpapers",msg);
 }
 if(MessageBox.Show(this,"Set "+msg+" as your desktop background?","Afterdark",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
 string bmp=Path.Combine(data,"Desktop.bmp");
 using(var image=System.Drawing.Image.FromFile(file))image.Save(bmp,System.Drawing.Imaging.ImageFormat.Bmp);
 if(!SystemParametersInfo(20,0,bmp,3))MessageBox.Show("Windows could not change the background.");
 }catch(Exception ex){MessageBox.Show(ex.Message);}
 };
 c.SetVirtualHostNameToFolderMapping("pictures.invalid",Path.Combine(root,"Wallpapers"),CoreWebView2HostResourceAccessKind.DenyCors);
 // Only the offline Atomic Heart view requests the optional screenshot cache.
 bar.Enabled=true;c.Navigate(site);
 schedule.Start();CheckNow(false);
 }catch(Exception ex){MessageBox.Show("Check Microsoft Edge WebView2 Runtime installation.\n"+ex.Message);Close();}
 }
 bool loadingShots;
 async void LoadShots(){
 if(loadingShots)return;
 loadingShots=true;downloads++;
 try{
 string[] urls=shotUrls;
 int index=0,missing=0;
 foreach(string address in urls){
 if(IsDisposed)return;
 string name=AtomicFile(6+index++);
 string target=Path.Combine(root,"Wallpapers",name);
 if(File.Exists(target))continue;
 try{
 await System.Threading.Tasks.Task.Run(()=>{
 byte[] bytes=Fetch(address,16777216);
 using(var stream=new MemoryStream(bytes))
 using(var img=System.Drawing.Image.FromStream(stream,true,true)){
 if(img.Width<960||img.Height<540)throw new InvalidDataException();
 }
 string temp=target+"."+Guid.NewGuid().ToString("N")+".tmp";
 try{File.WriteAllBytes(temp,bytes);File.Move(temp,target);}finally{if(File.Exists(temp))File.Delete(temp);}
 });
 if(!IsDisposed&&web.CoreWebView2.Source.StartsWith(local+"index.html?atomic"))web.CoreWebView2.PostWebMessageAsString(name);
 }catch(Exception){missing++;}
 }
 if(!IsDisposed&&web.CoreWebView2.Source.StartsWith(local+"index.html?atomic"))web.CoreWebView2.PostWebMessageAsString(":shots:"+urls.Length+":"+missing);
 }finally{downloads--;loadingShots=false;}
 }
 // Stable legacy names are cache/favourite keys, not user-facing titles.
 readonly string[] shotNames=new string[]{/*SHOT_NAMES*/};
 readonly string[] shotDisplayNames=new string[]{/*SHOT_DISPLAY_NAMES*/};
 readonly string[] shotUrls=new string[]{/*STEAM_SCREENSHOTS*/};
 readonly string[] artNames={"Chelomey","Hedgie","Twins-Overlook","Twins-Theatre","Vavilov","Winter-Station"};
 string AtomicFile(int i){return i<6?artNames[i]+".jpg":"Atomic Heart - "+shotNames[i-6]+".jpg";}
 string AtomicDisplayFile(int i){return i<6?artNames[i]+".jpg":"Atomic Heart - "+shotDisplayNames[i-6]+".jpg";}
 async void ExportAtomic(int i){
  if(i<0||i>=artNames.Length+shotUrls.Length)return;
  string file=AtomicFile(i),path=Path.Combine(root,"Wallpapers",file);
  using(var dialog=new SaveFileDialog{Title="Download enhanced 4K wallpaper",FileName=Path.GetFileNameWithoutExtension(AtomicDisplayFile(i))+" - enhanced 4K.jpg",Filter="JPEG image|*.jpg",OverwritePrompt=true}){
  if(dialog.ShowDialog(this)!=DialogResult.OK)return;
  string dest=dialog.FileName;
  if(String.Equals(Path.GetFullPath(path),Path.GetFullPath(dest),StringComparison.OrdinalIgnoreCase)){
    MessageBox.Show(this,"Choose a different filename to keep the original wallpaper.");return;
  }
  downloads++;
  await exportGate.WaitAsync();
  try{
    if(IsDisposed)return;
    byte[] bytes=await System.Threading.Tasks.Task.Run(()=>{
      if(File.Exists(path)){
        if(new FileInfo(path).Length>32*1024*1024)throw new InvalidDataException("Image is too large to enhance.");
        return File.ReadAllBytes(path);
      }
      if(i>=artNames.Length)return Fetch(shotUrls[i-artNames.Length],33554432);
      throw new FileNotFoundException("The installed wallpaper is missing.");
    });
    byte[] jpg=await Enhance4K(bytes);
    await System.Threading.Tasks.Task.Run(()=>Wallpaper4k.Save(dest,jpg,true));
    if(!IsDisposed)Text="Afterdark Wallpapers | Saved "+Path.GetFileName(dest);
  }catch(Exception ex){if(!IsDisposed)MessageBox.Show(this,ex.Message);}
  finally{exportGate.Release();downloads--;}
  }
  }
  // Only accept verified originals from the Live gallery. The page supplies
 // an asset key, never a destination path or a network address.
 const string GalleryAssets="https://afterdark-wallpaper-downloads.halecloud131.chatgpt.site/assets/";
 static readonly Dictionary<string,string[]> Originals=new Dictionary<string,string[]>{
   {"f1e0b3f72dd4.webp",new[]{"GTA III - Aspatria - 4K","e09d3389e9f5d164b82a1ab84f8032932f98e35f46de15b7294305a6a28a1f28"}},
   {"b98456dbc476.webp",new[]{"GTA III - Atlantic Quays - 4K","cc988549471a8a6d8ab8f8911d3aaa22547bc16c9f84df7dc7afaab626c373d7"}},
   {"ed0d41818df0.webp",new[]{"GTA III - Bedford Point - 4K","b01c0c581e00478b133134a30247ec247753605067a0786543085550c1ccd7ac"}},
   {"92b808c2854d.webp",new[]{"GTA III - Belleville Park - 4K","84a31d4a1bdf9e3cd72092a7510c1b64af2404349190278b2527fdde260cb917"}},
   {"b7b683841aa2.webp",new[]{"GTA III - Callahan Point - 4K","527506e16d3015c5a71cab86d78c432ea3aa98a1381211aedb2cb006448ac907"}},
   {"4dd973b99a83.webp",new[]{"GTA III - Cedar Grove - 4K","c9f08cd86e3dd8670b26599b0ca84a429ba4cff28f33f033d3506e052ba6844c"}},
   {"e4bd5f235fc3.webp",new[]{"GTA III - Chinatown - 4K","527fe561baa09d4cc9db833ab9ef242b3e573860b6b5f85f067d33197baf5860"}},
   {"61e2e341f615.webp",new[]{"GTA III - Cochrane Dam - 4K","f659f0d60c9a79397b5b572da44f74f8060337070e79a2e8981be29cf386230b"}},
   {"e1388bf1a006.webp",new[]{"GTA III - Fort Staunton - 4K","feeb8958a41d9bd47b8bca8a6ecb72593e7f5bc6be8d660773d3be9e502ef27f"}},
   {"8fd41136178e.webp",new[]{"GTA III - Francis International Airport - 4K","689497ca4ab8d075adf6a586b879eea07e2e6cb3cbbda7ad611b31e8fba88d72"}},
   {"b2a87695ff49.webp",new[]{"GTA III - Harwood - 4K","b4b3c3add0a13c11957b740b10195971715c59012ad19581fa139543ee2b4517"}},
   {"fc091b464fe5.webp",new[]{"GTA III - Hepburn Heights - 4K","a669564b45ca1a262e827924509c83c033d79b1b0d5cb16f5bbfa7f72efbc901"}},
   {"62ec263f3ffd.webp",new[]{"GTA III - Liberty Campus - 4K","83a9c05ddf72da77c72d4e8cf648986d28b28e1e336ed097f1f77de3208d2d6d"}},
   {"c4f40dc870ba.webp",new[]{"GTA III - Liberty City - 4K","06acdfc21925415d888b86110c6570f52196fa73886c0ddeb4cfbcf9149c6f94"}},
   {"0395426fbbc1.webp",new[]{"GTA III - Newport - 4K","0c06833d598d34f823e9fe2ca956b121fa82d68d7dc3cc544deecc14cdeb0c9a"}},
   {"9f2f1442cc71.webp",new[]{"GTA III - Pike Creek - 4K","b68acfffc5cce09f4ec1b209f88de3dc56e475d35e1c8c7bdf5c7d852b9e2a2b"}},
   {"f8eaca18297f.webp",new[]{"GTA III - Portland - 4K","45725ef7bd63464260b2a99020d36164d8363897d9317eecb346ea52feeedc99"}},
   {"a251d4c86650.webp",new[]{"GTA III - Portland Beach - 4K","6340497e32b68a7ececaa5d5f4a2d9bbab3cf7a20c39ca8689902f3fb78bf9c5"}},
   {"Portland-Harbor-4K.jpg",new[]{"GTA III - Portland Harbor - 4K","40835e2b12be28b9c59f46b4582a3400e7527ae3b22d0b3aa27828d4fbd53aee"}},
   {"a29ace92e764.webp",new[]{"GTA III - Portland View - 4K","f1d735a1586656477bfd8d3ec12bc393e6963d9090d04877e7c6d4a472d574e5"}},
   {"2825c6993816.webp",new[]{"GTA III - Red Light District - 4K","2575e4d12423102cf96e361d7f179ff063767eb10b3a241e8fd06bb0e440b7c1"}},
   {"aab875cdb1af.webp",new[]{"GTA III - Rockford - 4K","8998332d0b143040cc28fefe8692442b36779744d248c62bd1e6b8ca55230333"}},
   {"27059feb13d4.webp",new[]{"GTA III - Saint Mark's - 4K","9be57862889394e8dc104ac6809d9a016d2ae05d612d69aefba6c8cde8115204"}},
   {"5fd0fc2ad1d2.webp",new[]{"GTA III - Shoreside Vale - 4K","e69447f8376834dc3e7ea38121d35e9c13878d1b370131444085d0ee7ba3d827"}},
   {"16cdf71786ac.webp",new[]{"GTA III - Staunton Island - 4K","3536c277fab73bc7eed1ace2aa9654340bac15c8dcd69601ab702a63348b9958"}},
   {"3e1c448465a8.webp",new[]{"GTA III - Torrington - 4K","0ccc06a747fd57f698094667ceb6d41fc18f014decbefed83de0deb20b2861bf"}},
   {"0b4a5a5e992f.webp",new[]{"GTA III - Trenton - 4K","3970b95120e57960cd758e2ac78b2b691f4b4a2c6fd8517537216acc081eacc9"}},
   {"4eea5bba54f9.webp",new[]{"GTA III - Wichita Gardens - 4K","7ba8eef5f81ce0de9200e0bec9c23d7eba8330267e8d86d89ec30b24f4cf94fc"}},
   {"7dda393a2f0a.webp",new[]{"GTA III - AmCo Headquarters - 4K","1a7a129a662b4be98845064e25cb95fe458ce16e5d596c84351c676301252d96"}},
   {"f20ea69f3f2f.webp",new[]{"GTA III - Bedford Point Art Gallery - 4K","1a01f8288b9bfec742bca685e60ecdc466c8e8d8a39bf1fc9660d4ae69abde66"}},
   {"997b2b96770a.webp",new[]{"GTA III - Belleville Park Fire Station - 4K","f3bed2a3e17a4955d35dc0595d49d76145ae89f6b855be18bfdddece7d351547"}},
   {"Callahan-Bridge-4K.jpg",new[]{"GTA III - Callahan Bridge - 4K","9a68297723f5444a60beaf403a9ec9027538815e121eb7883f2131cec015d71a"}},
   {"a2a0b816559c.webp",new[]{"GTA III - City Hall (Staunton Island) - 4K","c59785df4425a4ab455aef24ab1d866206ee80532788a349ccbbdc71e4b2d363"}},
   {"b95226a63697.webp",new[]{"GTA III - Empire State Building - 4K","1d9020210a33d94bf619400d8d0a5603ee0d5e88bfd4f9e59df2ecbe557e9838"}},
   {"226fa74067e6.webp",new[]{"GTA III - Francis International Airport Fire Station - 4K","5484744b30f8b14768a18696b2560b9daf99a5fb90cdb2d1f0a0b65287c012d5"}},
   {"1c9d792ce9f5.webp",new[]{"GTA III - Harwood Fire Station - 4K","c95f1e7bdf3e9bdbe0d5f14ac30bf88758b2f16a7b1e23067245f2801d2b1177"}},
   {"a02be81d0cf7.webp",new[]{"GTA III - Jefferson St. Credit Union building - 4K","c9cd514036969d20188cb6744a1dffe65cb8fff8d891f731c39d830501a5229d"}},
   {"d8896e116b53.webp",new[]{"GTA III - Les Cargo - 4K","4f4dc5d6bbf3b136266f5af0c3d3a77f16dc767b78b18d22229054055764d922"}},
   {"28f6d8fed78b.webp",new[]{"GTA III - Liberty City Cathedral - 4K","7e40ceef944426c8a2db1ce7b515460456e174afc4219679071595a185d304fa"}},
   {"bfb1db1f8f31.webp",new[]{"GTA III - Liberty Tree Building - 4K","e90e8cd9c9174d681d73039b6dc7ac3142a1f1fa0209f845add1504df0ef6a91"}},
   {"f4b067df8fdc.webp",new[]{"GTA III - Newport Multistorey Car Park - 4K","63dd40a814b606c3d60590a5146174d92f3c38aadc4a681e1e9eec092fd99b2b"}},
   {"b83562b671d5.webp",new[]{"GTA III - Old School Hall - 4K","e783df1b11cf65c9c94ba7c8ee5670e8d3bc380e425f1ea2c8503f2efb791d36"}},
   {"66d5eb463aa2.webp",new[]{"GTA III - Porter Tunnel - 4K","4118cdf2665a12af86811e0e578e419d392d743cafecfcf4df13a822ec379e97"}},
   {"b97e697a8f06.webp",new[]{"GTA III - Portland Hideout - 4K","2bf0571fd12020e16eb7062f1941b1808bf6cc6dea81fe27812685c4bef12069"}},
   {"444235ba4c7c.webp",new[]{"GTA III - Rise FM Headquarters - 4K","2b8d5d02ef5e6b96c3fc4c1521032829e2e052afb5775c4f01e6d5d1ab7ea8ee"}},
   {"000000000051.webp",new[]{"GTA III - Salvatore’s Mansion - 4K","6a9f1d9f73d08c9a06842387b1cf7d4b8b6fce90b687031d5af67b957fb45c72"}},
   {"94eafc804c1e.webp",new[]{"GTA III - Shoreside Vale Hideout - 4K","e2dd09df83ce2a13541aef617ceb82b22b9c80371a059ef81a22d7f17752279a"}},
   {"c38f09e62d21.webp",new[]{"GTA III - Staunton Island Hideout - 4K","52d6f732ff314a50c80f6577e0c0d287862b61346e93726d4c1f6bf43d427231"}},
   {"5963aa13b55d.webp",new[]{"GTA III - The Shopping Mall - 4K","e0ef507352826c4737c6d0a3bfa95fc9361f224f16492864f51d2b23ef12fe3d"}},
   {"342f5292a612.webp",new[]{"GTA III - Torrington Apartments - 4K","2c777dab6e39556f68b7be9e061833b238c3508c55d52b87f8827744d337fbfd"}},
   {"1cb41580e034.webp",new[]{"GTA III - Town Hall - 4K","6b3d61ff1cc70c0cdffeaf9b1d84bcda64de35720e2e9f6631fd418cd8673a5b"}},
   {"39308548e80b.webp",new[]{"GTA Vice City - Downtown - 4K","307f8efdb58a48be5b89b3c1f322942f9d5a738352792853803f2e0ada2cba48"}},
   {"46cab1c07d6e.webp",new[]{"GTA Vice City - Escobar International - 4K","df1e7af9c1774d58ce9675de5e41b320034ddd7037e140d3064a33ba486fc620"}},
   {"92849c0fd1c1.webp",new[]{"GTA Vice City - Fort Baxter - 4K","47e6134d7397f344e1fb359a5f68cc6706857536f6d9fabc8cc30eb861eb623d"}},
   {"47a6f715dd03.webp",new[]{"GTA Vice City - Leaf Links - 4K","9a21c7a4da717e0ef22869f0330a495e734b51f6dc4823540abe792b64a7d3eb"}},
   {"4c8d9790f55d.webp",new[]{"GTA Vice City - Little Haiti - 4K","6a35aad618e2c9f4a854115a8be2cdfd9c88cc5624cb427cf23a4543b8ab5d9f"}},
   {"b8b96db50bad.webp",new[]{"GTA Vice City - Little Havana - 4K","ff2c5cc6fc4b38162059169ae4ed8121e1cc26dc5b87466dfc588a444f52e36b"}},
   {"a7351becc32e.webp",new[]{"GTA Vice City - Ocean Beach - 4K","cf8240624553ee010000b6f34bd170e77389cbb3029f8cb0eb8813a76cc80716"}},
   {"85f641d7e5a6.webp",new[]{"GTA Vice City - Prawn Island - 4K","37cb698b9a6b59ef1fcfa8a59fbe8cbaa4cebd9820d58465ca24a051bd88e752"}},
   {"c178438dec2b.webp",new[]{"GTA Vice City - Starfish Island - 4K","af5be3fdb8f694ce6280634a8762890bd0739acbe4b6c8f97c7b9cbd7aa77112"}},
   {"e5b5cc3041b1.webp",new[]{"GTA Vice City - Vice City - 4K","4aec68456f5c39a8f46eeb0a716e0e7442ee258e322e2c09f4f2fe94054d3bb0"}},
   {"58c2a42807e6.webp",new[]{"GTA Vice City - Vice City Beach - 4K","08699c5bbdf074b962307b75fcad1330d0c31da969a79e33a251d43dedf97f68"}},
   {"d5b84d1f74e9.webp",new[]{"GTA Vice City - Vice City Mainland - 4K","d9ed8687446a6ebdd576addb41026060d1c0339ab635cb097ddb609b41880c1d"}},
   {"3df99dcfdc81.webp",new[]{"GTA Vice City - Vice Point - 4K","c9bfae9fac107fdd68ac6c58b563de023c2d355a44febfe5ae753b57ba2ee3c9"}},
   {"b07eb6e674f2.webp",new[]{"GTA Vice City - Viceport - 4K","8a226ce035a0d93f5e3d5c9a33b96a1f1ed8f099f926b6c701eba8d2d2b9c7cd"}},
   {"c7dbea1df154.webp",new[]{"GTA Vice City - Washington Beach - 4K","e16ebfb339dbc40b17b0c9cdcf88a8d02ef55107b3085cf0534c3e1385d30a81"}},
   {"b63bfab51051.webp",new[]{"GTA Vice City - Avery's Construction Site - 4K","7dc6b28fe0bded068723c9fd87dbc1918357670bcf2da691a26c95067ed3a8f3"}},
   {"73fcf3aa843e.webp",new[]{"GTA Vice City - Bayshore Avenue - 4K","53671d645b3e883b690798f51d9971ccfe3f1dc288d9a816e6c8a803627802e0"}},
   {"224b3e2f7405.webp",new[]{"GTA Vice City - City Scrap - 4K","394608a8fe43f75051a0688f59fb322b37d847c89c18ab7b01141c5aabb4a3e4"}},
   {"2b73947e5072.webp",new[]{"GTA Vice City - Downtown Fire Station - 4K","c26ff4c0f1bd97a1decd3f689d78e1394f1115867effa0bfde88a8bc2c6399c2"}},
   {"41368732736b.webp",new[]{"GTA Vice City - Hoarmount Avenue - 4K","b598cf32c946a155dbf66352ed2fb885d9861f292209b3b479c4fb95579a61ab"}},
   {"a661664e9b48.webp",new[]{"GTA Vice City - Hyman Memorial Stadium - 4K","043521774054bcdbb1379a217d4ad4116e7af8167e5f50c1e9d2109ee032a624"}},
   {"425886a2f04a.webp",new[]{"GTA Vice City - InterGlobal Films - 4K","5badd398beef07a3c9d7c4aa009780df895a1c96c214ea97d8ad856a63b3ecfc"}},
   {"f5e1cc426fdf.webp",new[]{"GTA Vice City - Kaufman Cabs - 4K","f5353db6baca4d06be6cf874c48a9ccfea2d91717a95714d9627a436dacbbea5"}},
   {"c3be0df15e35.webp",new[]{"GTA Vice City - Malibu Club - 4K","9ab9b687445a9bd267ff7bc3ee48e49fe30811a255c2fe5964682bde978da7e7"}},
   {"ac017a0ca9b9.webp",new[]{"GTA Vice City - Miamta Cinema - 4K","774c57f7190b87b170b17598fa521751c0bcb95aef5cbf6b0cb0f27ae7932fa6"}},
   {"12b65f95bb3c.webp",new[]{"GTA Vice City - North Point Mall - 4K","4ac9f71d430a8a4a346da9d91a9a35f56319f3c652fce0643193f1ef8f9d2343"}},
   {"b62e94827e1f.webp",new[]{"GTA Vice City - Northern Terminal Fire Station - 4K","53bb276affd091f55058be690e8c1f6d0fde86b3f370440007006950c8014b9c"}},
   {"a011e0d7a5b3.webp",new[]{"GTA Vice City - Ocean Bay Marina - 4K","bfdbbf4a05f3fdb0b1fc7628755ce2b75f0386c812445780085839222088f36e"}},
   {"4f3716308826.webp",new[]{"GTA Vice City - Ocean Drive - 4K","293a2da42d767b98f5052af3bc8a8199c92eabdb4ca5705a169eb03a69d08881"}},
   {"970f2ac5563f.webp",new[]{"GTA Vice City - Ocean View Hotel - 4K","3605cf0df0429fbc380e669f51fe739d01f39736c0f77a6294747e9dbc3871da"}},
   {"018be5ca7df5.webp",new[]{"GTA Vice City - Phil's Depot - 4K","82095d48845a7d1689b56cda27659d5cd971cb42c7104e9bb8435fbff40fb44a"}},
   {"94ae6413356a.webp",new[]{"GTA Vice City - Southern Terminal Fire Station - 4K","8e8aa62ba07ab9de3a86df19503967527fc8205053953c20d804979ba7d13567"}},
   {"49a0438ab8f0.webp",new[]{"GTA Vice City - Sunshine Autos - 4K","13a3b1551d2bf5648323a8372f5d454ca9d94115bce43c5718dc1696aa5b8075"}},
   {"b93d42af7607.webp",new[]{"GTA Vice City - Vercetti Estate - 4K","7ed8e1b4798fbb298cbb719645cde310f8dca0e205c584754ff7d229f061ac19"}},
   {"10ebf3931793.webp",new[]{"GTA Vice City - Vice City Concert Hall - 4K","b15478c1d1aee3f60bf0bbe1c0375c7fa640ddc58413f31891af34cc06d7725e"}},
   {"0e6652c7dce4.webp",new[]{"GTA Vice City - Vice Point Sand Track - 4K","80b598fd265f20a38019a20a223c4ba03545c03006e4a2df5852d9a2b7883301"}},
   {"17711e94543d.webp",new[]{"GTA Vice City - Washington Avenue - 4K","141066005a67739a8b9494bdfc07b8d548a92f88c8c33e2a3ea900e464eca71d"}},
   {"f959305f02da.webp",new[]{"GTA Vice City - Washington Beach Going Station - 4K","75cd94eaee5fe80aed35b7bcaed79c9ccf3efdf439aaa6e89fc681705e0259ca"}},
   {"4b072a9841cb.webp",new[]{"GTA Vice City - Washington Mall - 4K","93370d86177bff77e2f331e46bf6988f942fdaafcee8d01a1e2a30be7481f4c7"}},
   {"c9bc8783bba9.webp",new[]{"GTA San Andreas - 69¢ Store - 4K","077b9043f1ec682d657f2b7b9b5897a2f95c490682032675e603904866ebaa17"}},
   {"7ea72be3dbac.webp",new[]{"GTA San Andreas - Alhambra - 4K","3b573039902d163d73a31b3cbc9bd8311e6f2e851e21bece264fa7ffd73e5d52"}},
   {"6f7e5074884c.webp",new[]{"GTA San Andreas - All Saints General Hospital - 4K","1c0219e06df9529796844dad95ebb9ecbf8f6bdc15e0f170e2510a4d4eba4a3f"}},
   {"77921af07b34.webp",new[]{"GTA San Andreas - Atrium - 4K","5125e8ef2f4b1ca6449e54141d3939ff2cfcfda7a92a7c4575c01c022b4140e0"}},
   {"7851922ca97e.webp",new[]{"GTA San Andreas - Blastin' Fools Records - 4K","db98cf956e4fce0e54f43eef70e5129cc79063284db5bb00de57f841a962c4d9"}},
   {"9cfbeb004b17.webp",new[]{"GTA San Andreas - Cathay Theater - 4K","1a2b0f284e4400541f48c4ba72c05f647a5b95c4d2e32e3aff46605bb76d27a3"}},
   {"eb7f79845ea7.webp",new[]{"GTA San Andreas - Commerce - 4K","82a99e0cb29f8bde00bcdd2ee85b7996c9b2d04abcd977a7f8ffbd70fd0da9eb"}},
   {"508a17e32db9.webp",new[]{"GTA San Andreas - County General Hospital - 4K","5a5df15822c8eb744b312b0897c07de131d7f8482c0a49bf270abab1eb0b9723"}},
   {"d46a6794bf31.webp",new[]{"GTA San Andreas - Crack Den - 4K","94bad002973eb97fc7d2d4785662fe6d8f512ddeb2aec73341eb20969c04a9d9"}},
   {"bc43214cb977.webp",new[]{"GTA San Andreas - Credit and Commerce Bank of San Andreas - 4K","539cd84f8c636ead8e451695c9e063970090e79ec7f2bd83f8c094599c148f50"}},
   {"726719b3f9ea.webp",new[]{"GTA San Andreas - Downtown Los Santos - 4K","de1b5503a0ab6db4b8de9aa9562255166b88e95fc0a0d9150c8f6e0249074826"}},
   {"bca3c3d914b3.webp",new[]{"GTA San Andreas - East Beach - 4K","0242a388f3f9585c479f2b6330483e5adc878be2ad189a4cf735189ee48dbc6f"}},
   {"75152065a4dd.webp",new[]{"GTA San Andreas - East Los Santos - 4K","daf73f13ed3c24debc503758d0dd213ed5070372a95b18f5b1854eb8e2dbecdf"}},
   {"72fe6d73593b.webp",new[]{"GTA San Andreas - El Corona - 4K","03ca895b56d31d7538eb5146fb288b2a092c9086445a4e31621dd0491e14c7bf"}},
   {"80c63fcda16f.webp",new[]{"GTA San Andreas - Ganton - 4K","0c21fb0961db60235435a42b488925ece01f492070ad100d1496ed7358acebf7"}},
   {"83039259238b.webp",new[]{"GTA San Andreas - Ganton Gym - 4K","dbcc1ae23389b6596c311aead0a344449506e7b158fe8aa1ceb1fdfec63205bc"}},
   {"50a45b1064dc.webp",new[]{"GTA San Andreas - Glen Park - 4K","ef7850901e0a1a495acd2e1363e627928bba7b4dfbccc3107e4b3c77b719dcbb"}},
   {"d9fbe1e25c4d.webp",new[]{"GTA San Andreas - Grove Street - 4K","710b61de26ab29d6ae784f8892c1fed69d8bc4ad6795fbf6fe854c1c57ef71b3"}},
   {"f6b90e54a1c7.webp",new[]{"GTA San Andreas - Idlewood - 4K","8b1b63217e30757193a405eaa287991541d9a84a7ea3367aca4751e2d9579034"}},
   {"c13c3b730b8c.webp",new[]{"GTA San Andreas - InterGlobal Studios - 4K","4a1d1aed4e7491b4934e57eb0d679e36147d30b87d260a64ada91777f9afb781"}},
   {"5dde05e8cc73.webp",new[]{"GTA San Andreas - Jefferson - 4K","29f68d18416ac0c9b4708d96f0aeab9374aeed25d48f459281adf5a78044437b"}},
   {"5813c1b6e6db.webp",new[]{"GTA San Andreas - Jefferson Motel - 4K","cc454767410ddded784fd3c54c97bbcf10dc5587696e40dc782632f68938e3ce"}},
   {"ad42ec026829.webp",new[]{"GTA San Andreas - Jim's Sticky Ring - 4K","4918ab1d4b902a64630ebd35af8b453330d03c8e091be0bbe67d94177ad72818"}},
   {"a510493723cd.webp",new[]{"GTA San Andreas - Las Colinas - 4K","2e0b2ff6f4a00544f478818471b55a25892f0c50f8f9a9552eb87b3d1692b0bd"}},
   {"c6dc28327c93.webp",new[]{"GTA San Andreas - Little Mexico - 4K","92c1279957acfe2096079b3f0f147142fb9de2ed3d09a0d8799219d936a8c38f"}},
   {"455684c15ddf.webp",new[]{"GTA San Andreas - Loco Low Co. - 4K","456f41d8ce30dacf7a9e5a9d2021b276a7a48c077c9775d546ae7d2863e5ec6d"}},
   {"cc9f1eee945b.webp",new[]{"GTA San Andreas - Los Flores - 4K","3bcf8f0cc0aa245ad98338108e64a480760012c0743374eb6e60545003de14c5"}},
   {"93af41ff31c0.webp",new[]{"GTA San Andreas - Los Santos - 4K","e9e259a4b4e5ec997d6963a338322c1a5afc54c6edf642aabf2fd01c1948b9dc"}},
   {"ede892d89e2a.webp",new[]{"GTA San Andreas - Los Santos City Hall - 4K","ab0b03da525a53e12ee4beccfccad96a795a45f9f57d4c62e4a77ebc72ab082d"}},
   {"c430f7962c19.webp",new[]{"GTA San Andreas - Los Santos Conference Center - 4K","a4f5045f38bcfd01d9bb72e961f93e42e19046842675d75180ede6521581a87d"}},
   {"0287469289cb.webp",new[]{"GTA San Andreas - Los Santos Forum - 4K","e2414d3e5ca08e4ce2c889ac6fe5c620c67b8bbb83239879146aa43726438034"}},
   {"df2644974569.webp",new[]{"GTA San Andreas - Los Santos Lighthouse - 4K","1b400063e83f014576aef0db6f30394b3721b2d9899e736f5747f254807e09fa"}},
   {"e24472bc0733.webp",new[]{"GTA San Andreas - Los Santos Observatory - 4K","ee523907e5521a4c8d382bc78877b5d82323b838d249c25206d7db4fcfe60d0b"}},
   {"389ddfd431a1.webp",new[]{"GTA San Andreas - Los Santos Police Headquarters - 4K","e07190a23383637a89ac05b3a733dd8f53226f21040fe09d804f3c73fa5d97f0"}},
   {"3e3e5405ec07.webp",new[]{"GTA San Andreas - Los Santos Tower - 4K","c47a093ba2f915b495203297d8e15814f0d418875ccc5afbf3ab8e6f7e347485"}},
   {"124310c7bcd8.webp",new[]{"GTA San Andreas - Marina - 4K","f694e2c1ffaee6df47316c54cc0bc5dccc65db84194ff01edfdec5da6a761cab"}},
   {"3191f9c44ce2.webp",new[]{"GTA San Andreas - Market - 4K","6b1a3db8640521e1f062b8aa612e7c4c51161e4b745ba9683f3e691f97791ee3"}},
   {"c83eea107bd3.webp",new[]{"GTA San Andreas - Market Station - 4K","34be0717896c746205a61045f1965a6147e7d7978dbbd10557dab29ed3c920d0"}},
   {"e4c1d3875dd8.webp",new[]{"GTA San Andreas - Mulholland - 4K","1c28e3d3fc0bed64d94e30dcd2e7ee55c2413d24670aa60b85aee5ef90ed3a99"}},
   {"d98f7f04f1c8.webp",new[]{"GTA San Andreas - Mulholland Intersection - 4K","d85ed6cb7fd68e782e5875d72a0e9ca25ea0bdcce3521e69706da3baeca47625"}},
   {"a802a06952ed.webp",new[]{"GTA San Andreas - National Guard Depot - 4K","5248f51df70b46ce219e678c5992d2b9f7f18b6d76a1af6b6441d34f9565d8f4"}},
   {"8bd6dd65f2e6.webp",new[]{"GTA San Andreas - Ocean Docks - 4K","6d3b1dcc28a61714e4c139fdcc3b31f5379e3aaa9ac72e8af62284389b493adf"}},
   {"bf7d32ad7891.webp",new[]{"GTA San Andreas - Pershing Square - 4K","cf04502fec724d5a74811b05c7f83de1efe62eb874613ce88cb93a0d81f5c335"}},
   {"ce1ad249d710.webp",new[]{"GTA San Andreas - Playa del Seville - 4K","283f9b6b2ac55a683c78f1915d1f01561c842d63a741de9920c62eee689d1751"}},
   {"f722a3dd5cb4.webp",new[]{"GTA San Andreas - Recycling Center - 4K","af36e4d2c7f6acc5556fc1807005836f385d33673841016ea14247a75e6400f0"}},
   {"4d9ef758712b.webp",new[]{"GTA San Andreas - Richman - 4K","7ebc8430fbada462037368aba26000790d18715e2fc42b2d701593049548df9d"}},
   {"876ba6228122.webp",new[]{"GTA San Andreas - Richman Country Club - 4K","6de68e7d1bc7505281cf46a6c30e7ac23bcf2e6cec05251c7f5e456035da54b9"}},
   {"09978bfb7307.webp",new[]{"GTA San Andreas - Roboi's Food Mart - 4K","1188a3172390f49a811a1a8cc81c453ffff0d5bdd640f774eb6a4ab54feca492"}},
   {"9dcee505a86f.webp",new[]{"GTA San Andreas - Rodeo - 4K","c43690939f091b01170aefafcdeef7842b3bc1af51f1697724d5a990d704cd49"}},
   {"1c1bc67cc36b.webp",new[]{"GTA San Andreas - Ryder's House - 4K","65dad5e6b50bf45fb553f4dfae02b0d1285f9eb9a5ffba9553fde9c58dd1ab2c"}},
   {"ec30de21d871.webp",new[]{"GTA San Andreas - Santa Maria Beach - 4K","3301de8f56cb693a88745dfa43e873e9a35305bb2cbc37594b6cb3bff26cc41e"}},
   {"9431d97a9a4c.webp",new[]{"GTA San Andreas - Santa Maria Gym - 4K","6103f4e2fbe0722dbdc4bd2b5118e55575f6f67102345610ab7a3822b5516cef"}},
   {"fe26c516e19b.webp",new[]{"GTA San Andreas - Skate Park - 4K","a5616657bd1eb656f3596afceeacd2ac21e33a1edf70617bf8f0bf0091728887"}},
   {"e70d6ae4bc50.webp",new[]{"GTA San Andreas - Sweet's House - 4K","e7f08015c86413fe90a3a7b45ac796215cf0aa0f0746a31b6a2d7ee6a0159afd"}},
   {"09072cf22a0b.webp",new[]{"GTA San Andreas - Temple - 4K","364fddc7bc5e59ee3fb14d5e6b658880203489509bdfec33c22a2a65f04f8a8e"}},
   {"5f0276c6fecd.webp",new[]{"GTA San Andreas - The Bahamas Apts - 4K","6750fe0fa3aa442fccb50455e275f8070f6b5ad39832817c96ffcba660366e26"}},
   {"811a24b94163.webp",new[]{"GTA San Andreas - The Pig Pen - 4K","6ad672a62a43d3c69f16fe3f15277abf442e2002380058c07b083194dc9a4b44"}},
   {"f5ad155d16cf.webp",new[]{"GTA San Andreas - Tiki Theater - 4K","08d685992e3def30691722f0825635f773c41dd93953787a06c1e5ec06e97139"}},
   {"ddabeeb815cf.webp",new[]{"GTA San Andreas - Unity Station - 4K","c996ccf6fa65f0540f6b2f198e3177381c4b83d816e0cd965e694b019c98a5ae"}},
   {"57492fa48890.webp",new[]{"GTA San Andreas - Verdant Bluffs - 4K","36513573516f802fbcb2d191e0b013dd257a67fc667248227c5c8f395f4031e0"}},
   {"8905d4942a4f.webp",new[]{"GTA San Andreas - Verona Beach - 4K","b1a64732ce8a4b2ac34479ef9ce14a5b3ea85abdb0571d0c0f6e37c223d72a4c"}},
   {"864f454c7d47.webp",new[]{"GTA San Andreas - Verona Mall - 4K","639dde6158c69256b3c45d49bae715e117ebdf3219d407ea30ac800542fdb1fe"}},
   {"51650929aafa.webp",new[]{"GTA San Andreas - Vinewood - 4K","0a3fbfb395f4364b91a623afcd176869f3079a6fdc2dff0d73dab297acc7ff91"}},
   {"cea1d43146f2.webp",new[]{"GTA San Andreas - Vinewood Cemetery - 4K","1d3860194cce3769d302497d0bdbf6988366bd92d575c038aa5e252ae8a5473d"}},
   {"96478b6756d9.webp",new[]{"GTA San Andreas - Vinewood Sign - 4K","25c58d722fc87099bd61babb6683e2b051eb1780b30ee9a65ecbc07ca45aed79"}},
   {"336b9eef4fac.webp",new[]{"GTA San Andreas - Willowfield - 4K","d33688c630df7110ef4482a9f9e30c588f34306d673ef48a6ebdfe804940dff3"}},
   {"5139ff5ba7d2.webp",new[]{"GTA San Andreas - Yacht Harbor - 4K","7e2f9a3f1a3ea9facd1932f7373fa4d9b634a8b05cc2e8fd80a83ce3992e54ca"}},
   {"0926ed62e383.webp",new[]{"GTA San Andreas - Avispa Country Club - 4K","1d78d6a83e716f22bac681e390ad153920608f24c72f9bb7bb45b4a94648c679"}},
   {"f9bcd3186288.webp",new[]{"GTA San Andreas - Battery Point - 4K","1b0934fe5345817e767bc8bfafd7d6937944536ce6467e3e2f12011b9e56812d"}},
   {"e49f9484a8ee.webp",new[]{"GTA San Andreas - Big Pointy Building - 4K","ddbfd6835c13045798c1645651023005c18e82d8af8299d7bd2b6cb689ff81e9"}},
   {"91d620346e61.webp",new[]{"GTA San Andreas - Calton Heights - 4K","7b2cdbd4971eb5d2c51c0b1e54ed59e428adbed4bfcd8ca341e875da978107f6"}},
   {"e56a1514d6d0.webp",new[]{"GTA San Andreas - Chinatown, San Fierro - 4K","24772be746adeca49c92aa27a717d8be455b6d3abb2ec352cbbe240e32721acb"}},
   {"ca2f2fbfb0d7.webp",new[]{"GTA San Andreas - Cobra Marital Arts - 4K","396a55b389146c9e6f3563b42e189f84dff1daeff5cd09358fe90c7eb2948a3d"}},
   {"d76ed262790c.webp",new[]{"GTA San Andreas - Corvin Stadium - 4K","b6669ff112be3bcd902dd801d2eb7bdf0b172b327255d66b80329f810527766b"}},
   {"5a735822e397.webp",new[]{"GTA San Andreas - Cranberry Station - 4K","143db3dd5d423a3713fbf8cdd854a473b62fd2c6aa8fad792973452e23775e0a"}},
   {"f3dee3ca8f11.webp",new[]{"GTA San Andreas - Doherty - 4K","7cb50b28d5a51181c2ad460f1942f5778a5a0d502fd2c72c2483433cd392ad45"}},
   {"81f616e30c98.webp",new[]{"GTA San Andreas - Downtown San Fierro - 4K","8a6cad89d92948ad09eea687ffff0bd14b3336d13d2304b71db3e8ec73bdb6c7"}},
   {"5b9ace3d58d2.webp",new[]{"GTA San Andreas - Easter Basin - 4K","6f643efa2949a0717a2375b171eda62b6bc40753eeac5bf66eedce67007c770f"}},
   {"0be62eacf8d1.webp",new[]{"GTA San Andreas - Easter Basin Naval Station - 4K","39175b79363bcb615ac4bdcbf92ad5538a0cdc969361cb0251f71d9ce947b4c9"}},
   {"581b4ef75f84.webp",new[]{"GTA San Andreas - Easter Bay Airport - 4K","62027ca27295564bb758a638dba0c179f6cc11efe279a407250566dfcaed0732"}},
   {"58a1e31cf03a.webp",new[]{"GTA San Andreas - Esplanade East - 4K","361a04114a52a43fd3f96bfcdb2755ffdd4c5ec688a46c00c7652d3d39ded334"}},
   {"dc572ef41ae4.webp",new[]{"GTA San Andreas - Esplanade North - 4K","fc6c9b8186d357dfa0d5dc183f8f242e68285256f7119f8112a785cd8689981e"}},
   {"23ee03d3c024.webp",new[]{"GTA San Andreas - Financial - 4K","c0574952bd7902466e0674a5d1fed90297848a94754a2f0ef6908f1fc70c0019"}},
   {"730161cc5f3f.webp",new[]{"GTA San Andreas - Foster Valley - 4K","fdc22fa5ed9203522eb3732bf069ee52799d53e9a7fd72edfb04d66357f79e89"}},
   {"a638179ca70f.webp",new[]{"GTA San Andreas - Gant Bridge - 4K","0a6cbd696af3efa3bca89d5c737d6bccb85a86b2bf57be37c6b1d0b1698a2b1e"}},
   {"423d4eeab74b.webp",new[]{"GTA San Andreas - Garcia - 4K","0c898f748fd6b3d6d4383ed61fca7e06406308d96a15532fa3d496fd179aa55e"}},
   {"c1c44e270efc.webp",new[]{"GTA San Andreas - Gaydar Station - 4K","d0cd59165d6528a1e5699fd8cdac6fbbbe30b1ceec7d81f8aee45835e26e1b74"}},
   {"f8b0074a3d71.webp",new[]{"GTA San Andreas - Hashbury - 4K","e1c3c5f3885512dbb6595e7662823aa591420e29ce357d4c40572b776d575758"}},
   {"1a14303e5016.webp",new[]{"GTA San Andreas - Hemlock Tattoo - 4K","5ab543e08553b04a9d30e7aecdb7d3beb8ff5a781d93bf17906bf9b4debd9cc8"}},
   {"3180dac8886f.webp",new[]{"GTA San Andreas - Hippy Shopper - 4K","50805828183cd584ffb6c1916e49976c8b7640637cd84fc3da76c1f19007ddc5"}},
   {"8cd54d1aa8bb.webp",new[]{"GTA San Andreas - Juniper Hill - 4K","8f5af0801466f4ed847a156355777c69c967560a65cb0816b634ccbc0e86a475"}},
   {"caa998deb17d.webp",new[]{"GTA San Andreas - Juniper Hollow - 4K","9bbe5af7ef717c2afc68770345f377c0682a8e222b89fc13e7da311fb032e525"}},
   {"d167a5c138a9.webp",new[]{"GTA San Andreas - King's - 4K","6d710a939af3773f2fa2fe5061be51254228cca6ca8ca8baf520d464331dab10"}},
   {"d7e250f78296.webp",new[]{"GTA San Andreas - LHD-069 - 4K","a736db20d90ca08c1f33fd11cc7ba40587b58d72eb13839861e99ea8156ba49a"}},
   {"64acadade0b1.webp",new[]{"GTA San Andreas - Michelle's Auto Repair - 4K","35df574559c1bab3f3db2ee6be40a13292d73ad3a0dbcdef3c92ee6ad3d07290"}},
   {"3f223df0dc82.webp",new[]{"GTA San Andreas - Missionary Hill - 4K","57ce0d49bb31f27f8ddab19091bfdadce92d2b1586c191e2495ad7392af5bf2e"}},
   {"0a3795c94759.webp",new[]{"GTA San Andreas - Misty's - 4K","3476d2ce3eb4a5de31ab1cf6ad2f1d185f2752688dcca2ce6fa993a53a7829b4"}},
   {"7da8ab036d76.webp",new[]{"GTA San Andreas - Ocean Flats - 4K","308078587216c1a684c09c980630981d78568a1ea8cebd7fd553f229b7aa7c7b"}},
   {"f8a71a7d7e50.webp",new[]{"GTA San Andreas - Palisades - 4K","149705f6c768106507fb204daf683de4648cda7bb5510dceeccf93b16ec045b4"}},
   {"aef3a656f520.webp",new[]{"GTA San Andreas - Paradiso - 4K","9551cc9efc1d79f0f8d17573c2ccd65d679953e45a2c46a327d74837985b708b"}},
   {"27a88b1ac710.webp",new[]{"GTA San Andreas - Pier 69 - 4K","636f596809c39d211f745c5f88e9ceb7e682452745a4dfbfb968c24aeb74d877"}},
   {"175cbe556088.webp",new[]{"GTA San Andreas - Queens - 4K","c61a13afec66804226c06994f0cad33f058d463dff37eaef5c25a601d4ba7208"}},
   {"f206d2d10d45.webp",new[]{"GTA San Andreas - San Andreas Federal Mint - 4K","ec6fa7c82ffa2cebb5cb1746fef66cedf8b1ace9168571cecfb5bc46369a27f1"}},
   {"90b0167ea4fd.webp",new[]{"GTA San Andreas - San Fierro - 4K","872e028d81f39e8a10cc59db4ed76418a6c0e9cf2e71f874938daac27380b5f5"}},
   {"c80e4e8a5f82.webp",new[]{"GTA San Andreas - San Fierro City Hall - 4K","96e5071eada0ea611fe909858a94936c6c63373cf3d8138986b66877e8547c7d"}},
   {"bb8062285407.webp",new[]{"GTA San Andreas - San Fierro Medical Center - 4K","28181b39bb8e3acc81e3ba63919a089497482771353d3b1575e681f35f9cbf20"}},
   {"9bdfa7ab86d5.webp",new[]{"GTA San Andreas - San Fierro Police Headquarters - 4K","624b61d4867877f31ce9b31897aae0b9e5e630fa5a01445f1ffe1a50d4cc9c2b"}},
   {"61177ad2542b.webp",new[]{"GTA San Andreas - San Fierro Tower - 4K","ca9aae63d74c230967de5c5aa6bc1c8bb043d84d69bb9ecc6e8a1ff8857302e3"}},
 };
 readonly System.Threading.SemaphoreSlim exportGate=new System.Threading.SemaphoreSlim(1,1);
 readonly HashSet<string> savingOriginals=new HashSet<string>();
 static string StoreOriginal(string folder,string key,byte[] bytes){
   string[] entry=Originals[key];
   using(var sha=System.Security.Cryptography.SHA256.Create()){
     string hash=BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-","");
     if(!hash.Equals(entry[1],StringComparison.OrdinalIgnoreCase))
       throw new InvalidDataException("The downloaded image did not match the verified original.");
   }
   Directory.CreateDirectory(folder);
   string temp=Path.Combine(folder,Guid.NewGuid().ToString("N")+".part");
   try{
     File.WriteAllBytes(temp,bytes);
     for(int n=1;;n++){
       string name=entry[0]+(n==1?"":" ("+n+")")+Path.GetExtension(key);
       string path=Path.Combine(folder,name);
       if(File.Exists(path))continue;
       File.Move(temp,path);
       return name;
     }
   }finally{File.Delete(temp);}
 }
 async void SaveOriginal(string key){
   if(!savingOriginals.Add(key))return;
   downloads++;
   await exportGate.WaitAsync();
   try{
     if(IsDisposed)return;
     Text="Afterdark Wallpapers | Downloading "+Originals[key][0];
     byte[] bytes=await System.Threading.Tasks.Task.Run(()=>Fetch(GalleryAssets+key,32*1024*1024));
      string folder=Path.Combine(root,"Wallpapers");
      string name=await System.Threading.Tasks.Task.Run(()=>StoreOriginal(folder,key,bytes));
      if(!IsDisposed){
        Text="Afterdark Wallpapers | Preparing enhanced 4K copy…";
        try{
          string enhanced=await SaveEnhancedCopy(Path.Combine(folder,name),bytes);
          if(!IsDisposed)Text="Afterdark Wallpapers | Saved "+enhanced;
        }catch(Exception ex){
          if(!IsDisposed){
            Text="Afterdark Wallpapers | Saved "+name;
            MessageBox.Show(this,"Original saved. The enhanced copy could not be created.\n"+ex.Message,"Afterdark Wallpapers");
          }
        }
      }
   }catch(Exception ex){
     if(!IsDisposed){
       Text="Afterdark Wallpapers | Download failed";
       MessageBox.Show(this,"Could not save "+Originals[key][0]+".\n"+ex.Message,"Afterdark Wallpapers");
     }
   }finally{exportGate.Release();downloads--;savingOriginals.Remove(key);}
 }
 string AtomicScript(){
 var items=new System.Collections.Generic.List<string[]>();
 foreach(string n in new[]{"Chelomey","Hedgie","Twins-Overlook","Twins-Theatre","Vavilov","Winter-Station"}){
 string path=Path.Combine(root,"ui","Thumbnails",n+".jpg");
 items.Add(new[]{n.Replace("-"," "),File.Exists(path)?"https://afterdark.invalid/Thumbnails/"+Uri.EscapeDataString(n+".jpg"):"",n+".jpg",""});
 }
 for(int i=0;i<shotUrls.Length;i++){
 string file=AtomicFile(i+6);
 string src=File.Exists(Path.Combine(root,"Wallpapers",file))?"https://pictures.invalid/"+Uri.EscapeDataString(file):shotUrls[i];
 items.Add(new[]{shotDisplayNames[i],src,file,shotUrls[i]});
 }
 return File.ReadAllText(Path.Combine(root,"ui","atomic.js")).Replace("/*LOCAL_ITEMS*/[]",new System.Web.Script.Serialization.JavaScriptSerializer().Serialize(items));
 }
 bool ImageFile(string f){return System.Text.RegularExpressions.Regex.IsMatch(f,@"\.(jpe?g|png|webp|avif|bmp)$",System.Text.RegularExpressions.RegexOptions.IgnoreCase);}
}
