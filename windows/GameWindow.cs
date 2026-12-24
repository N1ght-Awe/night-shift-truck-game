using System;
using System.Drawing;
using System.Windows.Forms;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace NightCourier {
    internal sealed partial class GameWindow:Form {
        // A closed, stable origin for localStorage. Every request is answered from the assembly.
        const string Origin="https://night-courier.invalid/";
        const string Policy="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob: 'self'; font-src data:; media-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
        readonly WebView2 view=new WebView2();
        CoreWebView2 core;
        CoreWebView2Environment env;
        readonly byte[] game=Program.Read("game.html"),iconData=Program.Read("NightCourier.ico");
        readonly Timer timeout=new Timer(){Interval=Program.Pair==null?70000:145000};
        // Use the same key art as the HTML menu so the loader does not ship a duplicate PNG.
        sealed class DepartureCard : Control {
            Bitmap art;
            public DepartureCard(byte[] html){
                DoubleBuffered=true;SetStyle(ControlStyles.ResizeRedraw,true);
                try{
                    const string marker="url(data:image/png;base64,";
                    var ascii=System.Text.Encoding.ASCII;
                    string header=ascii.GetString(html,0,Math.Min(1700000,html.Length));
                    int pos=header.IndexOf(".posterSky{",StringComparison.Ordinal);
                    if(pos<0)return;
                    pos=header.IndexOf(marker,pos,StringComparison.Ordinal);
                    if(pos<0)return;
                    pos+=marker.Length;
                    int end=Array.IndexOf(html,(byte)')',pos);
                    if(end<=pos)return;
                    using(var stream=new MemoryStream(Convert.FromBase64String(ascii.GetString(html,pos,end-pos))))
                    using(var decoded=Image.FromStream(stream))art=new Bitmap(decoded);
                }catch(ArgumentException){}catch(FormatException){}
            }
            protected override void Dispose(bool disposing){
                if(disposing&&art!=null){art.Dispose();art=null;}
                base.Dispose(disposing);
            }
            protected override void OnPaint(PaintEventArgs e){
                int w=ClientSize.Width,h=ClientSize.Height;
                if(w<=5||h<=5)return;
                var g=e.Graphics;
                if(art!=null){
                    float scale=Math.Max((float)w/art.Width,(float)h/art.Height);
                    int rw=(int)Math.Ceiling(art.Width*scale),rh=(int)Math.Ceiling(art.Height*scale);
                    g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                    g.DrawImage(art,(w-rw)/2,(h-rh)/2,rw,rh);
                }
                float u=Math.Min(w,h*1.7778f)/100f;
                using(var navy=new SolidBrush(Color.FromArgb(206,13,26,56)))
                using(var yellow=new SolidBrush(Color.FromArgb(255,201,78)))
                using(var pale=new SolidBrush(Color.FromArgb(255,243,215)))
                using(var big=new Font("Microsoft YaHei UI",5.6f*u,FontStyle.Bold,GraphicsUnit.Pixel))
                using(var line=new Font("Microsoft YaHei UI",1.42f*u,FontStyle.Bold,GraphicsUnit.Pixel)){
                    g.TextRenderingHint=System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
                    g.TranslateTransform(w*.063f,h*.296f);
                    g.RotateTransform(-4f);
                    g.FillRectangle(navy,0,-2*u,27*u,2.8f*u);
                    g.DrawString("山 城 邮 运    /    第 05 车队",line,yellow,.55f*u,-1.55f*u);
                    g.DrawString("夜路快递",big,navy,0,2.6f*u);
                    g.DrawString("夜路快递",big,pale,0,2.23f*u);
                    g.FillRectangle(yellow,0,11.5f*u,20*u,3.45f*u);
                    g.DrawString("正在装车，稍等一下…",line,navy,1.12f*u,12.16f*u);
                }
            }
        }
        readonly DepartureCard splash;
        Rectangle restore;
        FormWindowState restoreState;
        int denied;
        bool full,closed,booted;
        protected override bool ShowWithoutActivation{ get{return Program.Test;} }
        protected override CreateParams CreateParams{
            get{var p=base.CreateParams;if(Program.Test)p.ExStyle|=0x08000000|0x80;return p;}
        }
        internal GameWindow(){
            Text=Program.Title;
            Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            BackColor=Color.FromArgb(14,25,46);AutoScaleMode=AutoScaleMode.None;
            var work=Screen.PrimaryScreen.WorkingArea;
            int w=Math.Min(1600,Math.Min((int)(work.Width*.91),(int)((work.Height-48)*1.63)));
            StartPosition=Program.Test?FormStartPosition.Manual:FormStartPosition.CenterScreen;
            if(Program.Test){
                Location=new Point(-30000,-30000);ShowInTaskbar=false;Opacity=0;
                ClientSize=new Size(1360,790);WindowState=FormWindowState.Normal;
            }else{
                MinimumSize=new Size(Math.Min(890,work.Width),Math.Min(554,work.Height));
                ClientSize=new Size(w,(int)(w*.586));
                if(work.Width<1300||work.Height<780)WindowState=FormWindowState.Maximized;
            }
            view.Dock=DockStyle.Fill;view.DefaultBackgroundColor=BackColor;view.AllowExternalDrop=false;
            Controls.Add(view);
            splash=new DepartureCard(game);
            splash.TabStop=false;
            splash.Dock=DockStyle.Fill;splash.BackColor=BackColor;Controls.Add(splash);splash.BringToFront();
            Shown+=Boot;
            timeout.Tick+=(s,e)=>Fail(new TimeoutException("游戏资源载入超时"));
            FormClosed+=(s,e)=>{closed=true;EndRoom();timeout.Stop();timeout.Dispose();};
        }
        void Fail(Exception ex){
            if(closed)return;
            timeout.Stop();Program.Failure(ex);Close();
        }
        void ToggleScreen(){
            if(closed)return;
            if(Program.Test){Program.Log("PASS  全屏按键到达宿主窗口");return;}
            if(full){
                WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.Sizable;Bounds=restore;WindowState=restoreState;
            }else{
                var monitor=Screen.FromControl(this);
                restoreState=WindowState;restore=restoreState==FormWindowState.Normal?Bounds:RestoreBounds;
                WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=monitor.Bounds;
            }
            full=!full;view.Focus();
        }
        void Serve(object sender,CoreWebView2WebResourceRequestedEventArgs e){
            try{
                string path=e.Request.Uri;
                byte[] data=path==Origin?game:path==Origin+"favicon.ico"?iconData:null;
                if(data==null){
                    denied++;
                    e.Response=env.CreateWebResourceResponse(new MemoryStream(new byte[0]),403,"Offline","Content-Type: text/plain");
                    return;
                }
                string header="Content-Type: "+(data==game?"text/html; charset=utf-8":"image/x-icon")+
                    "\r\nCache-Control: no-store\r\nContent-Security-Policy: "+Policy+"\r\nX-Content-Type-Options: nosniff";
                e.Response=env.CreateWebResourceResponse(new MemoryStream(data,false),200,"OK",header);
            }catch(Exception ex){BeginInvoke(new Action(()=>Fail(ex)));}
        }
        async void Boot(object sender,EventArgs args){
            try{
                timeout.Start();
                var opts=new CoreWebView2EnvironmentOptions();
                opts.AdditionalBrowserArguments="--disable-background-networking --no-first-run"+
                    (Program.Test?" --mute-audio --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows":"");
                env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.Home,"Profile"),opts);
                if(closed)return;
                await view.EnsureCoreWebView2Async(env);
                if(closed)return;
                core=view.CoreWebView2;
                var s=core.Settings;
                s.AreBrowserAcceleratorKeysEnabled=false;s.AreDefaultContextMenusEnabled=false;
                s.AreDevToolsEnabled=false;s.IsStatusBarEnabled=false;s.IsZoomControlEnabled=false;
                s.IsBuiltInErrorPageEnabled=false;s.AreHostObjectsAllowed=false;
                s.IsGeneralAutofillEnabled=false;s.IsPasswordAutosaveEnabled=false;
                s.IsPinchZoomEnabled=false;s.IsSwipeNavigationEnabled=false;
                core.NewWindowRequested+=(o,e)=>{e.Handled=true;};
                core.NavigationStarting+=(o,e)=>{if(e.Uri!=Origin&&!e.Uri.StartsWith(Origin+"#",StringComparison.Ordinal))e.Cancel=true;};
                core.PermissionRequested+=(o,e)=>{e.State=CoreWebView2PermissionState.Deny;};
                core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
                core.WebResourceRequested+=Serve;
                core.NavigationCompleted+=Ready;
                core.ProcessFailed+=(o,e)=>{
                    if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited||
                       e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited)
                       BeginInvoke(new Action(()=>Fail(new Exception("渲染进程已退出，请重新打开游戏。"))));
                };
                core.WebMessageReceived+=RoomMessage;
                await core.AddScriptToExecuteOnDocumentCreatedAsync(
                   @"window.addEventListener('keydown',ev=>{if(ev.code==='F11'||(ev.altKey&&ev.code==='Enter')){
                        ev.preventDefault();ev.stopImmediatePropagation();if(!ev.repeat)window.chrome.webview.postMessage('screen')
                   }},true);window.nightDesktop=true;window.nightCarLink=2;");
                if(Program.Test){
                    core.IsMuted=true;Program.Log("WebView2 "+env.BrowserVersionString);
                    await core.AddScriptToExecuteOnDocumentCreatedAsync(CheckInit);
                }
                if(!closed)core.Navigate(Origin);
            }catch(Exception ex){Fail(ex);}
        }
        async void Ready(object sender,CoreWebView2NavigationCompletedEventArgs args){
            try{
                if(closed||booted)return;
                if(!args.IsSuccess)throw new Exception("离线载入出错 "+args.WebErrorStatus);
                booted=true;
                string ready=await core.ExecuteScriptAsync("!!document.querySelector('#postCover [data-go=\"yard\"]')");
                if(ready!="true"){
                    if(Program.Test)Program.Log(await core.ExecuteScriptAsync("window.qaErrors"));
                    throw new Exception("游戏没有完成初始化。请检查 WebGL 与显卡驱动。");
                }
                splash.Hide();splash.Dispose();
                if(Program.Test){if(Program.Pair!=null)await PairTest();else await Check();if(!closed){timeout.Stop();Close();}return;}
                timeout.Stop();view.Focus();
            }catch(Exception ex){Fail(ex);}
        }
    }
}
