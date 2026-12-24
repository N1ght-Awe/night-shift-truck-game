using System;
using System.IO;
using System.IO.Compression;
using System.Collections.Generic;
using System.Runtime.CompilerServices;
using System.Reflection;
using System.Drawing;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("夜路快递")]
[assembly: AssemblyProduct("夜路快递 · 同车出发")]
[assembly: AssemblyDescription("山路跑商、橡皮手搬货与同车协作 · 可选局域网试跑")]
[assembly: AssemblyVersion("1.2.0.0")]
[assembly: AssemblyFileVersion("1.2.0.0")]

namespace NightCourier {
    internal static class Program {
        internal const string Title="夜路快递 · 同车出发";
        internal static bool Test;
        internal static string Pair;
        internal static string Home, Libraries;
        internal static byte[] Read(string name) {
            using(var input=Assembly.GetExecutingAssembly().GetManifestResourceStream(name)){
                if(input==null) throw new IOException("缺少内嵌资源 "+name);
                using(var zip=new GZipStream(input,CompressionMode.Decompress))
                using(var output=new MemoryStream()){zip.CopyTo(output);return output.ToArray();}
            }
        }
        // Native loader must be a file. Store only the Microsoft runtime glue and notices.
        static void Unpack(string name){
            string final=Path.Combine(Libraries,name);var src=Read(name);
            if(File.Exists(final)){
                var old=File.ReadAllBytes(final);
                if(old.Length==src.Length){
                    int i=0;while(i<old.Length && old[i]==src[i])i++;
                    if(i==src.Length)return;
                }
            }
            var tmp=final+"."+Guid.NewGuid().ToString("N")+".tmp";
            try {
                using(var f=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                    f.Write(src,0,src.Length);f.Flush(true);
                }
                if(File.Exists(final))File.Replace(tmp,final,null);else File.Move(tmp,final);
            } finally {if(File.Exists(tmp))File.Delete(tmp);}
        }
        static Assembly Resolve(object sender,ResolveEventArgs evt){
            var name=new AssemblyName(evt.Name).Name;
            if(name!="Microsoft.Web.WebView2.Core" && name!="Microsoft.Web.WebView2.WinForms")return null;
            return Assembly.Load(Read(name+".dll"));
        }
        internal static void Log(string text){
            if(Test)File.AppendAllText(Path.Combine(Home,"check.txt"),text+Environment.NewLine);
        }
        internal static void Failure(Exception ex){
            Environment.ExitCode=1;
            if(Test){try{Log(ex.ToString());}catch{}return;}
            MessageBox.Show("游戏窗口未能启动。\n请确认已安装 Microsoft Edge WebView2 运行时，或先用同版 HTML 打开游戏。\n\n"+ex.GetBaseException().Message,
              Title,MessageBoxButtons.OK,MessageBoxIcon.Error);
        }
        [STAThread] static void Main(string[] args){
            Test=Array.IndexOf(args,"--self-test")>=0;
            if(Test)foreach(string arg in args)if(arg.StartsWith("--pair="))Pair=arg.Substring(7);
            string key=Test?Guid.NewGuid().ToString("N"):"NightCourier.Windows.1";
            bool created;
            using(var single=new Mutex(true,@"Local\"+key,out created)){
              if(!created){MessageBox.Show("夜路快递已经在运行，请切回游戏窗口。",Title);return;}
              try{
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Home=Test?Path.Combine(Path.GetTempPath(),"NightCourierChecks",System.Diagnostics.Process.GetCurrentProcess().Id.ToString())
                    :Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"NightCourier");
                Libraries=Path.Combine(Home,"Runtime","1.0.4402.50-x64");
                Directory.CreateDirectory(Libraries);
                if(Test)File.WriteAllText(Path.Combine(Home,"check.txt"),"启动离线自检\r\n");
                Unpack("WebView2Loader.dll");Unpack("LICENSE.txt");Unpack("NOTICE.txt");Unpack("THREE-LICENSE.txt");
                AppDomain.CurrentDomain.AssemblyResolve+=Resolve;
                Run();
              }catch(Exception ex){Failure(ex);}
            }
        }
        // Register the assembly resolver first, then cross the JIT boundary.
        [MethodImpl(MethodImplOptions.NoInlining)]
        static void Run(){
            Microsoft.Web.WebView2.Core.CoreWebView2Environment.SetLoaderDllFolderPath(Libraries);
            using(var w=new GameWindow())Application.Run(w);
        }
    }
}
