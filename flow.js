'use strict'
// Small local lattice centred at the tip. No patient-specific soft-tissue data.
const N=101,H=50,cell=.65,NN=N*N,mid=H*(1+N+NN)
let running=false,cloud=null,elapsed=0,started=0
// Voxelise intersecting triangles conservatively, including oblique cortical surfaces.
// A surface cell is excluded from transport; diffusion uses face neighbours only.
function lattice(src){
 const wall=new Uint8Array(N*NN),box=new T.Box3(),tri=new T.Triangle()
 const lo=v=>Math.max(0,Math.ceil(v-.5)),hi=v=>Math.min(N-1,Math.floor(v+.5))
 for(let {p,f} of [...models,...surfaces]){
  const xyz=[]
  for(let j=0;j<p.length;j+=3)xyz.push(V().fromArray(p,j).sub(src).multiplyScalar(1/cell).addScalar(H))
  for(let j=0;j<f.length;j+=3){
   let a=xyz[f[j]],b=xyz[f[j+1]],c=xyz[f[j+2]]
   let x0=lo(Math.min(a.x,b.x,c.x)),x1=hi(Math.max(a.x,b.x,c.x))
   if(x1<x0)continue
   let y0=lo(Math.min(a.y,b.y,c.y)),y1=hi(Math.max(a.y,b.y,c.y))
   if(y1<y0)continue
   let z0=lo(Math.min(a.z,b.z,c.z)),z1=hi(Math.max(a.z,b.z,c.z))
   if(z1<z0)continue
   tri.a=a;tri.b=b;tri.c=c
   for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    let k=x+y*N+z*NN
    if(wall[k])continue
    box.min.set(x-.5,y-.5,z-.5);box.max.set(x+.5,y+.5,z+.5)
    if(box.intersectsTriangle(tri))wall[k]=1
   }
  }
 }
 return wall
}
function spread(src){
 const wall=lattice(src),axis=shaft(),zones=tissueGrid(src,N,cell)
 let seed=mid
 // At contact, seed the last open cell on the approach side of the cortex.
 for(let d=.1;wall[seed]&&d<=Math.min(2,travel);d+=.1){
  seed=mid+Math.round(axis.x*d/cell)+N*Math.round(axis.y*d/cell)+NN*Math.round(axis.z*d/cell)
 }
 if(wall[seed]||blocked91(zones[seed])||zones[seed]!==zones[mid]&&(zones[mid]===3||zones[seed]===3))return null
 const steps=[1,-1,N,-N,NN,-NN],neighbours=new Map(),coords=[],birth=[],weight=[]
 let rng=16417
 function random(){rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296}
 // A biased random walk approximates dispersion. Local confinement favours
 // tangential travel close to a wall; remote soft tissue uses the same law in all modes.
 function prepare(k){
  let x=k%N-H,y=Math.floor(k/N)%N-H,z=Math.floor(k/NN)-H
  let dist=8
  for(let n of steps)for(let d=1;d<dist;d++){
   if(wall[k+n*d]){dist=d;break}
  }
  let close=Math.max(0,1-(dist-1)/7)
  let zone=zones[k],joint=zone===3,canal=zone===4,sleeve=zone===6
  // Permeability depends on location, not the procedure button.
  let w=joint?[.52,2.2,1.05]:canal?[1.3,3.8,.48]:sleeve?[3.6,1.45,.65]:[1,1.22,.82]
  if(zone)close=1
  let a=[],sum=0
  for(let j=0;j<6;j++){
   let n=steps[j],i=j>>1,sign=j%2?-1:1,v=[x,y,z][i],t=k+n
   let dest=zones[t]
   if(wall[t]||blocked91(dest)||v*sign>=H-1)continue
   if((joint||dest===3)&&dest!==zone)continue
   let bias=1+(w[i]-1)*close
   let jet=axis.getComponent(i)*sign
   let drift=(v*sign)/Math.max(2,Math.hypot(x,y,z))
   let s=Math.sign(src.x+x*cell)||1
   let plane=sleeve?(s*x-y*.44):canal?y:joint?y-.34*z:y
   let along=sleeve?[s,-.44,0]:canal?[0,1,0]:joint?[0,1,-.34]:[0,.12,0]
   let guide=Math.tanh(plane/4)*along[i]*sign
   let gain=Math.exp(.32*drift-.62*jet*Math.exp(-(x*x+y*y+z*z)/13)+close*.74*guide)
   // A nerve sleeve and the epidural envelope communicate more readily
   // than either does with loose tissue. This is a model parameter.
   let boundary=zone===dest?1:zone&&dest?1.45:zone?.002:.055
   sum+=boundary*bias*gain*(.73+.54*random());a.push([sum,t])
  }
  let value={a,sum,x,y,z,close};neighbours.set(k,value);return value
 }
 const count=[3400,5400,7800][+$('amount').value]
 const paths=new Int8Array(count*3*240),offset=new Uint32Array(count),length=new Uint16Array(count)
 let pos=0
 for(let j=0;j<count;j++){
  let k=seed,age=random(),total=0
  offset[j]=pos
  function rememberCell(){
   paths[pos++]=k%N-H;paths[pos++]=Math.floor(k/N)%N-H;paths[pos++]=Math.floor(k/NN)-H
   length[j]++
  }
  rememberCell()
  let stepsToRun=(7+age*(count/65))*(.62+random()*.65)
  while(total<stepsToRun){
   let {a,sum,close}=neighbours.get(k)||prepare(k)
   if(!sum)break
   let v=random()*sum
   for(let [threshold,t] of a)if(v<=threshold){k=t;break}
   rememberCell();total+=1.94-close*(zones[k]?1.18:.36)
  }
  let {x,y,z}=neighbours.get(k)||prepare(k)
  coords.push(src.x+cell*(x+random()*.62-.31),src.y+cell*(y+random()*.62-.31),src.z+cell*(z+random()*.62-.31))
  birth.push(Math.min(99,Math.max(1,Math.round(86*(1-age)))))
  weight.push(.8+.4*random())
 }
 return {src,zones,paths,offset,length,end:new Float32Array(coords),coords:new Float32Array(coords),birth,weight}
}
function evolve(){
 if(!cloud||!P.fill)return
 const {src,paths,offset,length,birth,coords,end}=cloud
 for(let j=0;j<birth.length;j++){
  if(P.fill<birth[j])continue
  const t=(P.fill-birth[j])/(100-birth[j]),step=t*(length[j]-1)
  let n=Math.floor(step),f=step-n,start=offset[j]+3*n,next=start+(n+1<length[j]?3:0)
  for(let a=0;a<3;a++){
   const origin=src.getComponent(a),last=offset[j]+3*(length[j]-1)+a
   const jitter=end[3*j+a]-origin-cell*paths[last]
   coords[3*j+a]=origin+cell*((1-f)*paths[start+a]+f*paths[next+a])+jitter
  }
 }

}
// Integrate overlapping packets in detector space. Absorption is nonlinear.
const dye=document.createElement('canvas');dye.width=dye.height=290
const dc=dye.getContext('2d'),density=new Float32Array(290*290),pixels=dc.createImageData(290,290)
function inkFilm(project){
 if(!cloud||!P.fill){$('track91').textContent='';return}
 let {coords,birth,weight}=cloud
 density.fill(0);let counts=[0,0,0,0,0,0,0]
 for(let j=0;j<birth.length;j++){
  if(birth[j]>P.fill)continue
  let [x,y,h]=project(coords[j*3],coords[j*3+1],coords[j*3+2])
  const ix=Math.round((coords[3*j]-cloud.src.x)/cell),iy=Math.round((coords[3*j+1]-cloud.src.y)/cell),iz=Math.round((coords[3*j+2]-cloud.src.z)/cell)
  counts[cloud.zones[mid+ix+iy*N+iz*NN]]++
  x/=2;y/=2
  let r=Math.max(.66,290/P.field*605/(605+h)*.58),s=Math.ceil(2.4*r),gain=.034*weight[j]
  for(let l=Math.max(0,Math.floor(y)-s);l<=Math.min(289,y+s);l++)
  for(let m=Math.max(0,Math.floor(x)-s);m<=Math.min(289,x+s);m++){
   let d=((m-x)**2+(l-y)**2)/(2*r*r)
   density[l*290+m]+=gain*Math.exp(-d)
  }
 }
 for(let i=0;i<density.length;i++){
  let b=i*4
  pixels.data[b]=pixels.data[b+1]=pixels.data[b+2]=reverse?249:7
  pixels.data[b+3]=245*(1-Math.exp(-density[i]))
 }
 let label=counts.map((v,i)=>v>0?regionNames[i]:'').filter(Boolean).join(' · ')
 if($('track91').textContent!==label)$('track91').textContent=label
 dc.putImageData(pixels,0,0);ctx.drawImage(dye,0,0,size,size)
}
function lockFlow(b){
 running=b
 $('pauseFlow').disabled=!cloud||P.fill>=100
 $('fastInject').disabled=!b&&(!surfaceOK||crossing100()||blocked91(region91)||travel<1.5||exitSkin&&limit-travel<1)
 $('fastInject').textContent=b?'Пауза':cloud&&P.fill<100?'Продолжить':'Контраст'
 $('pauseFlow').textContent=b?'Пауза':P.fill>=100?'Готово':'Продолжить'
 $('inject').disabled=b||!surfaceOK||crossing100()||blocked91(region91)||travel<1.5||exitSkin&&limit-travel<1
 for(let {el} of Object.values(sliders))if(el.parentElement.id==='needle')el.disabled=b
 $('amount').disabled=b
 $('advance').disabled=b||!surfaceOK
 $('homeTip').disabled=b||!travel
 for(let e of document.querySelectorAll('[data-step]'))e.disabled=b||(+e.dataset.step>0?travel>=limit:travel===0)
 $('tip').disabled=b
}
function pauseFlow(){
 cancelAnimationFrame(flowId);lockFlow(false)
}
function runFlow(){
 tool(false);shown=false;$('compare').textContent='Сравнить'
 started=performance.now();elapsed=P.fill;lockFlow(true)
 function frame(t){
  P.fill=Math.min(100,elapsed+Math.max(0,t-started)/Number($('speed').value))
  draw()
  if(P.fill<100)flowId=requestAnimationFrame(frame);else pauseFlow()
 }
 flowId=requestAnimationFrame(frame)
}
function beginFlow(){
 if(running||$('inject').disabled)return
 let src=point()
 let next=spread(src)
 if(!next){clearFlow();$('note').textContent='У кончика нет доступной области переноса в этой модели.';return}
 deposit=src;cloud=next;P.fill=0
 $('note').textContent='Источник · '+travel.toFixed(1).replace('.',',')+' мм по исходной оси. Синяя метка на разрезе. Новый запуск заменяет след.'
 sliders.fill.el.disabled=false
 runFlow()
}

$('fastInject').onclick=()=>running?pauseFlow():cloud&&P.fill<100?runFlow():beginFlow()
$('fastSide').onclick=()=>{tool(false);document.querySelectorAll('.presets button')[Math.abs(P.yaw)===90?0:2].click()}
