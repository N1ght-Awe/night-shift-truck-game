using System;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Collections.Generic;

// Night route badge, drawn at oversampled resolution for the taskbar through Explorer.
class IconBuilder {
    static Color C(string s){return ColorTranslator.FromHtml("#"+s);}
    static GraphicsPath Rounded(float x,float y,float w,float h,float r){
        var p=new GraphicsPath();float d=2*r;
        p.AddArc(x,y,d,d,180,90);p.AddArc(x+w-d,y,d,d,270,90);
        p.AddArc(x+w-d,y+h-d,d,d,0,90);p.AddArc(x,y+h-d,d,d,90,90);p.CloseFigure();return p;
    }
    static void Rect(Graphics g,string s,float x,float y,float w,float h,float r){
        using(var p=Rounded(x,y,w,h,r))using(var b=new SolidBrush(C(s)))g.FillPath(b,p);
    }
    static void Poly(Graphics g,string s,params int[] nums){
        var p=new Point[nums.Length/2];for(int i=0;i<p.Length;i++)p[i]=new Point(nums[i*2],nums[i*2+1]);
        using(var b=new SolidBrush(C(s)))g.FillPolygon(b,p);
    }
    static byte[] Art(int n){
        using(var surface=new Bitmap(768,768,PixelFormat.Format32bppArgb))
        using(var g=Graphics.FromImage(surface)){
            g.SmoothingMode=SmoothingMode.AntiAlias;g.ScaleTransform(3,3);
            using(var p=Rounded(5,5,246,246,57)){
                using(var b=new LinearGradientBrush(new Point(82,6),new Point(148,243),C("273f71"),C("0b162e")))g.FillPath(b,p);
                g.SetClip(p);
            }
            using(var b=new SolidBrush(C("fff0af")))g.FillEllipse(b,144,19,88,88);
            Poly(g,"596596",0,119,43,58,58,70,79,45,138,108,175,74,199,99,222,73,269,124,269,186,0,186);
            Poly(g,"31446f",0,128,32,95,77,147,116,114,173,142,230,96,280,139,265,205,0,216);
            Poly(g,"121f3e",0,171,132,154,256,167,256,268,0,268);
            if(n>=24){foreach(int k in new[]{0,1,2}){
                int x=42+36*k,y=k==1?24:43,r=6-k;
                Poly(g,"ffebac",x-r*2,y,x-2,y-2,x,y-r*2,x+2,y-2,x+r*2,y,x+2,y+2,x,y+r*2,x-2,y+2);
            }}
            Rect(g,"080e20",51,183,37,51,10);Rect(g,"080e20",168,183,37,51,10);
            Rect(g,"0d1429",35,79,186,139,29);
            Rect(g,"f59a58",45,74,166,130,23);Rect(g,"e65332",45,81,166,127,23);
            Rect(g,"101e38",56,95,144,62,12);Rect(g,"456b91",63,101,130,48,8);
            Poly(g,"82a7ba",72,102,116,102,88,148,65,148,65,117);
            Poly(g,"223b5e",160,102,188,102,193,108,193,149,133,149);
            Rect(g,"f86835",36,151,184,55,15);
            Rect(g,"fff0ae",46,161,35,22,8);Rect(g,"fff0ae",175,161,35,22,8);
            Rect(g,"f8c082",34,195,188,18,8);Rect(g,"16223d",93,158,70,34,9);
            if(n>=32){
                Rect(g,"ffe9ad",102,164,52,23,4);
                Poly(g,"d75126",102,164,128,178,154,164,154,171,128,184,102,171);
                Rect(g,"ffe6a0",110,217,36,6,2);
            }else Rect(g,"ffedbc",109,168,38,10,3);
            g.ResetClip();
            using(var result=new Bitmap(n,n,PixelFormat.Format32bppArgb))
            using(var dst=Graphics.FromImage(result))using(var bytes=new MemoryStream()){
                dst.InterpolationMode=InterpolationMode.HighQualityBicubic;
                dst.PixelOffsetMode=PixelOffsetMode.HighQuality;dst.DrawImage(surface,0,0,n,n);
                result.Save(bytes,ImageFormat.Png);return bytes.ToArray();
            }
        }
    }
    static void Main(string[] args){
        var sizes=new[]{16,20,24,32,40,48,64,96,128,256};var entries=new List<byte[]>();
        using(var w=new BinaryWriter(File.Create(args[0]))){
            w.Write((short)0);w.Write((short)1);w.Write((short)sizes.Length);int offset=6+16*sizes.Length;
            foreach(var s in sizes){
                var img=Art(s);entries.Add(img);
                w.Write((byte)s);w.Write((byte)s);w.Write((short)0);w.Write((short)1);w.Write((short)32);w.Write(img.Length);w.Write(offset);offset+=img.Length;
            }
            foreach(var data in entries)w.Write(data);
        }
    }
}
