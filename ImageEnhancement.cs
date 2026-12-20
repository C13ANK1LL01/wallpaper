using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

partial class Gallery {
  readonly SemaphoreSlim enhancementGate=new SemaphoreSlim(1,1);
  // The secondary WebView renders only in-memory image bytes in an isolated,
  // offline context. No remote HTML, paths or arbitrary commands are accepted.
  async Task<byte[]> Enhance4K(byte[] bytes,int expectedWidth=0,int expectedHeight=0){
    await enhancementGate.WaitAsync();
    try{
      return await RenderEnhanced4K(bytes,expectedWidth,expectedHeight);
    }finally{enhancementGate.Release();}
  }
  async Task<byte[]> RenderEnhanced4K(byte[] bytes,int expectedWidth,int expectedHeight){
    byte[] result=await Task.Run(()=>Wallpaper4k.Render(bytes,expectedWidth,expectedHeight));
    if(result!=null)return result;
    if(IsDisposed)throw new InvalidOperationException("Wallpaper gallery closed.");
    return await DecodeWithWebView(bytes,expectedWidth,expectedHeight);
  }
  async Task<byte[]> DecodeWithWebView(byte[] bytes,int expectedWidth,int expectedHeight) {
    const string origin="https://enhance.invalid/";
    var done=new TaskCompletionSource<byte[]>();
    using(var decoder=new WebView2{Size=new Size(1,1),Location=new Point(-20,-20)}){
      Controls.Add(decoder);
      decoder.CreateControl();
      await decoder.EnsureCoreWebView2Async(web.CoreWebView2.Environment);
      var core=decoder.CoreWebView2;
      core.Settings.AreDevToolsEnabled=false;
      core.Settings.AreDefaultContextMenusEnabled=false;
      core.NavigationStarting+=(s,e)=>{if(e.Uri!=origin)e.Cancel=true;};
      core.NewWindowRequested+=(s,e)=>{e.Handled=true;};
      core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
      string mime="application/octet-stream";
      if(bytes.Length>=12&&Encoding.ASCII.GetString(bytes,0,4)=="RIFF"&&Encoding.ASCII.GetString(bytes,8,4)=="WEBP")mime="image/webp";
      else if(bytes.Length>=12&&Encoding.ASCII.GetString(bytes,4,4)=="ftyp")mime="image/avif";
      string html=@"<!doctype html><meta charset='utf-8'><script>
(async()=>{try{
  const image=new Image();image.src='/source';await image.decode();
  const w=image.naturalWidth,h=image.naturalHeight;
  if(w<1||h<1||w>16384||h>16384||w*h>64000000)throw Error('Unsupported image dimensions.');
  const canvas=document.createElement('canvas');canvas.width=3840;canvas.height=2160;
  const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#000';ctx.fillRect(0,0,3840,2160);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.filter='contrast(1.035) saturate(.98)';
  const scale=Math.min(3840/w,2160/h),dw=Math.round(w*scale),dh=Math.round(h*scale);
  ctx.drawImage(image,Math.floor((3840-dw)/2),Math.floor((2160-dh)/2),dw,dh);
  chrome.webview.postMessage({w,h,jpeg:canvas.toDataURL('image/jpeg',.97).split(',')[1]});
}catch(e){chrome.webview.postMessage({error:String(e.message||e)});}})();
</script>";
      byte[] page=Encoding.UTF8.GetBytes(html);
      core.WebResourceRequested+=(s,e)=>{
        if(e.Request.Uri==origin)
          e.Response=core.Environment.CreateWebResourceResponse(new MemoryStream(page),200,"OK","Content-Type: text/html; charset=utf-8\r\nContent-Security-Policy: default-src 'none'; img-src 'self'; script-src 'unsafe-inline'");
        else if(e.Request.Uri==origin+"source")
          e.Response=core.Environment.CreateWebResourceResponse(new MemoryStream(bytes),200,"OK","Content-Type: "+mime+"\r\nCache-Control: no-store");
        else e.Response=core.Environment.CreateWebResourceResponse(null,404,"Blocked","");
      };
      core.WebMessageReceived+=(s,e)=>{
        if(e.Source!=origin)return;
        try{
          var serializer=new JavaScriptSerializer{MaxJsonLength=45000000};
          var message=serializer.Deserialize<DecodedImage>(e.WebMessageAsJson);
          if(!String.IsNullOrEmpty(message.error))throw new InvalidDataException(message.error);
          Wallpaper4k.ValidateDimensions(message.w,message.h,expectedWidth,expectedHeight);
          if(String.IsNullOrEmpty(message.jpeg)||message.jpeg.Length>44000000)throw new InvalidDataException("Invalid converted image.");
          byte[] jpg=Convert.FromBase64String(message.jpeg);
          using(var stream=new MemoryStream(jpg))
          using(var img=Image.FromStream(stream,true,true)){
            if(img.Width!=Wallpaper4k.Width||img.Height!=Wallpaper4k.Height)throw new InvalidDataException("Converted image is not 4K.");
          }
          done.TrySetResult(jpg);
        }catch(Exception ex){done.TrySetException(ex);}
      };
      core.Navigate(origin);
      if(await Task.WhenAny(done.Task,Task.Delay(45000))!=done.Task)
        throw new TimeoutException("The image decoder did not respond.");
      return await done.Task;
    }
  }
  public class DecodedImage {
    public int w{get;set;} public int h{get;set;} public string jpeg{get;set;} public string error{get;set;}
  }
  async Task<string> SaveEnhancedCopy(string original,byte[] bytes=null){
    byte[] jpg;
    await enhancementGate.WaitAsync();
    try{
      if(IsDisposed)throw new InvalidOperationException("Wallpaper gallery closed.");
      if(bytes==null)bytes=await Task.Run(()=>{
        if(new FileInfo(original).Length>32*1024*1024)throw new InvalidDataException("Image is too large to enhance.");
        return File.ReadAllBytes(original);
      });
      jpg=await RenderEnhanced4K(bytes,0,0);
      bytes=null;
    }finally{enhancementGate.Release();}
    string folder=Path.GetDirectoryName(original),baseName=Path.GetFileNameWithoutExtension(original);
    return await Task.Run(()=>{
      for(int n=1;;n++){
        string name=baseName+" - enhanced 4K"+(n==1?"":" ("+n+")")+".jpg";
        string dest=Path.Combine(folder,name);
        if(File.Exists(dest))continue;
        Wallpaper4k.Save(dest,jpg,false);
        return name;
      }
    });
  }
}
