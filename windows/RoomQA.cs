// Only when started with --self-test. Two hidden isolated windows and loopback only.
// No injected game APIs: drive the real UI using DOM events and read the rendered HUD.
using System;
using System.IO;
using System.Threading.Tasks;
using System.Text.RegularExpressions;
namespace NightCourier {
    internal sealed partial class GameWindow {
        async Task PairTest(){
            var id=Program.Pair;
            bool host=id=="host";
            if(!host&&!Regex.IsMatch(id,@"^\d{1,9}$"))throw new Exception("Bad test ID");
            await core.ExecuteScriptAsync(@"
              window.lanBtn=id=>document.querySelector('[data-lan=""'+id+'""]');
              window.runState=()=>document.querySelector('#roomHud')?.dataset.run?.split(',')||[];
              window.press=(code,on)=>document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
              document.querySelector('[data-go=""lan-room""]').click()");
            await Expect("document.querySelector('#lanCode')&&Array.from(document.querySelector('#lanAddr').options).some(a=>a.value==='127.0.0.1')","仅使用本机测试地址",60);
            string path=Path.Combine(Program.Home,"test-room.txt");
            if(host){
                await core.ExecuteScriptAsync("document.querySelector('#lanAddr').value='127.0.0.1';lanBtn('host').click()");
                await Expect("document.querySelector('#shareLan')","创建本机房间",40);
                string ticket=(await core.ExecuteScriptAsync("document.querySelector('#shareLan').value")).Trim('"');
                if(!Regex.IsMatch(ticket,@"^127\.0\.0\.1:\d{4,5}#\d{8}$"))throw new Exception("Room is not loopback");
                File.WriteAllText(path,ticket);
                await Expect("lanBtn('start')&&!lanBtn('start').disabled","第二个游戏进程加入并准备",500);
                File.Delete(path);
                await core.ExecuteScriptAsync("lanBtn('start').click()");
            }else{
                var source=Path.Combine(Path.GetDirectoryName(Program.Home),id,"test-room.txt");
                string ticket=File.ReadAllText(source);
                if(!Regex.IsMatch(ticket,@"^127\.0\.0\.1:\d{4,5}#\d{8}$"))throw new Exception("Invalid test room");
                await core.ExecuteScriptAsync("document.querySelector('#lanCode').value='"+ticket+"';lanBtn('join').click()");
                await Expect("lanBtn('ready')","加房成功",90);
                await core.ExecuteScriptAsync("lanBtn('ready').click()");
            }
            await Expect("runState()[0]==='yard'&&runState()[10]==='2'","同一货站两人在线",160);
            await Task.Delay(490);
            if(host){
                await Expect("+runState()[13]>0&&runState()[5]==='0'","司机看见另一人拿货",160);
                await Shot("loader");
                await Expect("runState()[2]==='1'","双方装车数一致",180);
                await Task.Delay(850);
                await core.ExecuteScriptAsync("qaKey('Tab');lanBtn('depart').click()");
            }else{
                await core.ExecuteScriptAsync("qaKey('KeyF');qaKey('KeyE')");
                await Expect("runState()[5]==='1'","乘员取货",90);
                await Shot("holding");
                await Task.Delay(1150);
                await core.ExecuteScriptAsync("qaKey('KeyF')");
                await Expect("runState()[2]==='1'","乘员收到装车确认",140);
            }
            await Expect("runState()[0]==='ride'&&runState()[2]==='1'","带货上车",200);
            if(host){
                await Expect("+runState()[13]>0&&runState()[5]==='0'","另一端乘员已抓牢货物",170);
                await Expect("+runState()[3]===0 && +runState()[4]===0","未给油时保持停驶",10);
                await core.ExecuteScriptAsync("press('KeyW',true)");
                await Expect("+runState()[3]>14&&+runState()[4]>1","司机手动起步",200);
                await core.ExecuteScriptAsync("press('KeyW',false);press('Space',true)");
                await Expect("+runState()[3]>14&&+runState()[4]===0","空格刹停",100);
                await core.ExecuteScriptAsync("press('Space',false)");
                await Shot("driver");
                await Expect("document.querySelector('.roomFlash')?.textContent.includes('漂亮')","乘员回应",200);
                await Task.Delay(800);
            }else{
                await Task.Delay(650);
                await core.ExecuteScriptAsync("qaKey('KeyF');qaKey('KeyE')");
                await Expect("runState()[5]==='1'","乘员拿稳邮戳货",160);
                await Expect("+runState()[3]>4&&+runState()[4]>1","异端看见司机起步",230);
                await Expect("+runState()[3]>14&&+runState()[4]<0.05","异端看见司机刹停",190);
                await Shot("passenger");
                await core.ExecuteScriptAsync("qaKey('Tab');lanBtn('say-3').click()");
                await Expect("document.querySelector('.roomFlash')?.textContent.includes('漂亮')","乘员发言收到回执",100);
            }
            Program.Log(await core.ExecuteScriptAsync("runState()"));
            await Expect("qaErrors.length===0&&!document.querySelector('#error:not([hidden])')","联机过程无脚本错误",3);
            if(denied>0)throw new Exception("Unexpected page request");
            Program.Log("OK");
        }
    }
}
