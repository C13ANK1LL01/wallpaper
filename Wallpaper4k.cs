using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;

// Retouch the supplied pixels, not the game scene. Preserve aspect ratio and source files.
public static class Wallpaper4k {
  public const int Width=3840, Height=2160;
  public static void ValidateDimensions(int w,int h,int expectedWidth,int expectedHeight) {
    if(w<1||h<1||w>16384||h>16384||(long)w*h>64000000)
      throw new InvalidDataException("Unsupported image dimensions.");
    if(expectedWidth>0&&(w!=expectedWidth||h!=expectedHeight))
      throw new InvalidDataException("Unexpected screenshot dimensions.");
  }
  public static Rectangle Fit(int w,int h) {
    double scale=Math.Min((double)Width/w,(double)Height/h);
    int dw=Math.Max(1,(int)Math.Round(w*scale)),dh=Math.Max(1,(int)Math.Round(h*scale));
    return new Rectangle((Width-dw)/2,(Height-dh)/2,dw,dh);
  }
  // A supplied 4K JPEG needs neither resampling nor colour grading.
  public static byte[] NativeJpeg(byte[] bytes) {
    using(var stream=new MemoryStream(bytes))
    using(var image=Image.FromStream(stream,true,true)){
      ValidateDimensions(image.Width,image.Height,Width,Height);
      if(image.RawFormat.Guid!=ImageFormat.Jpeg.Guid)
        throw new InvalidDataException("Expected a native 4K JPEG.");
    }
    return bytes;
  }
  public static byte[] Render(byte[] bytes,int expectedWidth,int expectedHeight) {
    using(var stream=new MemoryStream(bytes)) {
      Image image;
      try{image=Image.FromStream(stream,true,true);}
      catch(ArgumentException){return null;} // Use Chromium for WebP/AVIF and other supported formats.
      catch(OutOfMemoryException){return null;} // GDI+ also reports unsupported codecs this way.
      using(image){
        ValidateDimensions(image.Width,image.Height,expectedWidth,expectedHeight);
        using(var target=new Bitmap(Width,Height,PixelFormat.Format24bppRgb))
        using(var graphics=Graphics.FromImage(target))
        using(var attrs=new ImageAttributes()){
          graphics.Clear(Color.Black);
          graphics.InterpolationMode=InterpolationMode.HighQualityBicubic;
          graphics.PixelOffsetMode=PixelOffsetMode.HighQuality;
          attrs.SetWrapMode(WrapMode.TileFlipXY);
          // A very gentle contrast boost and 2% desaturation, with no invented details.
          float c=1.035f,s=.98f,r=.2126f,g=.7152f,b=.0722f,t=.5f*(1f-c);
          attrs.SetColorMatrix(new ColorMatrix(new float[][]{
            new float[]{c*(s+r*(1-s)),c*r*(1-s),c*r*(1-s),0,0},
            new float[]{c*g*(1-s),c*(s+g*(1-s)),c*g*(1-s),0,0},
            new float[]{c*b*(1-s),c*b*(1-s),c*(s+b*(1-s)),0,0},
            new float[]{0,0,0,1,0},
            new float[]{t,t,t,0,1}
          }));
          graphics.DrawImage(image,Fit(image.Width,image.Height),0,0,image.Width,image.Height,GraphicsUnit.Pixel,attrs);
          using(var output=new MemoryStream())
          using(var parameters=new EncoderParameters(1)){
            parameters.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality,97L);
            target.Save(output,ImageCodecInfo.GetImageEncoders().First(x=>x.MimeType=="image/jpeg"),parameters);
            return output.ToArray();
          }
        }
      }
    }
  }
  public static void Save(string destination,byte[] bytes,bool overwrite) {
    string temp=Path.Combine(Path.GetDirectoryName(destination),Guid.NewGuid().ToString("N")+".part");
    try{
      File.WriteAllBytes(temp,bytes);
      if(overwrite&&File.Exists(destination))File.Replace(temp,destination,null);
      else File.Move(temp,destination);
    }finally{if(File.Exists(temp))File.Delete(temp);}
  }
}
