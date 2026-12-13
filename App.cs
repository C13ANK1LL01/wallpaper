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
 c.NavigationStarting+=delegate{scanId++;linkedFiles.Clear();};
 c.NavigationStarting+=(s,e)=>{if(!e.Uri.StartsWith(local)&&!e.Uri.StartsWith(site))e.Cancel=true;};
 c.NavigationCompleted+=(s,e)=>{
 bool disk=c.Source.StartsWith(local);
 online.BackColor=disk&&!c.Source.Contains("?atomic")?Color.FromArgb(40,35,53):Color.DarkSlateBlue;
 bool game=c.Source.StartsWith(local+"index.html?atomic");
 if(e.IsSuccess&&c.Source.StartsWith(site))c.ExecuteScriptAsync(AtomicScript()+(c.Source.Contains("?collection=atomic")?";window.afterdarkAtomic && window.afterdarkAtomic();":""));
 library.BackColor=!disk||game?Color.FromArgb(40,35,53):Color.DarkSlateBlue;
 if(!e.IsSuccess&&!disk&&e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled)c.Navigate(local+"index.html?atomic");
 };
 c.DownloadStarting+=(s,e)=>{
 downloads++;var active=e.DownloadOperation;bool counted=true;active.StateChanged+=delegate{if(counted&&active.State!=CoreWebView2DownloadState.InProgress){counted=false;downloads--;}}; 
 string name=Path.GetFileName(e.ResultFilePath);
 if(!ImageFile(name)||name!=name.TrimEnd()||name.IndexOfAny(Path.GetInvalidFileNameChars())>=0)return;
 string path=Path.Combine(root,"Wallpapers",name);
 if(File.Exists(path))path=Path.Combine(root,"Wallpapers",Guid.NewGuid().ToString("N")+"-"+name);
 e.ResultFilePath=path;
 var op=e.DownloadOperation;
 op.StateChanged+=delegate{if(op.State==CoreWebView2DownloadState.Completed&&c.Source.StartsWith(local))web.Reload();};
 };
 c.WebMessageReceived+=(s,e)=>{
 if(e.Source.StartsWith(site)){
 string request=e.WebMessageAsJson;
 for(int i=0;i<6+shotUrls.Length;i++)if(request=="\"export:"+i+"\"")ExportAtomic(i);
 return;
 }
 if(!e.Source.StartsWith(local))return;
 try{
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
 if(msg=="list"){if(e.Source.StartsWith(local+"index.html?atomic"))LoadShots();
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
 bar.Enabled=true;c.Navigate(site);LoadShots();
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
 readonly string[] shotNames=new string[]{/*SHOT_NAMES*/};
 readonly string[] shotUrls=new string[]{/*STEAM_SCREENSHOTS*/};
 readonly string[] artNames={"Chelomey","Hedgie","Twins-Overlook","Twins-Theatre","Vavilov","Winter-Station"};
 string AtomicFile(int i){return i<6?artNames[i]+".jpg":"Atomic Heart - "+shotNames[i-6]+".jpg";}
 async void ExportAtomic(int i){
 string file=AtomicFile(i),path=Path.Combine(root,"Wallpapers",file);
 using(var dialog=new SaveFileDialog{FileName=file,Filter="JPEG image|*.jpg",OverwritePrompt=true}){
 if(dialog.ShowDialog(this)!=DialogResult.OK)return;
 string dest=dialog.FileName;
 try{
 if(File.Exists(path)){
 if(!String.Equals(path,dest,StringComparison.OrdinalIgnoreCase))File.Copy(path,dest,true);
 }else if(i>=6){
 byte[] bytes=await System.Threading.Tasks.Task.Run(()=>Fetch(shotUrls[i-6],16777216));
 using(var dataStream=new MemoryStream(bytes))using(var image=System.Drawing.Image.FromStream(dataStream,true,true))File.WriteAllBytes(dest,bytes);
 }else MessageBox.Show("The installed wallpaper is missing.");
 }catch(Exception ex){MessageBox.Show(ex.Message);}
 }
 }
 string AtomicScript(){
 var items=new System.Collections.Generic.List<string[]>();
 foreach(string n in new[]{"Chelomey","Hedgie","Twins-Overlook","Twins-Theatre","Vavilov","Winter-Station"}){
 string path=Path.Combine(root,"ui","Thumbnails",n+".jpg");
 items.Add(new[]{n.Replace("-"," "),File.Exists(path)?"data:image/jpeg;base64,"+Convert.ToBase64String(File.ReadAllBytes(path)):"",n+".jpg",""});
 }
 for(int i=0;i<shotUrls.Length;i++){
 string file=AtomicFile(i+6);
 string src=File.Exists(Path.Combine(root,"Wallpapers",file))?"https://pictures.invalid/"+Uri.EscapeDataString(file):shotUrls[i];
 items.Add(new[]{shotNames[i],src,file,shotUrls[i]});
 }
 return File.ReadAllText(Path.Combine(root,"ui","atomic.js")).Replace("/*LOCAL_ITEMS*/[]",new System.Web.Script.Serialization.JavaScriptSerializer().Serialize(items));
 }
 bool ImageFile(string f){return System.Text.RegularExpressions.Regex.IsMatch(f,@"\.(jpe?g|png|webp|avif|bmp)$",System.Text.RegularExpressions.RegexOptions.IgnoreCase);}
}
