'use strict'
// Atlas geometry is in the same coordinate frame as bones.js, quantised at 1/40 mm.
// The colours are instructional overlays, never an input to radiographic attenuation.
const palette={
 disc:['Диски','#72ccd5',.89,1],
 roots:['Корешки','#ffd070',1,2],
 capsule:['Капсулы','#f394a4',.48,3],
 epidural:['Эпидуральное пространство','#57e6af',.27,4],
 dura:['Дуральный мешок','#9690e0',.42,5],
 sheath:['Вдоль корешка','#ffc768',.12,6]
}
const enabled91=new Set(['disc','roots','capsule','epidural','dura'])
const tissue=tissueData.map(([tag,name,v,f])=>({tag,name,p:Float32Array.from(unpack(v,Int16Array),x=>x/40),f:unpack(f,Uint16Array)}))
function closedTube(path,radius,tag,name){
 let geo=new T.TubeGeometry(path,36,radius,12,false),p=geo.attributes.position.array,f=Array.from(geo.index.array)
 for(let j=1;j<11;j++)f.push(0,j,j+1,468,469+j,468+j)
 tissue.push({p,f:new Uint16Array(f),name,tag})
}
rootPaths.forEach((line,i)=>{
 const name='L'+(3+i%3)+(i<3?' пр.':' лев.'),curve=new T.CatmullRomCurve3(line.map(v=>V(...v)))
 closedTube(curve,1.25,'roots',name)
 closedTube(curve,3.5,'sheath',name)
})
// S1 centreline follows the first paired sacral branches of the atlas.
for(let s of [-1,1]){
 const path=new T.CatmullRomCurve3([[1.65,-44.3,22.1],[6.7,-49.9,26.3],[11.5,-53.3,28.5],[17.9,-55.5,29.4],[20,-56.4,30.2],[21.5,-58.4,26.4],[20,-63,18.7],[20.5,-67,13.5]].map(([x,y,z])=>V(s*x,y,z)))
 for(let [r,t] of [[1.25,'roots'],[3.5,'sheath']])closedTube(path,r,t,'S1'+(s<0?' пр.':' лев.'))
}
const order91=['epidural','sheath','capsule','disc','dura','roots']
const volumes=tissue.filter(m=>m.name!=='Конский хвост').sort((a,b)=>order91.indexOf(a.tag)-order91.indexOf(b.tag))
for(const m of volumes){
 m.box=new T.Box3().setFromArray(m.p)
}
// Scan the closed envelopes in depth. Each column uses paired crossings, never a
// bounding-box classification. Rendering toggles deliberately do not affect physics.
function tissueGrid(src,n,step,meshes=volumes){
 const out=new Uint8Array(n*n*n),h=(n-1)/2,ds=h*step
 const origin=src.clone().addScalar(-ds).add(V(.000031,.000017,0)),end=origin.clone().addScalar(ds*2)
 for(const {tag,p,f,box} of meshes){
  if(box.max.x<origin.x||box.min.x>end.x||box.max.y<origin.y||box.min.y>end.y||box.max.z<origin.z||box.min.z>end.z)continue
  const points=[],columns=new Map()
  for(let i=0;i<p.length;i+=3)points.push(V().fromArray(p,i).sub(origin).multiplyScalar(1/step))
  for(let i=0;i<f.length;i+=3){
   let a=points[f[i]],b=points[f[i+1]],c=points[f[i+2]]
   let x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(n-1,Math.floor(Math.max(a.x,b.x,c.x)))
   let y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(n-1,Math.floor(Math.max(a.y,b.y,c.y)))
   if(x1<x0||y1<y0)continue
   let bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,d=bx*cy-by*cx
   if(Math.abs(d)<1e-9)continue
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    let u=((x-a.x)*cy-(y-a.y)*cx)/d,v=((y-a.y)*bx-(x-a.x)*by)/d
    if(u<0||v<0||u+v>1)continue
    let k=x+n*y
    if(!columns.has(k))columns.set(k,[])
    columns.get(k).push(a.z+u*(b.z-a.z)+v*(c.z-a.z))
   }
  }
  for(let [k,values] of columns){
   values.sort((a,b)=>a-b)
   for(let j=1;j<values.length;j+=2){
    let hi=Math.min(n-1,Math.floor(values[j]))
    for(let z=Math.max(0,Math.ceil(values[j-1]));z<=hi;z++)out[k+z*n*n]=palette[tag][3]
   }
  }
 }
 return out
}
const regionNames=['вне выделенных областей','диск','корешок','область капсулы','эпидуральная область','дуральный мешок','около корешка']
const blocked91=v=>v===1||v===2||v===5
// Cache the first protected mesh intersection while the needle axis is fixed.
const protected100=volumes.filter(m=>blocked91(palette[m.tag][3])).map(m=>({...m,name:regionNames[palette[m.tag][3]]+' · '+m.name}))
let obstacle100
const crossing100=()=>obstacle100&&travel>=obstacle100.d
let region91=0,ghost91=false,anatomy91=false
function probe91(){
 region91=surfaceOK&&travel?tissueGrid(point(),1,1)[0]:0
 $('probe').textContent=travel?'Слой у кончика · '+regionNames[region91]:'Исходное положение · кожа'
 $('probe').classList.toggle('caution',blocked91(region91))
 if(crossing100()){$('probe').classList.add('caution');$('probe').textContent='Пересечение по ходу иглы · '+obstacle100.name}
 else if(blocked91(region91))$('probe').textContent+=' · перенос не моделируется'
}
function addTissue91(room,bone){
 const layers=[]
 for(let {tag,name,p,f} of tissue){
  if(tag==='sheath')continue
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(f,1));g.computeVertexNormals()
  let [,color,opacity]=palette[tag]
  let m=new T.MeshStandardMaterial({color,transparent:opacity<1,opacity,side:T.DoubleSide,depthWrite:opacity===1,roughness:.57})
  let item=new T.Mesh(g,m)
  item.renderOrder=tag==='roots'?3:2;room.add(item);layers.push({item,tag})
 }
 return ()=>{
  let faded=transparent&&ghost91
  if(bone.transparent!==faded){
   bone.transparent=faded;bone.opacity=faded?.16:1;bone.depthWrite=!faded;bone.needsUpdate=true
  }
  for(let {item,tag} of layers)item.visible=transparent&&enabled91.has(tag)
 }
}
function setup91(){
 for(let [tag,[name,color]] of Object.entries(palette)){
  if(tag==='sheath')continue
  let b=document.createElement('button')
  b.innerHTML='<i style="background:'+color+'"></i>'+name
  b.className='on';b.setAttribute('aria-pressed','true')
  b.onclick=()=>{
   let on=!enabled91.has(tag)
   if(on)enabled91.add(tag);else enabled91.delete(tag)
   b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));cutDirty=true
   if(!transparent&&world)$('atlas').click()
   draw()
  }
  $('layers').append(b)
 }
 $('ghost').onclick=()=>{
  if(!transparent)$('atlas').click()
  else ghost91=!ghost91
  draw()
 }

 let url
 $('file91').onchange=e=>{
  let file=e.target.files[0]
  if(!file)return
  if(url)URL.revokeObjectURL(url)
  url=URL.createObjectURL(file);$('example91').src=url;$('example91').hidden=false
 }
 $('clearRef').onclick=()=>{URL.revokeObjectURL(url);$('example91').hidden=true;$('example91').removeAttribute('src');$('file91').value=''}
}
let subtract91=false
$('subtract').onclick=()=>{
 subtract91=!subtract91;shown=false;$('compare').textContent='Сравнить'
 $('subtract').classList.toggle('on',subtract91);draw()
}
$('reference').onclick=()=>{
 if(running)pauseFlow()
 $('copy91').getContext('2d').drawImage(film,0,0)
 $('refDialog').showModal()
}
// Freeze one simulation instant and restore the working camera and film.
$('pair').onclick=()=>{
 if(running)pauseFlow()
 const angles=[P.yaw,P.pitch,P.roll],wasShown=shown
 shown=false
 try{
  P.pitch=P.roll=0
  for(let [id,yaw] of [['front91',0],['side91',90]]){
   P.yaw=yaw;render(true)
   $(id).getContext('2d').drawImage(film,0,0)
  }
 }finally{
  ;[P.yaw,P.pitch,P.roll]=angles;shown=wasShown;render()
 }
 $('phase91').textContent='Глубина по оси · '+$('depthval').textContent+' / Фаза · '+P.fill+'%'
 $('two91').showModal()
}
// Low-frequency attenuation from the exterior envelope in detector space.
// The soft-tissue term is relative, without CT numbers or dose calibration.
function bodyShadow91(project){
 const width=40,len=width*width,lo=new Float32Array(len).fill(Infinity),hi=new Float32Array(len).fill(-Infinity)
 for(let {p} of surfaces){
  for(let i=0;i<p.length;i+=3){
   let [x,y,z]=project(p[i],p[i+1],p[i+2])
   x=Math.floor(x/size*width);y=Math.floor(y/size*width)
   if(x<0||x>=width||y<0||y>=width)continue
   let k=x+y*width;lo[k]=Math.min(lo[k],z);hi[k]=Math.max(hi[k],z)
  }
 }
 let t=new Float32Array(len),sum=0
 for(let j=0;j<len;j++){
  let x=j%width,y=Math.floor(j/width),a=Infinity,b=-Infinity
  for(let r=Math.max(0,y-2);r<=Math.min(width-1,y+2);r++)for(let u=Math.max(0,x-2);u<=Math.min(width-1,x+2);u++){
   a=Math.min(a,lo[r*width+u]);b=Math.max(b,hi[r*width+u])
  }
  t[j]=Math.max(0,Math.min(410,b-a));sum+=t[j]
 }
 for(let pass=0;pass<5;pass++){
  let old=t.slice()
  for(let j=0;j<len;j++){
   let a=j%width!==0?j-1:j,b=j%width<width-1?j+1:j
   t[j]=(old[a]+old[b]+(old[j-width]??old[j])+(old[j+width]??old[j])+4*old[j])/8
  }
 }
 return (u,v)=>{
  let x=u*(width-1),y=v*(width-1),i=Math.floor(x),j=Math.floor(y),k=i+j*width
  x-=i;y-=j
  let thickness=(t[k]*(1-x)+t[k+1]*x)*(1-y)+(t[k+width]*(1-x)+t[k+width+1]*x)*y
  return Math.min(19,Math.max(-19,(sum/len-thickness)*.16))
 }
}
