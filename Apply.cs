using System;
using System.IO;
using System.Diagnostics;
using System.Windows.Forms;
using System.Collections.Generic;
class Apply {
 static string root=Path.GetFileName(AppDomain.CurrentDomain.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar)).StartsWith("update-")?Directory.GetParent(AppDomain.CurrentDomain.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar)).FullName:AppDomain.CurrentDomain.BaseDirectory;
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
 foreach(string file in new[]{"ui/index.html","ui/atomic.js","ui/batch1.js","ui/batch1.json","AfterdarkWallpapers.exe","Apply.exe"}){
 string dest=Path.Combine(root,file),old=Path.Combine(backup,Path.GetFileName(file));
 if(File.Exists(dest))File.Replace(Path.Combine(stage,file),dest,old);
 else File.Move(Path.Combine(stage,file),dest);
 changed.Add(file);
 }
 Launch();
 }catch(Exception ex){
 string msg=ex.Message;
 changed.Reverse();
 foreach(string file in changed)try{string old=Path.Combine(backup,Path.GetFileName(file));if(File.Exists(old))File.Copy(old,Path.Combine(root,file),true);else File.Delete(Path.Combine(root,file));}catch(Exception e){msg+="\n"+e.Message;}
 MessageBox.Show("Update failed. "+msg,"Afterdark Wallpapers");
 try{Launch();}catch(Exception e){MessageBox.Show(e.Message);}
 return;
 }
 try{Directory.Delete(stage,true);}catch(IOException){}catch(UnauthorizedAccessException){}
 }
}
