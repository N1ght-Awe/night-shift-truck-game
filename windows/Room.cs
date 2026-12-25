// Only opt-in, direct TCP to a literal private IPv4 address. No discovery, gateway,
// Internet service, web server, port forwarding or firewall changes.
using System;
using System.Net;
using System.Net.Sockets;
using System.Net.NetworkInformation;
using System.Text;
using System.IO;
using System.Collections.Generic;
using System.Globalization;
using System.Security.Cryptography;
using System.Threading;
namespace NightCourier {
    internal sealed class Room : IDisposable {
        const int Limit=49152;
        const string Protocol="NC5.4/";
        static readonly UTF8Encoding Text=new UTF8Encoding(false,true);
        readonly Action<string> post;
        readonly object gate=new object();
        readonly Peer[] peers=new Peer[5];
        readonly List<TcpClient> waiting=new List<TcpClient>();
        TcpListener listener;
        volatile bool stopped,locked;
        string secret;
        int pending;
        internal Room(Action<string> notify){post=notify;}
        internal static bool Allowed(IPAddress ip){
            if(ip==null||ip.AddressFamily!=AddressFamily.InterNetwork)return false;
            var p=ip.GetAddressBytes();
            return ip.Equals(IPAddress.Loopback)||p[0]==10||p[0]==192&&p[1]==168||p[0]==172&&p[1]>=16&&p[1]<=31;
        }
        internal static List<string> Addresses(){
            var list=new List<string>();var preferred=new List<string>();
            try{
                foreach(var n in NetworkInterface.GetAllNetworkInterfaces()){
                    if(n.OperationalStatus!=OperationalStatus.Up||n.NetworkInterfaceType==NetworkInterfaceType.Loopback)continue;
                    var prop=n.GetIPProperties();
                    foreach(var u in prop.UnicastAddresses){
                        var ip=u.Address;
                        if(Allowed(ip)&&!IPAddress.IsLoopback(ip)&&!list.Contains(ip.ToString())){
                            list.Add(ip.ToString());
                            if(prop.GatewayAddresses.Count>0)preferred.Add(ip.ToString());
                        }
                    }
                }
            }catch(NetworkInformationException){}catch(SystemException){}
            foreach(var ip in list)if(!preferred.Contains(ip))preferred.Add(ip);
            preferred.Add("127.0.0.1");return preferred;
        }
        static void Go(ThreadStart f){var th=new Thread(f);th.IsBackground=true;th.Start();}
        static string Code(){
            var b=new byte[4];
            using(var rng=RandomNumberGenerator.Create())rng.GetBytes(b);
            return (BitConverter.ToUInt32(b,0)%100000000).ToString("D8",CultureInfo.InvariantCulture);
        }
        void Emit(string s){if(!stopped)post(s);}
        void Fail(string s){Emit("error|"+s);Dispose();}
        static void Configure(TcpClient c){
            c.NoDelay=true;c.SendTimeout=3000;c.ReceiveTimeout=4500;c.SendBufferSize=65536;
        }
        static void Push(NetworkStream s,string data){
            var packet=Text.GetBytes(data);
            if(packet.Length>Limit||packet.Length<1)throw new InvalidDataException();
            var n=BitConverter.GetBytes(packet.Length);
            s.Write(n,0,4);s.Write(packet,0,packet.Length);
        }
        static byte[] Bytes(NetworkStream s,int length){
            var a=new byte[length];int i=0;
            while(i<length){int m=s.Read(a,i,length-i);if(m<=0)throw new EndOfStreamException();i+=m;}
            return a;
        }
        static string Read(NetworkStream s,int limit){
            int n=BitConverter.ToInt32(Bytes(s,4),0);
            if(n<=0||n>limit)throw new InvalidDataException();
            return Text.GetString(Bytes(s,n));
        }
        sealed class Peer {
            internal TcpClient socket;
            internal NetworkStream stream;
            internal int slot;
            internal volatile bool closed;
            readonly Queue<string> events=new Queue<string>();
            string state;
            internal Peer(TcpClient c,int i){socket=c;stream=c.GetStream();slot=i;}
            internal void Stop(){
                lock(events){if(closed)return;closed=true;Monitor.PulseAll(events);}
                try{socket.Close();}catch{}
            }
            internal void Add(string line,bool newest){
                lock(events){
                    if(closed)return;
                    if(newest)state=line;
                    else{if(events.Count>=72){Stop();return;}state=null;events.Enqueue(line);}
                    Monitor.Pulse(events);
                }
            }
            internal void Pump(){
                try{
                    while(!closed){
                        string data=null;
                        lock(events){
                            if(events.Count==0&&state==null&&!closed)Monitor.Wait(events,2600);
                            if(closed)return;
                            if(events.Count>0)data=events.Dequeue();
                            else if(state!=null){data=state;state=null;}
                        }
                        Push(stream,data??".");
                    }
                }catch{}finally{Stop();}
            }
        }
        internal void Host(string addr){
            IPAddress ip;
            if(!IPAddress.TryParse(addr,out ip)||!Allowed(ip)||!Addresses().Contains(addr)){
                Fail("请选择当前电脑上的局域网地址。");return;
            }
            try{
                secret=Code();listener=new TcpListener(ip,0);listener.ExclusiveAddressUse=true;listener.Start(8);
                int port=((IPEndPoint)listener.LocalEndpoint).Port;
                Emit("host|"+addr+":"+port+"#"+secret);
                Go(Accept);
            }catch{Fail("无法在这个地址开房，请换一个本机地址。");}
        }
        void Accept(){
            try{
                while(!stopped){
                    var c=listener.AcceptTcpClient();var a=((IPEndPoint)c.Client.RemoteEndPoint).Address;
                    lock(gate){
                        if(stopped||!Allowed(a)||pending>=8){c.Close();continue;}
                        pending++;waiting.Add(c);
                    }
                    Go(()=>Handshake(c));
                }
            }catch{if(!stopped)Fail("房间监听已结束，请重新创建。");}
        }
        void Handshake(TcpClient c){
            Peer peer=null;
            try{
                Configure(c);var s=c.GetStream();var hello=Read(s,96);
                if(hello!=Protocol+secret){Push(s,hello.StartsWith(Protocol,StringComparison.Ordinal)?"NO":"VERSION");return;}
                lock(gate){
                    if(stopped)return;
                    if(!locked)for(int i=1;i<=4;i++)if(peers[i]==null){peer=peers[i]=new Peer(c,i);break;}
                }
                if(peer==null){Push(s,locked?"PLAY":"FULL");return;}
                Push(s,"OK"+peer.slot);c.ReceiveTimeout=17000;
                Emit("add|"+peer.slot);
            }catch{
                if(peer!=null){Detach(peer);peer=null;}
            }finally{
                lock(gate){waiting.Remove(c);pending--;}
                if(peer==null)c.Close();
            }
            if(peer!=null)Receive(peer);
        }
        internal void Join(string ticket){
            IPAddress ip;int port;
            string[] fields=ticket.Split(':','#');
            if(fields.Length!=3||!IPAddress.TryParse(fields[0],out ip)||!Allowed(ip)||fields[0]!=ip.ToString()||
                !Int32.TryParse(fields[1],NumberStyles.None,CultureInfo.InvariantCulture,out port)||port<1024||port>65535||
                fields[2].Length!=8||Array.Exists(fields[2].ToCharArray(),x=>x<'0'||x>'9')){
                Fail("请粘贴房主提供的完整口令，包含局域网地址、端口和八位数字。");return;
            }
            Go(()=>{
                var c=new TcpClient(AddressFamily.InterNetwork);Peer peer=null;
                try{
                    lock(gate){if(stopped)return;waiting.Add(c);}
                    Configure(c);
                    var result=c.BeginConnect(ip,port,null,null);
                    using(var handle=result.AsyncWaitHandle){
                        if(!handle.WaitOne(4600))throw new TimeoutException();
                        c.EndConnect(result);
                    }
                    var s=c.GetStream();Push(s,Protocol+fields[2]);var response=Read(s,32);
                    if(response.Length!=3||!response.StartsWith("OK",StringComparison.Ordinal)||response[2]<'1'||response[2]>'4'){
                        Fail(response=="FULL"?"车上五个座位已经坐满。":response=="PLAY"?"这车已出发，等房主返回候车室。":response=="VERSION"?"房主和你不是同一版本。双方都请打开新版游戏。":"房间存在，口令或游戏版本不对。请确认同一版游戏，重新复制口令。");return;
                    }
                    c.ReceiveTimeout=17000;
                    lock(gate){if(stopped)return;peer=peers[0]=new Peer(c,0);}
                    Emit("joined|"+response[2]);
                 }catch(TimeoutException){if(!stopped)Fail("连接超时。内网口令只在同一网络有效。异地选「异地邀请」。同网请确认房间仍开着，网络未隔离。");}
                catch(SocketException ex){
                    if(!stopped){
                        string cause="没有连上房主";
                        if(ex.SocketErrorCode==SocketError.ConnectionRefused)cause="对方拒绝连接，房间可能已关闭或重开";
                        if(ex.SocketErrorCode==SocketError.TimedOut)cause="连接超时，请检查网络隔离或系统防火墙";
                        if(ex.SocketErrorCode==SocketError.NetworkUnreachable||ex.SocketErrorCode==SocketError.HostUnreachable)cause="当前网络到不了这台电脑";
                        Fail(cause+"（"+ex.NativeErrorCode+"）。异地请用「异地邀请」，同网请核对新口令。");
                    }
                }
                catch(IOException){if(!stopped)Fail("已到达对方电脑，但未完成游戏握手。请确认对方仍在候车室，游戏版本相同。");}
                catch{if(!stopped)Fail("连接中断。请用同版游戏重新建房，异地朋友改用「异地邀请」。");}
                finally{lock(gate)waiting.Remove(c);if(peer==null)c.Close();}
                if(peer!=null)Receive(peer);
            });
        }
        void Receive(Peer p){
            Go(p.Pump);
            var watch=System.Diagnostics.Stopwatch.StartNew();int count=0;
            try{
                while(!stopped&&!p.closed){
                    string line=Read(p.stream,p.slot==0?Limit:1536);
                    if(watch.ElapsedMilliseconds>=1000){watch.Restart();count=0;}
                    if(++count>140)break;
                    if(line==".")continue;
                    if(line.Length<2||line[0]!='['||line[line.Length-1]!=']')break;
                    Emit("data|"+p.slot+"|"+line);
                }
            }catch{}finally{Detach(p);}
        }
        void Detach(Peer p){
            p.Stop();
            lock(gate){
                if(peers[p.slot]!=p)return;
                peers[p.slot]=null;
                if(!stopped){
                    if(p.slot==0)Fail("房主断开了连接，你的单机存档没有变化。");
                    else Emit("drop|"+p.slot);
                }
            }
        }
        internal void Lock(bool value){locked=value;}
        internal void Broadcast(string json,bool snapshot){
            if(stopped||json.Length>Limit||json.Length<2||json[0]!='[')return;
            lock(gate)foreach(var p in peers)if(p!=null)p.Add(json,snapshot);
        }
        public void Dispose(){
            lock(gate){
                if(stopped)return;stopped=true;
                if(listener!=null)try{listener.Stop();}catch{}
                foreach(var c in waiting)try{c.Close();}catch{}
                foreach(var p in peers)if(p!=null)p.Stop();
            }
        }
    }
}
