import time,os,math
from playwright.sync_api import sync_playwright
from PIL import Image
W,H,FPS,D,X=864,1080,30,3.2,0.5
out='/home/claude/film/frames'; os.makedirs(out,exist_ok=True)
N=round(3*D*FPS)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H})
    pg.goto(f'http://localhost:8765/scene.html?w={W}&h={H}'); pg.wait_for_function('window.READY===true',timeout=120000)
    def shot(k,u,T,path):
        pg.evaluate(f'window.frame({k},{u},{T})'); pg.screenshot(path=path,type='png')
    t0=time.time()
    for n in range(N):
        tau=n/FPS; k=int(tau//D)%3; local=tau-int(tau//D)*D; T=n/N
        f=f'{out}/{n:04d}.png'; shot(k,local/D,T,'/tmp/_a.png')
        if local<X:
            shot((k-1)%3,(D+local)/D,T,'/tmp/_b.png')
            a=local/X; a=a*a*(3-2*a)
            Image.blend(Image.open('/tmp/_b.png').convert('RGB'),Image.open('/tmp/_a.png').convert('RGB'),a).save(f)
        else: Image.open('/tmp/_a.png').convert('RGB').save(f)
        if n%20==0: print(n,N,round(time.time()-t0),flush=True)
    b.close()
print('DONE',flush=True)
