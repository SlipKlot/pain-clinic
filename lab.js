'use strict'
const $=id=>document.getElementById(id),T=THREE,V=(...a)=>new T.Vector3(...a),rad=Math.PI/180
const unpack=(s,C)=>new C(Uint8Array.from(atob(s),v=>v.charCodeAt(0)).buffer)
const models=bones.map(([name,v,f])=>({name,p:Float32Array.from(unpack(v,Int16Array),x=>x/10),f:unpack(f,Uint16Array)}))
const film=$('film'),ctx=film.getContext('2d'),size=film.width,base=document.createElement('canvas')
base.width=base.height=size
const bc=base.getContext('2d'),P={},sliders={},select=(selector,i)=>document.querySelectorAll(selector).forEach((el,k)=>el.classList.toggle('on',k===i))
let mode=0,side=-1,level=1,hidden=false,transparent=false,reverse=false,moveTip=false,snapshot,shown=false,deposit=null,flowId,prev='',queued=false,world
const names=['L3–L4','L4–L5','L5–S1'],centres=[[0,29,0],[0,0,0],[0,-34,10],[0,-94,33]]
let exam93=null
const center=()=>exam93?V(...exam93.origin):lesson92?V(...lesson92.origin):V(...centres[mode===2?3:level])
function slider(parent,key,title,min,max,start,unit='°'){
 const label=document.createElement('label'),o=document.createElement('output'),el=document.createElement('input')
 label.append(title,o);el.type='range';el.min=min;el.max=max;if(['x','y'].includes(key))el.step=.01;el.setAttribute('aria-label',title);$(parent).append(label,el)
 sliders[key]={el,start};Object.defineProperty(P,key,{get:()=>+el.value,set:v=>{el.value=el.step==="0.01"?Math.round(v*100)/100:Math.round(v);o.textContent=el.value+unit}})
 P[key]=start;el.oninput=()=>{P[key]=el.value;if(parent==='needle')align();if(parent==='machine')tool(false);if(shown){shown=false;$('compare').textContent='Сравнить'}if(key==='fill')pauseFlow();draw()}
}
slider('machine','yaw','Орбитальный поворот',-180,180,0)
slider('machine','pitch','Краниокаудальный наклон',-90,90,0)
slider('machine','roll','Вращение поля',-180,180,0)
slider('machine','shift','Вдоль стола',-110,110,0,' мм')
slider('machine','trans','Поперёк стола',-90,90,0,' мм')
slider('lens','field','Поле обзора',95,370,234,' мм')
slider('needle','x','Вход · влево / вправо',-120,120,-45,' мм')
slider('needle','y','Вход · вдоль стола',-85,85,0,' мм')

