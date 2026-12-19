$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -Path "$PSScriptRoot\Wallpaper4k.cs" -ReferencedAssemblies System.Drawing,System.Core
$source=New-Object Drawing.Bitmap(800,600)
$stream=New-Object IO.MemoryStream
try {
  $g=[Drawing.Graphics]::FromImage($source)
  try{$g.Clear([Drawing.Color]::FromArgb(180,100,60))}finally{$g.Dispose()}
  $source.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
  $bytes=$stream.ToArray()
  $before=[Convert]::ToBase64String($bytes)
  $jpeg=[Wallpaper4k]::Render($bytes,800,600)
  if(!$jpeg){throw 'No enhanced image returned'}
  $resultStream=New-Object IO.MemoryStream(,$jpeg)
  try{
    $out=[Drawing.Bitmap]::FromStream($resultStream)
    try{
      if($out.Width -ne 3840 -or $out.Height -ne 2160){throw 'Wrong output dimensions'}
      if($out.GetPixel(0,1080).R -gt 10){throw 'Aspect ratio not preserved'}
      $center=$out.GetPixel(1920,1080)
      if([Math]::Abs($center.R-180) -gt 10 -or [Math]::Abs($center.G-100) -gt 10 -or [Math]::Abs($center.B-60) -gt 10){throw 'Enhancement is not subtle'}
      if([Convert]::ToBase64String($bytes) -ne $before){throw 'Original was modified'}
    }finally{$out.Dispose()}
  }finally{$resultStream.Dispose()}
  $native=[Wallpaper4k]::NativeJpeg($jpeg)
  if([Convert]::ToBase64String($native) -cne [Convert]::ToBase64String($jpeg)){throw 'Native JPEG was changed'}
  $failedNative=$false
  try{[Wallpaper4k]::NativeJpeg($bytes)|Out-Null}catch{$failedNative=$true}
  if(!$failedNative){throw 'Native JPEG accepted a smaller source'}
  $failed=$false
  try{[Wallpaper4k]::Render($bytes,801,600)|Out-Null}catch{$failed=$true}
  if(!$failed){throw 'Expected dimension check failed'}
  Write-Host 'Enhanced wallpaper test passed: 3840x2160, aspect fit, subtle grade, intact original.'
}finally{$source.Dispose();$stream.Dispose()}
