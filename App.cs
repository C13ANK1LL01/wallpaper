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
 Button online,library,atomic;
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
 atomic=Add("Atomic Heart (2023)",delegate{web.CoreWebView2.Navigate(local+"index.html?atomic");});
 library=Add("On this PC",delegate{web.CoreWebView2.Navigate(local+"index.html");});
 Add("Refresh",delegate{web.Reload();});
 check=Add("Check for updates",delegate{CheckNow(true);});schedule.Tick+=delegate{CheckNow(false);};
 Add("Open folder",delegate{System.Diagnostics.Process.Start(Path.Combine(root,"Wallpapers"));});
 web.Dock=DockStyle.Fill;Controls.Add(web);Controls.Add(bar);Shown+=Start;
 }
 async void Start(object sender,EventArgs args){
 try{
 Directory.CreateDirectory(data);
 var env=await CoreWebView2Environment.CreateAsync(null,data);
 await web.EnsureCoreWebView2Async(env);
 var c=web.CoreWebView2;
 c.SetVirtualHostNameToFolderMapping("afterdark.invalid",Path.Combine(root,"ui"),CoreWebView2HostResourceAccessKind.DenyCors);
 c.NavigationStarting+=(s,e)=>{if(!e.Uri.StartsWith(local)&&!e.Uri.StartsWith(site))e.Cancel=true;};
 c.NavigationCompleted+=(s,e)=>{
 bool disk=c.Source.StartsWith(local);
 online.BackColor=disk?Color.FromArgb(40,35,53):Color.DarkSlateBlue;
 bool game=c.Source.StartsWith(local+"index.html?atomic");
 atomic.BackColor=game?Color.DarkSlateBlue:Color.FromArgb(40,35,53);
 if(e.IsSuccess&&c.Source.StartsWith(site))c.ExecuteScriptAsync(AtomicScript());
 library.BackColor=!disk||game?Color.FromArgb(40,35,53):Color.DarkSlateBlue;
 if(!e.IsSuccess&&!disk&&e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled)c.Navigate(local+"index.html");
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
 for(int i=0;i<6;i++)if(request=="\"atomic:"+i+"\"")c.Navigate(local+"index.html?atomic#"+i);
 return;
 }
 if(!e.Source.StartsWith(local))return;
 try{
 string msg=e.TryGetWebMessageAsString();
 var list=new System.Collections.Generic.List<string>();
 foreach(string path in Directory.GetFiles(Path.Combine(root,"Wallpapers")))if(ImageFile(path))list.Add(Path.GetFileName(path));
 if(msg=="list"){if(e.Source.StartsWith(local+"index.html?atomic"))LoadShots();foreach(string n in list)c.PostWebMessageAsString(n);return;}
 if(!list.Contains(msg))return;
 string file=Path.Combine(root,"Wallpapers",msg);
 if(MessageBox.Show(this,"Set "+msg+" as your desktop background?","Afterdark",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
 string bmp=Path.Combine(data,"Desktop.bmp");
 using(var image=System.Drawing.Image.FromFile(file))image.Save(bmp,System.Drawing.Imaging.ImageFormat.Bmp);
 if(!SystemParametersInfo(20,0,bmp,3))MessageBox.Show("Windows could not change the background.");
 }catch(Exception ex){MessageBox.Show(ex.Message);}
 };
 c.SetVirtualHostNameToFolderMapping("pictures.invalid",Path.Combine(root,"Wallpapers"),CoreWebView2HostResourceAccessKind.DenyCors);
 bar.Enabled=true;c.Navigate(local+"index.html?atomic");
 schedule.Start();CheckNow(false);
 }catch(Exception ex){MessageBox.Show("Check Microsoft Edge WebView2 Runtime installation.\n"+ex.Message);Close();}
 }
 bool loadingShots;
 async void LoadShots(){
 if(loadingShots)return;
 loadingShots=true;downloads++;
 try{
 string[] urls=new string[]{/*STEAM_SCREENSHOTS*/};
 int index=0,missing=0;
 foreach(string address in urls){
 if(IsDisposed)return;
 string name="Atomic Heart - Game Screenshot "+(++index).ToString("00")+".jpg";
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
 string AtomicScript(){
 var items=new System.Collections.Generic.List<string[]>();
 foreach(string n in new[]{"Chelomey","Hedgie","Twins-Overlook","Twins-Theatre","Vavilov","Winter-Station"}){
 string path=Path.Combine(root,"ui","Thumbnails",n+".jpg");
 items.Add(new[]{n.Replace("-"," "),File.Exists(path)?"data:image/jpeg;base64,"+Convert.ToBase64String(File.ReadAllBytes(path)):""});
 }
 return File.ReadAllText(Path.Combine(root,"ui","atomic.js")).Replace("/*LOCAL_ITEMS*/[]",new System.Web.Script.Serialization.JavaScriptSerializer().Serialize(items));
 }
 bool ImageFile(string f){return System.Text.RegularExpressions.Regex.IsMatch(f,@"\.(jpe?g|png|webp|bmp)$",System.Text.RegularExpressions.RegexOptions.IgnoreCase);}
}