slider('needle','a','Наклон вбок',-65,65,-18)
slider('needle','b','Наклон вдоль оси',-60,60,0)
slider('flow','fill','Фаза заполнения',0,100,0,'%')
const shaft=()=>V(Math.tan(P.a*rad),Math.tan(P.b*rad),1).normalize()
const point=()=>entry.clone().addScaledVector(shaft(),-travel)
let travel=0,limit=150,contact='',entry=V(),surfaceOK=false
const surfaces=bodyParts.map(([v,f])=>({p:Float32Array.from(unpack(v,Int16Array),x=>x/10),f:unpack(f,Uint16Array)}))
function firstHit(meshes,start,dir,range){
 const ray=new T.Ray(start,dir),a=V(),b=V(),c=V(),tmp=V()
 let best
 for(const {p,f,name} of meshes){
 for(let i=0;i<f.length;i+=3){
 a.fromArray(p,3*f[i]);b.fromArray(p,3*f[i+1]);c.fromArray(p,3*f[i+2])
 if(!dir.x&&!dir.y&&(start.x<Math.min(a.x,b.x,c.x)||start.x>Math.max(a.x,b.x,c.x)||start.y<Math.min(a.y,b.y,c.y)||start.y>Math.max(a.y,b.y,c.y)))continue
 if(!ray.intersectTriangle(a,b,c,false,tmp))continue
 const d=tmp.distanceTo(start)
 if(d<=range){best={name,d,p:tmp.clone()};range=d}
 }}
 return best
}
function align(){
 let src=center().add(V(P.x,P.y,200))
 const skinHit=firstHit(surfaces,src,V(0,0,-1),210)
 surfaceOK=!!skinHit
 entry=skinHit?.p||src
 let hit=surfaceOK&&firstHit(models,entry,shaft().negate(),150)
 let back=surfaceOK&&firstHit(surfaces,entry.clone().addScaledVector(shaft(),-.02),shaft().negate(),149.98)
 exitSkin=!!back&&back.d+.02<(hit?.d??150)
 if(exitSkin)hit={d:back.d+.02,name:''}
 cutDirty=true
 contact=hit?(hit.name.replace('Vertebra ','').replace('Sacrum','крестец').replace('Coccyx','копчик').replace(/Hip bone\.[rl]/,'тазовая кость').replace(/Femur\.[rl]/,'бедренная кость')):''
 limit=surfaceOK?(hit?.d??150):0
 obstacle100=surfaceOK&&firstHit(protected100,entry,shaft().negate(),limit)
 $('advance').max=Math.ceil(limit*10)
 setTravel(0)
}
function setTravel(mm){
 if(running)return
 travel=Math.max(0,Math.min(limit,mm))
 shown=false;$('compare').textContent='Сравнить'
 hidden=false;$('hide').textContent='Скрыть'
 const stop=!!contact&&travel>=limit
 probe91();$('advance').value=travel>=limit?Math.ceil(limit*10):Math.round(travel*10)
 $('depthval').textContent=travel.toFixed(1).replace('.',',')+' мм'
 $('proximity').textContent=!surfaceOK?'Точка вне поверхности модели':exitSkin?'До выхода из модели · '+(limit-travel).toFixed(1)+' мм':stop?'Контакт с костью · '+contact:contact?'До кости по оси ≈ '+(limit-travel).toFixed(1).replace('.',',')+' мм':'На пути иглы кость не обнаружена'
 $('depthbox').classList.toggle('stop',stop)
 $('normalDepth').textContent='По вертикали · '+(shaft().z*travel).toFixed(1).replace('.',',')+' мм　/　вне тела · '+(150-travel).toFixed(1).replace('.',',')+' мм'
 if(!cloud)$('note').textContent=crossing100()?'Контраст заблокирован. Пересечение по ходу иглы.':blocked91(region91)?'В этом слое симуляция контраста недоступна.':travel<1.5?'Продвиньте иглу по разрезу. Контраст доступен в модели от 1,5 мм.':'Рассеяние от кончика с учётом костных поверхностей. Объём условный.'
 lockFlow(false)
 for(let e of document.querySelectorAll('[data-step]'))e.disabled=+e.dataset.step>0?travel>=limit:travel===0
 $('homeTip').disabled=!travel
 $('advance').setAttribute('aria-valuetext',$('depthval').textContent)
 draw()
}
$('advance').oninput=e=>setTravel(+e.target.value/10)
$('homeTip').onclick=()=>setTravel(0)
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>setTravel(travel+Number(b.dataset.step)))
document.addEventListener('keydown',e=>{
 if(lesson92||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='KeyW'||e.code==='KeyS'){e.preventDefault();setTravel(travel+(e.code==='KeyW'?1:-1)*(e.shiftKey?5:precision?.1:1))}
})
const origin=()=>center().add(V(P.trans,P.shift,0)),rotation=()=>new T.Quaternion().setFromEuler(new T.Euler(-P.pitch*rad,P.yaw*rad,P.roll*rad,'YXZ'))
function projector(){
 let q=rotation(),o=origin(),X=V(1,0,0).applyQuaternion(q),Y=V(0,1,0).applyQuaternion(q),Z=V(0,0,1).applyQuaternion(q)
 function project(x,y,z){
 x-=o.x;y-=o.y;z-=o.z
 let h=x*Z.x+y*Z.y+z*Z.z,k=size/P.field*605/Math.max(100,605+h)
 return [size/2+(x*X.x+y*X.y+z*X.z)*k,size/2-(x*Y.x+y*Y.y+z*Y.z)*k,h]
 }
 return {project,X,Y,Z}
}
// Integrate signed entry and exit depths through closed bone surfaces.
// Oblique surface intersections add a denser cortical rim.
function expose(project,detector=bc,inverted=reverse){
 const n=size,depth=new Float32Array(n*n),rim=new Float32Array(n*n),im=detector.createImageData(n,n)
 for(const {p,f} of models){
 let v=[]
 for(let i=0;i<p.length;i+=3)v.push(project(p[i],p[i+1],p[i+2]))
 for(let i=0;i<f.length;i+=3){
 let [x,y,z]=v[f[i]],[bx,by,bz]=v[f[i+1]],[cx,cy,cz]=v[f[i+2]]
 let x0=Math.max(0,Math.ceil(Math.min(x,bx,cx))),x1=Math.min(n-1,Math.floor(Math.max(x,bx,cx))),
 y0=Math.max(0,Math.ceil(Math.min(y,by,cy))),y1=Math.min(n-1,Math.floor(Math.max(y,by,cy)))
 if(x1<x0||y1<y0)continue
 bx-=x;by-=y;bz-=z;cx-=x;cy-=y;cz-=z
 let det=bx*cy-by*cx;if(Math.abs(det)<.0001)continue
 let sign=Math.sign(det),u=cy/det,w=-by/det,dx=u*bz+w*cz,dy=(-cx*bz+bx*cz)/det
 let wall=Math.min(8,Math.hypot(1,dx*n/P.field,dy*n/P.field))
 for(let r=y0;r<=y1;r++){
 let a=((x0-x)*cy-(r-y)*cx)/det,b=((r-y)*bx-(x0-x)*by)/det
 for(let l=x0,k=r*n+x0;l<=x1;l++,k++,a+=u,b+=w)if(a>=0&&b>=0&&a+b<=1){depth[k]+=sign*(z+a*bz+b*cz);rim[k]+=wall}
 }
 }
 }
 // Detector response with a low-frequency gain field and fine detector noise.
 const shadow=bodyShadow91(project)
 let seed=53
 for(let i=0;i<depth.length;i++){
 let x=i%n/n-.5,y=Math.floor(i/n)/n-.5,rr=x*x+y*y
 seed=(1664525*seed+1013904223)>>>0
 let noise=seed/4294967296-.5
 let val=213-rr*147+noise*15-158*(1-Math.exp(-Math.abs(depth[i])/61-rim[i]*.05))
 val+=shadow(x+.5,y+.5)+3*Math.sin(13*x+2*Math.sin(7*y))+2*Math.sin(23*y-6*x)
 let g=rr>.242?9:inverted?255-val:val
 im.data.set([g*.95,g,g*1.015,255],i*4)
 }
  detector.putImageData(im,0,0)
}
function draw(){
 if(queued)return
 queued=true;requestAnimationFrame(render)
}
function render(filmOnly=false){
 queued=false
 const {project}=projector(),key=[P.yaw,P.pitch,P.roll,P.trans,P.shift,P.field,level,mode,reverse,...center().toArray()].join()
 if(prev!==key){expose(project);prev=key}
 ctx.drawImage(base,0,0)
 $('ghost').classList.toggle('on',transparent&&ghost91)
 $('atlas').classList.toggle('on',transparent&&anatomy91)
 $('subtract').disabled=!cloud
 ctx.save();ctx.beginPath();ctx.arc(290,290,285,0,7);ctx.clip()
 ctx.lineCap='round';ctx.lineJoin='round'
 if(subtract91&&cloud){ctx.fillStyle=reverse?'#202328':'#d8dbdc';ctx.fillRect(0,0,size,size)}
 evolve();inkFilm(project)
 if(!exam93)drawDepth()
 if(!hidden&&surfaceOK&&!(subtract91&&cloud)){
 let [x,y]=project(...point().toArray()),[a,b]=project(...point().addScaledVector(shaft(),150).toArray())
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=reverse?'#fff':'#161518';ctx.lineWidth=Math.max(2,1.25*size/P.field);ctx.stroke()
 ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.lineWidth=1.7;ctx.strokeStyle=travel===limit&&contact?'#ff613f':'#eea33d';ctx.stroke()
 let [ex,ey]=project(...entry.toArray())
 ctx.fillStyle='#66fce3';ctx.fillRect(ex-3,ey-3,6,6)
 }
 if(lesson92)mark92(project)
 ctx.restore()
 ctx.font='16px monospace';ctx.fillStyle='#9bddd2'
 ctx.fillText('PC / SIM',14,24);ctx.fillText(P.roll+'°',520,24)
 if(shown&&snapshot)ctx.drawImage(snapshot.img,0,0)
 $('fastSide').textContent=Math.abs(P.yaw)===90?'Прямая':'Боковая'
 if(lesson92&&filmOnly!==true)readouts92()
 $('degrees').textContent=P.yaw+'° / '+P.pitch+'°'
 $('info').textContent=shown?'Снимок · '+snapshot.label:'Дуга '+P.yaw+'°   /   Наклон '+P.pitch+'°'
 $('state').textContent=P.fill?P.fill+'%':'Готов'
 if(!exam93&&!lesson92&&snapshot&&snapshot.axis.angleTo(projector().Z)>rad*15&&snapshot.axis.angleTo(projector().Z)<rad*165&&shown){
 $('quest').textContent='Сравнение выполнено. Разные проекции помогают увидеть смещение по глубине. Это не оценка положения иглы.'
 $('finish').hidden=parent===window
 }
 if(filmOnly!==true)world?.update()
}
function clearFlow(){subtract91=false;$('subtract').classList.remove('on');$('track91').textContent='';shown=false;$('compare').textContent='Сравнить';cancelAnimationFrame(flowId);deposit=null;cloud=null;P.fill=0;sliders.fill.el.disabled=true;lockFlow(false);setTravel(travel)}
function reset(){
 ghost91=false;anatomy91=false;
 cancelAnimationFrame(flowId);running=false;cloud=null;deposit=null
 if(world){if(transparent)$('see').click();$('back').click()}
 for(let k in sliders)P[k]=sliders[k].start
 P.x=side*[45,30,52][mode];P.a=side*[18,10,18][mode];P.field=mode===2?285:234
 hidden=false;reverse=false;shown=false;snapshot=null;$('compare').disabled=true;$('compare').textContent='Сравнить';$('finish').hidden=true
 $('quest').textContent='Сохраните кадр, измените проекцию и сравните положение кончика иглы.'
 $('hide').textContent='Скрыть';$('invert').classList.remove('on');$('levels').hidden=mode===2;$('levels').style.display=mode===2?'none':'flex'
 $('level').textContent=(mode===2?'КПС':names[level])+' · '+(side===1?'слева':'справа')
 select('.modes button',mode);select('#levels button',level);$('right').classList.toggle('on',side<0);$('left').classList.toggle('on',side>0)
 align();tool(false);clearFlow()
}
function tool(b){moveTip=b;$('arc').classList.toggle('on',!b);$('tip').classList.toggle('on',b);$('hint').textContent=b?'Перетащите точку на прямой проекции. Глубина сбросится до нуля.':'Потяните по снимку для поворота. Чтобы видеть ход иглы, выберите «Боковая».'}
names.forEach((s,i)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>{level=i;reset()};$('levels').append(b)})
document.querySelectorAll('.modes button').forEach((e,i)=>e.onclick=()=>{mode=i;reset()})
document.querySelectorAll('.presets button').forEach((e,i)=>e.onclick=()=>{tool(false);P.yaw=[0,35,90][i]*-side;P.pitch=P.roll=0;shown=false;$('compare').textContent='Сравнить';draw()})
$('arc').onclick=()=>tool(false);$('tip').onclick=()=>{tool(true);P.yaw=P.pitch=P.roll=0;shown=false;$('compare').textContent='Сравнить';hidden=false;$('hide').textContent='Скрыть'}
$('hide').onclick=()=>{hidden=!hidden;$('hide').textContent=hidden?'Показать':'Скрыть';draw()}
$('right').onclick=()=>{side=-1;reset()};$('left').onclick=()=>{side=1;reset()}
$('clean').onclick=clearFlow;$('reset').onclick=reset
$('invert').onclick=()=>{reverse=!reverse;$('invert').classList.toggle('on',reverse);draw()}
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('inject').onclick=()=>beginFlow()
$('pauseFlow').onclick=()=>running?pauseFlow():runFlow()
$('speed').onchange=()=>{if(running){pauseFlow();runFlow()}}
$('hold').onclick=()=>{
 shown=false;render();let img=document.createElement('canvas');img.width=img.height=size;img.getContext('2d').drawImage(film,0,0)
 snapshot={img,axis:projector().Z,label:P.yaw+'° / '+P.pitch+'°'};$('compare').disabled=false;$('compare').textContent='Сравнить';$('quest').textContent='Измените направление дуги, затем нажмите «Сравнить».'
}
$('compare').onclick=()=>{shown=!shown;$('compare').textContent=shown?'Текущий кадр':'Сравнить';draw()}
$('finish').onclick=()=>parent.postMessage('projected-ok',location.protocol==='file:'||location.origin==='null'?'*':location.origin)
function drag(el,fn){
 let last;el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]}
 el.onpointermove=e=>{if(!last)return;let [x,y]=last;last=[e.clientX,e.clientY];fn(last[0]-x,last[1]-y,e)}
 el.onlostpointercapture=()=>last=null
}
drag(film,(dx,dy,e)=>{
 if(lesson92||shown)return
 if(moveTip){
 let b=film.getBoundingClientRect(),{X,Y,Z}=projector(),h=entry.clone().sub(origin()).dot(Z),k=P.field*(605+h)/605/b.width
 let v=origin().addScaledVector(Z,h).addScaledVector(X,(e.clientX-b.x-b.width/2)*k).addScaledVector(Y,(b.y+b.height/2-e.clientY)*k).sub(center())
 P.x=v.x;P.y=v.y;align()
 }else{P.yaw+=dx;P.pitch-=dy}
 draw()
})
function operatingRoom(){
 const box=$('scene'),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));box.append(renderer.domElement)
 const room=new T.Scene(),cam=new T.PerspectiveCamera(31,1,5,15000)
 cam.up.set(0,0,1)
 let az=.58,el=.51,radius=3550
 const group=(parent=room)=>{let g=new T.Group();parent.add(g);return g}
 const material=(color,metalness=.12,roughness=.46)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
 const ivory=material(0xe7e5d8),steel=material(0x7a8a91,.61,.25),dark=material(0x1b303b),mint=material(0x3cb6ae),foam=material(0x305965),bone=material(0xf5dfba),skin=material(0xba805f),linen=material(0x317e85,0,.87),cloth=material(0x589ba2,0,.85),amber=material(0xf49732)
 function mesh(g,geo,m,x=0,y=0,z=0){let o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
 function block(g,m,x,y,z,w,l,h){return mesh(g,new T.BoxGeometry(w,l,h),m,x,y,z)}
 function oval(g,m,x,y,z,w,l,h){let o=mesh(g,new T.SphereGeometry(1,32,20),m,x,y,z);o.scale.set(w,l,h);return o}
 function tube(g,m,p,q,r,r2=r){let a=V(...p),b=V(...q),o=mesh(g,new T.CylinderGeometry(r2,r,a.distanceTo(b),32),m,...a.clone().lerp(b,.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());return o}
 function rod(g,m,x,y,z,z2,r){return tube(g,m,[x,y,z],[x,y,z2],r)}
 const showTissue=addTissue91(room,bone)
 const patient=group(),spine=group(),arm=group(),needle=group(),ink=group()
 for(const {p,f} of models){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setIndex(new T.BufferAttribute(f,1));geo.computeVertexNormals()
 mesh(spine,geo,bone)
 }
 room.add(new T.AmbientLight(0xddeafe,1.38))
 for(let [x,y,z,c,k] of [[550,450,1100,0xffe7c4,2.2],[-900,-450,450,0x98dbff,1.75],[0,300,-200,0x6e94a4,.3]]){
 let l=new T.DirectionalLight(c,k);l.position.set(x,y,z);room.add(l)
 }
 const floor=new T.GridHelper(7200,24,0x4a6164,0x415456);floor.rotation.x=rad*90;floor.position.z=-921;room.add(floor)
 block(room,dark,0,-120,-196,516,2070,62);block(room,foam,0,-120,-157,506,2060,24)
 for(let j of [-1,1]){
 block(room,steel,j*259,-120,-187,9,1950,18)
 for(let y of [-940,-865,-410,265,660,780])block(room,ivory,j*265,y,-184,16,32,37)
 }
 block(room,ivory,0,-745,-493,283,275,566);block(room,steel,0,-745,-344,298,294,188)
 block(room,dark,0,-745,-870,544,790,97);block(room,ivory,0,-745,-800,482,705,87)
 for(let x of [-205,205])for(let y of [-1050,-445])oval(room,dark,x,y,-898,58,38,37)
 // Headrest, face directed down, surgical cap, bolsters, arm supports.
 oval(patient,foam,0,610,-134,130,151,36)
 for(const [v,f] of bodyParts){
 let geo=new T.BufferGeometry(),p=Float32Array.from(unpack(v,Int16Array),x=>x/10),colors=[]
 for(let k=0;k<p.length;k+=3){
 let x=p[k],y=p[k+1],z=p[k+2]
 let c=y>488&&z<4?skin:y>488?cloth:Math.abs(x)<100&&y<123&&y>-172&&z>31?skin:linen
 colors.push(...c.color.toArray())
 }
 geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(new T.BufferAttribute(unpack(f,Uint16Array),1));geo.computeVertexNormals()
 mesh(patient,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}))
 }
 oval(patient,cloth,0,634,30,97,121,88)
 for(let j of [-1,1]){
 oval(patient,linen,j*83,-493,-42,88,492,85);oval(patient,foam,j*79,-900,-32,49,126,82)
 }
 function drape(start,end,width,height,mat){
 let geo=new T.PlaneGeometry(1,1,64,90),a=geo.attributes.position
 for(let i=0;i<a.count;i++){
 let u=a.getX(i)*2,t=a.getY(i)+.5,y=start+(end-start)*t,x=width*u
 let z=height-125*u*u-170*Math.pow(Math.abs(u),8)+5*Math.sin(x*.074+y*.021)+2*Math.cos(x*.14+y*.013)+6*Math.sin(y*.039)
 if(start<0){z-=Math.max(0,(-y-215)*.14);z-=Math.max(0,1-Math.abs(u)*3)*30*(1-t)}
 a.setXYZ(i,x,y,z)
 }
 geo.computeVertexNormals();mesh(patient,geo,mat)
 }
 drape(141,451,270,127,cloth);drape(-1020,-191,267,145,linen)
 
 // Mechanical orbit centred on the field. Source and detector share this transform with the film.
 function rail(r,thick,m){
 const pts=[]
 for(let i=0;i<=90;i++){let a=(12+i*156/90)*rad;pts.push(V(-Math.sin(a)*r,0,Math.cos(a)*r))}
 mesh(arm,new T.TubeGeometry(new T.CatmullRomCurve3(pts),100,thick,12,false),m)
 }
 rail(603,51,ivory);rail(554,7,steel);rail(651,6,mint)
 for(let j of [-1,1]){
 block(arm,ivory,-54,0,j*585,215,147,94)
 rod(arm,steel,0,0,j*532,j*490,80)
 }
 rod(arm,ivory,0,0,492,387,165);rod(arm,dark,0,0,387,373,159);rod(arm,mint,0,0,423,432,166)
 rod(arm,dark,0,0,-566,-470,97);rod(arm,ivory,0,0,-575,-501,111);rod(arm,steel,0,0,-473,-443,72)
 block(arm,steel,-634,0,0,152,150,194);tube(arm,dark,[-610,-90,0],[-610,90,0],84)
 block(room,ivory,-899,0,-445,222,251,800);block(room,dark,-899,0,-820,477,680,123)
 block(room,steel,-899,0,-30,170,180,284);block(room,ivory,-802,0,0,334,190,142)
 const link=tube(room,steel,[0,0,0],[0,1,0],55)
 for(let y of [-250,250])for(let x of [-1047,-754])oval(room,dark,x,y,-882,41,47,40)
 rod(needle,steel,0,0,0,150,.7);for(let z=10;z<150;z+=10)rod(needle,dark,0,0,z,z+(z%50===0?3:1),.75);rod(needle,amber,0,0,149,171,6);rod(needle,ivory,0,0,171,208,8);rod(needle,mint,0,0,208,216,9)
 oval(needle,amber,0,0,0,1.1,1.1,1.1)
 const inkMat=new T.PointsMaterial({color:0xffac45,size:1.4,transparent:true,opacity:.36,depthWrite:false})
 const particles=new T.Points(new T.BufferGeometry(),inkMat)
 ink.add(particles)
 let oldD,oldF
 function update(){
 arm.position.copy(origin());arm.quaternion.copy(rotation())
 const a=V(-823,0,0),b=V(-634,0,0).applyQuaternion(arm.quaternion).add(arm.position)
 link.position.copy(a).lerp(b,.5);link.scale.y=a.distanceTo(b);link.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
 needle.position.copy(point());needle.quaternion.setFromUnitVectors(V(0,0,1),shaft());needle.visible=!hidden&&surfaceOK
 patient.visible=!transparent
 showTissue()
 arm.visible=!(transparent&&anatomy91)
 if(oldD!==deposit||oldF!==P.fill){
  particles.visible=!!cloud&&!!P.fill
  if(oldD!==deposit){
   particles.geometry.dispose()
   particles.geometry=new T.BufferGeometry()
   if(cloud)particles.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(cloud.coords.length),3))
   particles.frustumCulled=false
  }
  if(cloud){
   let a=particles.geometry.attributes.position,n=0
   for(let j=0;j<cloud.birth.length;j++)if(cloud.birth[j]<=P.fill)a.setXYZ(n++,cloud.coords[3*j],cloud.coords[3*j+1],cloud.coords[3*j+2])
   a.needsUpdate=true;particles.geometry.setDrawRange(0,n)
  }
  oldD=deposit;oldF=P.fill
 }
 let target=radius<380&&!anatomy91?point():radius<1400?center():V(-100,-98,-84)
 cam.position.copy(target).addScaledVector(V(Math.cos(az)*Math.cos(el),Math.sin(az)*Math.cos(el),Math.sin(el)),radius);cam.lookAt(target)
 renderer.render(room,cam)
 }
 drag(renderer.domElement,(dx,dy)=>{az-=dx*.012;el=Math.max(-1.4,Math.min(1.53,el+dy*.012));update()})
 box.onwheel=e=>{e.preventDefault();radius=Math.max(145,Math.min(6000,radius*Math.exp(e.deltaY*.001)));update()}
 $('atlas').onclick=()=>{transparent=true;anatomy91=true;ghost91=true;az=side<0?2.65:.49;el=.65;radius=330;$('see').classList.add('on');draw()}
 $('see').onclick=()=>{anatomy91=false;transparent=!transparent;$('see').classList.toggle('on',transparent);draw()}
 $('closeup').onclick=()=>{anatomy91=false;radius=695;az=.59;el=.74;update()}
 $('macro').onclick=()=>{anatomy91=false;radius=174;az=side<0?2.88:.26;el=.55;if(!transparent)$('see').click();update()}
 $('back').onclick=()=>{anatomy91=false;radius=3550;az=.58;el=.51;update()}
 new ResizeObserver(()=>{cam.aspect=box.clientWidth/box.clientHeight;cam.updateProjectionMatrix();renderer.setSize(box.clientWidth,box.clientHeight);update()}).observe(box)
 return {update}
}
function boot09(){
try{world=operatingRoom()}catch(e){console.error(e);$('fail').hidden=false;for(let id of ['back','closeup','see','macro','atlas','ghost'])$(id).disabled=true}
reset()

}
