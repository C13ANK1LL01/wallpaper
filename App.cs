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
 if(msg=="add-folder"||msg.StartsWith("remove-folder:")){EditFolders(msg);return;}
 var list=new System.Collections.Generic.List<string>();
 foreach(string path in Directory.GetFiles(Path.Combine(root,"Wallpapers")))if(ImageFile(path))list.Add(Path.GetFileName(path));
 if(msg=="list"){if(e.Source.StartsWith(local+"index.html?atomic"))LoadShots();
 else {
 var bundled=new System.Collections.Generic.HashSet<string>(StringComparer.OrdinalIgnoreCase);
 for(int i=0;i<artNames.Length+shotNames.Length;i++)bundled.Add(AtomicFile(i));
 list.RemoveAll(n=>bundled.Contains(n));
 ShowFolders(c,ReadFolders());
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
