using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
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
    public int width {get;set;}
    public int height {get;set;}
  }
  List<BatchOneShot> batchOne;
  List<BatchOneShot> BatchOne(){
    if(batchOne!=null)return batchOne;
    var path=Path.Combine(root,"ui","batch1.json");
    var rows=new JavaScriptSerializer().Deserialize<List<BatchOneShot>>(File.ReadAllText(path));
    if(rows==null||rows.Count==0||rows.Any(x=>x.id>=0||String.IsNullOrWhiteSpace(x.sha256)||x.sha256.Length!=64||
      !Uri.IsWellFormedUriString(x.url,UriKind.Absolute)||!(x.url.StartsWith("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/",StringComparison.Ordinal)||(x.game=="Alan Wake 2"&&x.url.StartsWith("https://gmedia.playstation.com/is/image/SIEPDC/",StringComparison.Ordinal)))||
      x.width<960||x.height<540))
      throw new InvalidDataException("Invalid Batch 1 screenshot manifest.");
    batchOne=rows;
    return batchOne;
  }
  async void SaveBatchOne(int id){
    BatchOneShot shot;
    try{shot=BatchOne().SingleOrDefault(x=>x.id==id);}
    catch(Exception ex){MessageBox.Show(this,ex.Message,"Afterdark Wallpapers");return;}
    if(shot==null)return;
    string name=String.Concat(shot.game.Where(c=>!Path.GetInvalidFileNameChars().Contains(c)))+" - "+
      String.Concat(shot.name.Where(c=>!Path.GetInvalidFileNameChars().Contains(c)))+
      (shot.width==3840&&shot.height==2160?" - native 4K.jpg":" - 3840x2160 upscale.jpg");
    using(var dialog=new SaveFileDialog{Title="Download wallpaper",FileName=name,Filter="JPEG image|*.jpg",OverwritePrompt=true}){
      if(dialog.ShowDialog(this)!=DialogResult.OK)return;
      downloads++;
      try{
        Text="Afterdark Wallpapers | Downloading "+shot.game+"…";
        string destination=dialog.FileName;
        await Task.Run(()=>{
          byte[] bytes=Fetch(shot.url,33554432);
          using(var sha=SHA256.Create()){
            string digest=BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-","");
            if(!String.Equals(digest,shot.sha256,StringComparison.OrdinalIgnoreCase))
              throw new InvalidDataException("The original screenshot has changed.");
          }
          using(var input=new MemoryStream(bytes))
          using(var image=Image.FromStream(input,true,true)){
            if(image.Width!=shot.width||image.Height!=shot.height)
              throw new InvalidDataException("Unexpected screenshot dimensions.");
            string temporary=Path.Combine(Path.GetDirectoryName(destination),Guid.NewGuid().ToString("N")+".jpg");
            try{
              if(image.Width==3840&&image.Height==2160)File.WriteAllBytes(temporary,bytes);
              else {
                using(var enlarged=new Bitmap(3840,2160))
                using(var graphics=Graphics.FromImage(enlarged)){
                  graphics.Clear(Color.Black);
                  graphics.InterpolationMode=InterpolationMode.HighQualityBicubic;
                  graphics.PixelOffsetMode=PixelOffsetMode.HighQuality;
                  graphics.SmoothingMode=SmoothingMode.HighQuality;
                  graphics.DrawImage(image,new Rectangle(0,0,3840,2160));
                  var codec=ImageCodecInfo.GetImageEncoders().First(x=>x.MimeType=="image/jpeg");
                  using(var parameters=new EncoderParameters(1)){
                    parameters.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality,97L);
                    enlarged.Save(temporary,codec,parameters);
                  }
                }
              }
              if(File.Exists(destination))File.Delete(destination);
              File.Move(temporary,destination);
            }finally{if(File.Exists(temporary))File.Delete(temporary);}
          }
        });
        if(!IsDisposed)Text="Afterdark Wallpapers | Saved "+name;
      }catch(Exception ex){
        if(!IsDisposed)MessageBox.Show(this,"Download failed. The original file was not saved.\n"+ex.Message,"Afterdark Wallpapers");
      }finally{downloads--;if(!IsDisposed)check.Enabled=true;}
    }
  }
}
