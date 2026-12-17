using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

partial class Gallery {
  public class BatchOneShot {
    public int id {get;set;}
    public string name {get;set;}
    public string game {get;set;}
    public string thumb {get;set;}
    public string url {get;set;}
    public string sha256 {get;set;}
    public string alternateSha256 {get;set;}
    public int width {get;set;}
    public int height {get;set;}
  }
  List<BatchOneShot> batchOne;
  List<BatchOneShot> BatchOne(){
    if(batchOne!=null)return batchOne;
    var path=Path.Combine(root,"ui","batch1.json");
    var rows=new JavaScriptSerializer().Deserialize<List<BatchOneShot>>(File.ReadAllText(path));
    if(rows==null||rows.Count==0||rows.Any(x=>x.id>=0||String.IsNullOrWhiteSpace(x.sha256)||x.sha256.Length!=64||
      !TrustedBatchUrl(x.url)||(!String.IsNullOrEmpty(x.alternateSha256)&&
       (!Regex.IsMatch(x.alternateSha256,@"^[a-f0-9]{64}$")||!x.url.StartsWith("https://www.gematsu.com/",StringComparison.Ordinal)))||
      x.width<960||x.height<540))
      throw new InvalidDataException("Invalid Batch 1 screenshot manifest.");
    batchOne=rows;
    return batchOne;
  }
  static bool TrustedBatchUrl(string address){
    Uri uri;
    if(!Uri.TryCreate(address,UriKind.Absolute,out uri)||uri.Scheme!="https"||!uri.IsDefaultPort||uri.UserInfo.Length!=0)return false;
    string host=uri.Host;
    // GOG product-gallery originals only (the manifest and SHA-256 pin the exact file).
    if(host=="images.gog-statics.com")return uri.Query==""&&Regex.IsMatch(uri.AbsolutePath,@"^/[a-f0-9]{64}\.jpg$");
    if(host=="staticctf.ubisoft.com")
      return Regex.IsMatch(uri.AbsolutePath,@"^/J3yJr34U2pZ2Ieem48Dwy9uqj5PNUQTn/[A-Za-z0-9]+/[a-f0-9]{32}/[A-Za-z0-9_.-]+\.jpg$");
    if(host=="images.igdb.com")
      return Regex.IsMatch(uri.AbsolutePath,@"^/igdb/image/upload/t_original/[a-z0-9]+\.png$");
    if(host=="cdn.mos.cms.futurecdn.net")
      return uri.AbsolutePath=="/3fWeTihSFwiVcZoXWaz8K9.jpg";
    if(host=="www.gematsu.com")
      return Regex.IsMatch(uri.AbsolutePath,@"^/wp-content/uploads/2011/(02|03)/zp-[0-9]+_Assassins-Creed-Brotherhood_2011_[0-9-]+_[0-9]+\.jpg$");
    if(host=="cdn.artstation.com")
      return Regex.IsMatch(uri.AbsolutePath,@"^/magazine/uploads/2021/12/[a-z0-9_.-]+\.jpg$");
    if(host=="www.gamerguides.com")
      return Regex.IsMatch(uri.AbsolutePath,@"^/assets/media/17/215/ACValhalla_(Boudicca|Venutius)_Tomb_Chapter\.jpg$");
    if(host=="images.contentstack.io")
      return uri.Query==""&&Regex.IsMatch(uri.AbsolutePath,@"^/v3/assets/blt13adb7e2033fcee5/blt[a-f0-9]{16}/[a-f0-9]{24}/Minions(TheRiseOfGru)?_keyart_mobile_3840x2160\.jpg$");
    if(host=="www.illumination.com")
      return uri.Query==""&&Regex.IsMatch(uri.AbsolutePath,@"^/wp-content/uploads/2019/11/Minions_(Gallery2|Gallery_4|Images_05)\.png$");
    if(host=="store-images.s-microsoft.com")
      return uri.Query==""&&Regex.IsMatch(uri.AbsolutePath,@"^/image/apps\.(39254\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.21435598\-46a2\-47ee\-b069\-cebbe060aad6|61829\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.aab5639d\-5b93\-4395\-872d\-66f9e517007a|26363\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.153e4bef\-c6fd\-4de6\-af51\-35e76d0d97f3|7624\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.1ef86d21\-30f1\-4110\-ba12\-c9075a5a0994|21087\.69749811983601191\.f4b19ba6\-85ca\-4a42\-85b0\-94b674b958c3\.d1cdccf6\-1e45\-4629\-bbfb\-e0e50e28c9f8)$");
    if(host=="gmedia.playstation.com")return uri.AbsolutePath.StartsWith("/is/image/SIEPDC/",StringComparison.Ordinal);
    if(host=="website-files.com"||host.EndsWith(".website-files.com",StringComparison.Ordinal)||host=="webflow.com"||host.EndsWith(".webflow.com",StringComparison.Ordinal))return true;
    return new[]{"shared.akamai.steamstatic.com","cdn.akamai.steamstatic.com","cdn.cloudflare.steamstatic.com","shared.fastly.steamstatic.com"}.Contains(host)&&
      (uri.AbsolutePath.StartsWith("/store_item_assets/steam/apps/",StringComparison.Ordinal)||uri.AbsolutePath.StartsWith("/apps/",StringComparison.Ordinal));
  }
  async void SaveBatchOne(int id){
    BatchOneShot shot;
    try{shot=BatchOne().SingleOrDefault(x=>x.id==id);}
    catch(Exception ex){MessageBox.Show(this,ex.Message,"Afterdark Wallpapers");return;}
    if(shot==null)return;
    string name=String.Concat(shot.game.Where(c=>!Path.GetInvalidFileNameChars().Contains(c)))+" - "+
      String.Concat(shot.name.Where(c=>!Path.GetInvalidFileNameChars().Contains(c)))+
      " - enhanced 4K.jpg";
    using(var dialog=new SaveFileDialog{Title="Download wallpaper",FileName=name,Filter="JPEG image|*.jpg",OverwritePrompt=true}){
      if(dialog.ShowDialog(this)!=DialogResult.OK)return;
      downloads++;
      try{
        Text="Afterdark Wallpapers | Downloading "+shot.game+"…";
        string destination=dialog.FileName;
        byte[] bytes=await Task.Run(()=>{
          byte[] original=Fetch(shot.url,33554432);
          using(var sha=SHA256.Create()){
            string digest=BitConverter.ToString(sha.ComputeHash(original)).Replace("-","");
            if(!String.Equals(digest,shot.sha256,StringComparison.OrdinalIgnoreCase)&&
                !String.Equals(digest,shot.alternateSha256,StringComparison.OrdinalIgnoreCase))
              throw new InvalidDataException("The original screenshot has changed.");
          }
          return original;
        });
        Text="Afterdark Wallpapers | Enhancing "+shot.game+"…";
        byte[] jpg=await Enhance4K(bytes,shot.width,shot.height);
        await Task.Run(()=>Wallpaper4k.Save(destination,jpg,true));
        if(!IsDisposed)Text="Afterdark Wallpapers | Saved "+name;
      }catch(Exception ex){
        if(!IsDisposed)MessageBox.Show(this,"Download failed. Existing files were not changed.\n"+ex.Message,"Afterdark Wallpapers");
      }finally{downloads--;if(!IsDisposed)check.Enabled=true;}
    }
  }
}
