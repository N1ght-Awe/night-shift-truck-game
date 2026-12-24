using System;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
namespace NightCourier {
    internal sealed partial class GameWindow {
        Room room;
        void EndRoom(){
            var old=room;room=null;
            if(old!=null)old.Dispose();
        }
        void RoomMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e){
            if(e.Source!=Origin||closed)return;
            string s;
            try{s=e.TryGetWebMessageAsString();}catch{return;}
            if(s=="screen"){BeginInvoke(new Action(ToggleScreen));return;}
            if(s==null||s.Length>50000||!s.StartsWith("nc2|",StringComparison.Ordinal))return;
            var args=s.Substring(4).Split(new char[]{'|'},2);
            var cmd=args[0];var payload=args.Length>1?args[1]:"";
            if(cmd=="list"){
                var list=Room.Addresses();if(!Program.Test)list.Remove("127.0.0.1");
                core.PostWebMessageAsString("nc2|list|"+string.Join(",",list));
                return;
            }
            if(cmd=="leave"){EndRoom();return;}
            if(cmd=="host"||cmd=="join"){
                EndRoom();
                Room current=null;
                current=new Room(msg=>{
                    if(closed)return;
                    try{
                        BeginInvoke(new Action(()=>{
                            if(!closed&&room==current)try{core.PostWebMessageAsString("nc2|"+msg);}catch{EndRoom();}
                        }));
                    }catch(InvalidOperationException){}
                });
                room=current;
                if(cmd=="host")room.Host(payload);else room.Join(payload);
                return;
            }
            if(room==null)return;
            if(cmd=="lock")room.Lock(payload=="1");
            if(cmd=="packet"||cmd=="sample")room.Broadcast(payload,cmd=="sample");
        }
    }
}
