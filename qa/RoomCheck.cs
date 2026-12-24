using System;
using System.Threading;
using System.Collections.Concurrent;
using System.Net;
namespace NightCourier {
 class RoomCheck {
   static void Test(bool ok,string why){if(!ok)throw new Exception(why);Console.WriteLine("PASS  "+why);}
   static bool Wait(Func<bool> pred){return SpinWait.SpinUntil(pred,5900);}
   static int Main(){
     var m=new ConcurrentDictionary<string,int>();
     Action<string> log=s=>m.AddOrUpdate(s,1,(key,i)=>i+1);
     string ticket=null;
     var app=new Room(s=>{if(s.StartsWith("host|"))ticket=s.Substring(5);else log(s);});
     var all=new Room[4];
     try{
       Test(!Room.Allowed(IPAddress.Any)&&!Room.Allowed(IPAddress.Parse("8.8.8.8"))&&Room.Allowed(IPAddress.Loopback),"拒绝通配地址和公网地址");
       app.Host("127.0.0.1");
       Test(Wait(()=>ticket!=null),"仅监听本机的动态房间");
       using(var bad=new Room(s=>log("bad"+s.Split('|')[0]))){
         bad.Join(ticket.Substring(0,ticket.Length-1)+(ticket.EndsWith("9")?"1":"9"));
         Test(Wait(()=>m.ContainsKey("baderror")),"错误口令被拒");
       }
       for(int i=0;i<4;i++){all[i]=new Room(log);all[i].Join(ticket);int id=i+1;Test(Wait(()=>m.ContainsKey("joined|"+id)&&m.ContainsKey("add|"+id)),"独立乘员 "+id+" 加入");}
       using(var full=new Room(s=>log("full"+s.Split('|')[0]))){
           full.Join(ticket);Test(Wait(()=>m.ContainsKey("fullerror")),"第六人被拒");
       }
       app.Broadcast("[1,2,3]",false);
       Test(Wait(()=>m.ContainsKey("data|0|[1,2,3]")&&m["data|0|[1,2,3]"]==4),"车主向四名乘员分发");
       all[2].Broadcast("[5,4]",false);
       Test(Wait(()=>m.ContainsKey("data|3|[5,4]")),"乘员消息带实际席位返回");
       all[2].Dispose();
       Test(Wait(()=>m.ContainsKey("drop|3")),"乘员退出后通知房主");
       app.Lock(true);
       using(var late=new Room(s=>log("late"+s.Split('|')[0]))){
           late.Join(ticket);Test(Wait(()=>m.ContainsKey("lateerror")),"行车时不接受新乘员");
       }
       app.Lock(false);
       all[2]=new Room(log);all[2].Join(ticket);
       Test(Wait(()=>m["joined|3"]==2),"回到候车室后空位可再加入");
       app.Dispose();Test(Wait(()=>m.ContainsKey("error|房主断开了连接，你的单机存档没有变化。")),"房间关闭");
       return 0;
     }catch(Exception e){Console.WriteLine(e);return 1;}
     finally{app.Dispose();foreach(var c in all)if(c!=null)c.Dispose();}
   }
 }
}
