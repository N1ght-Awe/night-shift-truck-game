// The opt-in --self-test never focuses the desktop or sends OS input.
// Test files and the WebView profile stay under a dedicated temporary directory.
using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
namespace NightCourier {
    internal sealed partial class GameWindow {
        const string CheckInit=@"
            window.qaErrors=[];
            addEventListener('error',e=>qaErrors.push(String(e.message)+' at '+e.lineno));
            addEventListener('unhandledrejection',e=>qaErrors.push(String(e.reason)));
            Element.prototype.requestPointerLock=()=>Promise.reject(new Error('Self-check has no pointer'));
            window.qaKey=k=>{for(const type of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(type,{key:k==='Space'?' ':k,code:k,bubbles:true,cancelable:true}))};
            window.qaSeen=new Set();
            addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{
                if(document.body.dataset.jump)qaSeen.add(document.body.dataset.jump)
            }).observe(document.body,{attributes:true,attributeFilter:['data-jump']}));
        ";
        async Task Expect(string js,string label,int attempts){
            for(int i=0;i<attempts;i++){
                if(await core.ExecuteScriptAsync("Boolean("+js+")")=="true"){
                    Program.Log("PASS  "+label);return;
                }
                await Task.Delay(90);
            }
            Program.Log(await core.ExecuteScriptAsync("[document.body.className,document.body.dataset,document.body.innerText.slice(0,260),qaErrors]"));
            throw new Exception("没有通过 "+label);
        }
        async Task Shot(string name){
            using(var output=File.Create(Path.Combine(Program.Home,name+".png"))){
                await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,output);
            }
        }
        async Task Check(){
            await Expect("window.nightDesktop && document.querySelector('canvas')","主界面与渲染画布",5);
            await Expect("localStorage && (localStorage.setItem('qa','ok'),localStorage.getItem('qa')==='ok')","独立存档",3);
            await Task.Delay(750);await Shot("home");await core.ExecuteScriptAsync("qaKey('F11')");
            await core.ExecuteScriptAsync("document.querySelector('[data-go=\"arcade\"]').click();document.querySelector('[data-go=\"street-play\"]').click()");
            await Expect("document.body.classList.contains('promenade')","随机中途站",24);
            await Task.Delay(1030);await Shot("street");
            if((await core.ExecuteScriptAsync("document.title.includes('同车出发')"))=="true"){
                await core.ExecuteScriptAsync("qaSeen.clear();qaKey('Space')");
                await Expect("qaSeen.has('air')","按下空格离地",28);
                await Shot("air");
                await Expect("qaSeen.has('land')","接触落地",35);
                await Expect("document.body.dataset.jump==='ground'","恢复站立",28);
                await core.ExecuteScriptAsync("qaKey('KeyH')");
                await Expect("document.body.classList.contains('duo')","两人同屏",10);
                await Task.Delay(520);await Shot("pair");
            }
            await Expect("qaErrors.length===0","没有脚本错误",2);
            Program.Log("拦截的额外资源请求数 "+denied);
            if(denied>0)throw new Exception("存在未预期的资源请求");
            Program.Log("OK");
        }
    }
}
