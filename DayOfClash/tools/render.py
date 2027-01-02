"""Convierte los modelos 3D (models.js) en las imagenes de img/ y en cfg/doc_atlas.js.
Necesita, dentro de esta carpeta:  npm install three  y  pip install playwright
Uso:  python render.py   (la web no usa nada de esta carpeta)"""
import os
HERE=os.path.dirname(os.path.abspath(__file__))
import asyncio,sys,base64,http.server,threading,functools
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
H.extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(H,directory=HERE));P=srv.server_port;threading.Thread(target=srv.serve_forever,daemon=True).start()
import json
OUT=os.path.join(HERE,"../img/")
import os;os.makedirs(OUT,exist_ok=True)
hp=1.5708;F=hp-.34;BK=2*hp+.3
T=[[f"cannon:{l}:{a}",["cannon",[l,a/16*6.28319],None,.95,1.25,.65]] for l in range(1,8) for a in range(16)]
T+=[[f"archers:{l}:{a}",["archers",[l,a/8*6.28319],None,1,1.9,.7]] for l in range(1,6) for a in range(8)]
T+=[[f"gods:{l}:0",["gods",[l],None,1.1,2.1,.7]] for l in range(1,6)]
T+=[[f"ice:{l}:{a}",["dragon",[l,a/8*6.28319],None,1.2,1.8,.8]] for l in range(1,6) for a in range(8)]
T+=[[f"hut:{l}:0",["hut",[l],None,1.1,1.7,.7]] for l in range(1,6)]
U=[]
W=[["w",i,{"w":i/6,"a":None}] for i in range(6)]+[["a",i,{"w":0,"a":a}] for i,a in enumerate((.3,.5,.8))]
for f,hw,u in (("raider",.7,1.15),("thief",.7,1.15),("golem",1.05,1.7),("ghost",.7,1.1),("cyclops",1.2,2.1),("queen",1.05,1.8)):
    for t in range(3):
        for d,r in (("f",F),("b",BK)):
            for k,i,p in W: U.append([f"{f}:{t}:{d}{k}{i}",[f,[t,p],r,hw,u,.6]])
for l in range(1,6):
    for d,r in (("f",F),("b",BK)):
        for k,i,p in W: U.append([f"soldier:{l}:{d}{k}{i}",["soldier",[l,p],r,.65,1.05,.55]])
S=[[k,[k,[],None,2.3 if k=="castle" else 1.1,2.9 if k=="castle" else 1.7,1.4 if k=="castle" else .75]] for k in "castle gate oak pine snowpine cactus dead rock mesa lava ice bush logs bones".split()]
JS="""([list,W,q])=>{const im=list.map(([id,[f,a,r,hw,u,d]])=>{const s=shot(f,r===null?a:withRot(a,r),hw,u,d,W!==2048||!/^(raider|thief|golem|ghost|cyclops|queen|soldier)/.test(id));return {id,...s}});im.sort((a,b)=>b.c.height-a.c.height);
let x=1,y=1,rh=0;const at={};for(const s of im){if(x+s.c.width+1>W){x=1;y+=rh+2;rh=0}s.x=x;s.y=y;x+=s.c.width+2;rh=Math.max(rh,s.c.height);at[s.id]=[s.x,s.y,s.c.width,s.c.height,Math.round(s.ax),Math.round(s.ay)]}
const c=document.createElement('canvas');c.width=W;c.height=y+rh+1;const g=c.getContext('2d');for(const s of im)g.drawImage(s.c,s.x,s.y);return {url:c.toDataURL('image/webp',q),at,h:c.height}}"""
async def go():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]);p=await b.new_page();p.on("pageerror",lambda e:print("ERR",e))
        await p.goto(f"http://127.0.0.1:{P}/rig.html");await p.wait_for_function("window.ready")
        atlas={}
        for n,l,w in (("torres",T,2048),("tropas",U,2048),("escena",S,1200)):
            r=await p.evaluate(JS,[l,w,.84]);d=base64.b64decode(r["url"].split(",")[1]);open(OUT+n+".webp","wb").write(d);atlas[n]=r["at"];print(n,len(l),w,r["h"],len(d)//1024,"KB")
        r=await p.evaluate("()=>worldShot(3200,1800,21.5)");d=base64.b64decode(r["url"].split(",")[1]);open(OUT+"mapa.webp","wb").write(d);print("mapa",len(d)//1024,r["n"])
        js="// Generado: posición de cada dibujo dentro de img/*.webp -> [x, y, ancho, alto, pie x, pie y] (a doble resolución)\nexport const ATLAS = {\n"+",\n".join(f'  {n}: {{\n'+",\n".join("    "+", ".join(f'"{k}": {json.dumps(v,separators=(",",":"))}' for k,v in list(a.items())[i:i+6]) for i in range(0,len(a),6))+"\n  }" for n,a in atlas.items())+"\n};\n// Puntos del mapa del mundo, en % de la imagen\nexport const MAP_NODES = "+json.dumps(r["n"])+";\n"
        open(os.path.join(HERE,"../cfg/doc_atlas.js"),"w").write(js);await b.close()
asyncio.run(go())
