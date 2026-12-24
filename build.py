"""Offline Windows x64 build. Node builds the game. csc is part of Windows .NET Framework 4.x."""
from pathlib import Path
import os, subprocess, gzip, hashlib, sys
BASE=Path(__file__).resolve().parent
GAME=BASE/'game'
W=BASE/'windows'
SDK=W/'sdk'
OUT=BASE/'bin'
CS=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
NAME='夜路快递-同车出发'
def run(cwd,*cmd):
    subprocess.run([str(x) for x in cmd],cwd=cwd,check=True)
def pack():
    OUT.mkdir(exist_ok=True)
    run(GAME,'node','ramble/build.cjs')
    html=GAME/'ramble'/(NAME+'.html')
    (OUT/(NAME+'.html')).write_bytes(html.read_bytes())
    csc=[CS,'/nologo','/codepage:65001','/utf8output','/platform:x64','/optimize+','/r:System.Drawing.dll']
    if not (W/'NightCourier.ico').exists() or '--icon' in sys.argv:
        run(W,*csc,'/target:exe','/out:../bin/IconBuilder.exe','IconBuilder.cs')
        run(W,OUT/'IconBuilder.exe','NightCourier.ico')
    libs=['Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll']
    emb={k:SDK/k for k in libs+['WebView2Loader.dll','LICENSE.txt','NOTICE.txt']}
    emb.update({'THREE-LICENSE.txt':GAME/'vendor/THREE-LICENSE.txt','game.html':html,'NightCourier.ico':W/'NightCourier.ico'})
    args=[]
    for label,src in emb.items():
        name='../bin/'+label+'.gz'
        (W/name).write_bytes(gzip.compress(src.read_bytes(),compresslevel=9,mtime=0))
        args.append('/resource:'+name+','+label)
    exe=OUT/(NAME+'.exe')
    run(W,*csc,'/target:winexe','/win32icon:NightCourier.ico','/win32manifest:Game.manifest','/out:../bin/'+exe.name,
        '/r:System.Windows.Forms.dll',*['/r:sdk/'+x for x in libs],*args,'Program.cs','GameWindow.cs','Room.cs','RoomBridge.cs','Check.cs','RoomQA.cs')
    print(exe.name,exe.stat().st_size,'bytes',hashlib.sha256(exe.read_bytes()).hexdigest())
if __name__=='__main__': pack()

