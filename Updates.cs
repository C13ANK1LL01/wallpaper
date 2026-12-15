using System;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Windows.Forms;
using System.Diagnostics;
using System.Security.Cryptography;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
[assembly:System.Reflection.AssemblyVersion("1.1.106.0")]
[assembly:System.Reflection.AssemblyFileVersion("1.1.106.0")]
partial class Gallery {
 const string Repo="C13ANK1LL01/wallpaper";
 const string Api="https://api.github.com/repos/"+Repo;
 const string Releases="https://github.com/"+Repo+"/releases/download/";
 Button check;
 Timer schedule=new Timer{Interval=21600000};
 bool checking;
 int downloads;
 public class OwnerInfo{public long id{get;set;}}
 public class RepoInfo{public OwnerInfo owner{get;set;} public string full_name{get;set;}}
 public class Latest{public string tag_name{get;set;}}
 static byte[] Fetch(string url,int limit){
 var r=(HttpWebRequest)WebRequest.Create(url);
 r.UserAgent="AfterdarkWallpapers/1.1";r.Timeout=30000;r.ReadWriteTimeout=30000;
 r.CachePolicy=new System.Net.Cache.RequestCachePolicy(System.Net.Cache.RequestCacheLevel.NoCacheNoStore);
 using(var resp=(HttpWebResponse)r.GetResponse()){
 if(resp.ResponseUri.Scheme!="https"||resp.ContentLength>limit)throw new InvalidDataException("Unexpected update response.");
 using(var stream=resp.GetResponseStream())using(var buf=new MemoryStream()){
 byte[] chunk=new byte[65536];int count;
 while((count=stream.Read(chunk,0,chunk.Length))>0){
 if(buf.Length+count>limit)throw new InvalidDataException("Update exceeds size limit.");
 buf.Write(chunk,0,count);
 }
 return buf.ToArray();
 }}
 }
 static string ReadText(string url){return System.Text.Encoding.UTF8.GetString(Fetch(url,1048576)).Trim('\uFEFF',' ','\n','\r');}
 static void VerifyOwner(){
 var repo=new JavaScriptSerializer().Deserialize<RepoInfo>(ReadText(Api));
 if(repo.owner.id!=323831270L||!String.Equals(repo.full_name,Repo,StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("Update publisher does not match.");
 }
 static Version LatestVersion(){
 ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
 VerifyOwner();
 string tag=new JavaScriptSerializer().Deserialize<Latest>(ReadText(Api+"/releases/latest")).tag_name;
 Version v;
 if(tag==null||!tag.StartsWith("v")||!Version.TryParse(tag.Substring(1),out v)||v.Build<0||v.Revision>=0||tag!="v"+v.ToString())throw new InvalidDataException("Invalid release version.");
 return v;
 }
 static void Prepare(Version version,string dir){
 string url=Releases+"v"+version+"/";
 string hash=ReadText(url+"Afterdark.sha256");
 byte[] payload=Fetch(url+"Afterdark.zip",33554432);
 using(var sha=SHA256.Create()){
 if(!String.Equals(hash,BitConverter.ToString(sha.ComputeHash(payload)).Replace("-",""),StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("Package checksum failed.");
 }
 Directory.CreateDirectory(Path.Combine(dir,"ui"));
 using(var zip=new ZipArchive(new MemoryStream(payload),ZipArchiveMode.Read)){
 foreach(string path in new[]{"AfterdarkWallpapers.exe","ui/index.html","ui/atomic.js","ui/batch1.js","ui/batch1.json","Apply.exe"}){
 var item=zip.GetEntry(path);
 if(item==null||item.Length==0||item.Length>33554432)throw new InvalidDataException("Missing or invalid "+path);
 using(var src=item.Open())using(var dst=File.Create(Path.Combine(dir,path)))src.CopyTo(dst);
 }}
 var name=System.Reflection.AssemblyName.GetAssemblyName(Path.Combine(dir,"AfterdarkWallpapers.exe"));
 if(name.Name!="AfterdarkWallpapers"||name.Version.ToString(3)!=version.ToString())throw new InvalidDataException("Incorrect app or version.");
 VerifyOwner();
 }
 async void CheckNow(bool manual){
 if(checking)return;
 checking=true;check.Enabled=false;check.Text="Checking...";
 string dir=null;
 try{
 Version current=new Version(typeof(Gallery).Assembly.GetName().Version.ToString(3));
 Text="Afterdark Wallpapers  v"+current+"  |  Checking for updates...";
 Version latest=await Task.Run(()=>LatestVersion());
 if(IsDisposed)return;
 schedule.Interval=21600000;
 Text="Afterdark Wallpapers  v"+current+"  |  Last checked "+DateTime.Now.ToString("HH:mm"); if(latest<=current){
 if(manual)MessageBox.Show(this,"Installed version "+current+" is up to date.","Afterdark Wallpapers");
 return;
 }
 if(downloads>0){schedule.Interval=60000;Text="Afterdark Wallpapers  v"+current+"  |  Update queued until downloads finish";if(manual)MessageBox.Show(this,"Finish your downloads before installing "+latest+".");return;}
 check.Text="Downloading "+latest;
 string id=Guid.NewGuid().ToString("N");dir=Path.Combine(root,"update-"+id);
 await Task.Run(()=>Prepare(latest,dir));
 if(IsDisposed)return;
 if(downloads>0){schedule.Interval=60000;Text="Afterdark Wallpapers  v"+current+"  |  Update queued until downloads finish";return;}
 File.Copy(Path.Combine(dir,"Apply.exe"),Path.Combine(dir,"ApplyRunner.exe"),true);
 Process.Start(Path.Combine(dir,"ApplyRunner.exe"),Process.GetCurrentProcess().Id+" "+id);
 dir=null;schedule.Stop();Close();
 }catch(Exception ex){
 if(!IsDisposed){schedule.Interval=21600000;Text="Afterdark Wallpapers  v"+typeof(Gallery).Assembly.GetName().Version.ToString(3)+"  |  Update failed - click Check for updates to retry";if(manual)MessageBox.Show(this,"Could not check or install the update. Your existing files are unchanged.\n"+ex.Message+"\nCheck the connection and whether a public release is available.","Afterdark Wallpapers");
 }
 }finally{
 if(dir!=null&&Directory.Exists(dir))try{Directory.Delete(dir,true);}catch(IOException){}catch(UnauthorizedAccessException){}
 checking=false;if(!IsDisposed){check.Enabled=true;check.Text="Check for updates";}
 }
 }
}

