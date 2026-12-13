using System;
using System.IO;
using System.Diagnostics;
using System.Windows.Forms;
using System.Collections.Generic;
class Apply {
 static string root=AppDomain.CurrentDomain.BaseDirectory;
 static void Launch(){Process.Start(new ProcessStartInfo(Path.Combine(root,"AfterdarkWallpapers.exe")){WorkingDirectory=root});}
 [STAThread] static void Main(string[] args){
 if(args.Length!=2)return;
 int pid;Guid id;
 if(!int.TryParse(args[0],out pid)||!Guid.TryParseExact(args[1],"N",out id))return;
 string stage=Path.Combine(root,"update-"+id.ToString("N"));
 string backup=Path.Combine(stage,"previous");
 List<string> changed=new List<string>();
 try{
 try{using(Process p=Process.GetProcessById(pid)){if(!p.WaitForExit(30000))throw new IOException("Close Afterdark Wallpapers and try again.");}}catch(ArgumentException){}
 Directory.CreateDirectory(backup);
 foreach(string file in new[]{"ui/index.html","ui/atomic.js","AfterdarkWallpapers.exe"}){
 string dest=Path.Combine(root,file),old=Path.Combine(backup,Path.GetFileName(file));
 File.Replace(Path.Combine(stage,file),dest,old);
 changed.Add(file);
 }
 Launch();
 }catch(Exception ex){
 string msg=ex.Message;
 changed.Reverse();
 foreach(string file in changed)try{File.Copy(Path.Combine(backup,Path.GetFileName(file)),Path.Combine(root,file),true);}catch(Exception e){msg+="\n"+e.Message;}
 MessageBox.Show("Update failed. "+msg,"Afterdark Wallpapers");
 try{Launch();}catch(Exception e){MessageBox.Show(e.Message);}
 return;
 }
 try{Directory.Delete(stage,true);}catch(IOException){}catch(UnauthorizedAccessException){}
 }
}
