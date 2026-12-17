'use strict'
// A longitudinal cut through the actual needle axis. Coordinates in millimetres.
const cut=$('cut'),slice=cut.getContext('2d'),plate=document.createElement('canvas')
plate.width=cut.width;plate.height=cut.height
const cutX=d=>70+4*d
let cutDirty=true,exitSkin=false,precision=false
function depthSlice(){
 const pen=plate.getContext('2d'),axis=shaft().negate(),normal=V().crossVectors(axis,V(0,1,0)).normalize(),up=V().crossVectors(normal,axis)
 pen.fillStyle='#0a141a';pen.fillRect(0,0,720,190)
 function section(meshes,fill,stroke){
  for(const {p,f} of meshes){
   const projections=[],lines=[]
   for(let i=0;i<p.length;i+=3){
    let v=V().fromArray(p,i).sub(entry)
    projections.push([cutX(v.dot(axis)),94-4*v.dot(up),v.dot(normal)])
   }
   for(let i=0;i<f.length;i+=3){
    let edges=[]
    for(let j=0;j<3;j++){
     let a=projections[f[i+j]],b=projections[f[i+(j+1)%3]]
     if((a[2]>0)===(b[2]>0))continue
     let t=a[2]/(a[2]-b[2])
     edges.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
    }
    if(edges.length===2)lines.push(edges)
   }
   // Even-odd scanline fill keeps foramina open.
   pen.fillStyle=fill
   for(let y=0;y<190;y++){
    let xs=[]
    for(let [a,b] of lines)if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))
    xs.sort((a,b)=>a-b)
    for(let j=1;j<xs.length;j+=2)pen.fillRect(xs[j-1],y,xs[j]-xs[j-1],1)
   }
   pen.strokeStyle=stroke;pen.lineWidth=2.4;pen.beginPath()
   for(let [a,b] of lines){pen.moveTo(...a);pen.lineTo(...b)}
   pen.stroke()
  }
 }
 if(surfaceOK){section(surfaces,'#314046','#75d6c9');for(let tag of order91)if(enabled91.has(tag)){
   let c=palette[tag][1];section(tissue.filter(m=>m.tag===tag),c+'66',c)
  }
  section(models,'#817a67','#f2d2a0')}
 pen.font='17px monospace';pen.textAlign='center'
 for(let d=0;d<=150;d+=5){
  const x=cutX(d),major=d%25===0
  pen.fillStyle=major?'#c6e0d329':'#c6e0d310';pen.fillRect(x,0,1,190)
  pen.fillStyle='#d5e5df';pen.fillRect(x,major?150:157,1.5,major?12:5)
  if(major)pen.fillText(d,x,182)
 }
 pen.fillStyle='#7ce3d4';pen.fillText('КОЖА',70,24)
 pen.fillStyle='#ffc887';if(contact)pen.fillText(contact,Math.max(163,cutX(limit)),24)
 cutDirty=false
}
function drawDepth(){
 if(cutDirty)depthSlice()
 const c=slice,x=cutX(travel)
 c.drawImage(plate,0,0)
 if(!surfaceOK)return
 c.save()
 c.setLineDash([6,6]);c.strokeStyle='#d1ebdc90';c.lineWidth=1.6;c.beginPath();c.moveTo(70,94);c.lineTo(cutX(limit),94);c.stroke();c.setLineDash([])
 if(contact||exitSkin){c.fillStyle='#ffbf71';c.fillRect(cutX(limit)-1,61,2,63)}
 if(deposit){
  let axis=shaft().negate(),normal=V().crossVectors(axis,V(0,1,0)).normalize(),up=V().crossVectors(normal,axis)
  let packet=V();c.fillStyle='rgba(120,191,255,.17)'
  for(let i=0;i<cloud.birth.length;i++){
   if(cloud.birth[i]>P.fill)continue
   packet.fromArray(cloud.coords,i*3).sub(entry)
   if(Math.abs(packet.dot(normal))<.85)c.fillRect(cutX(packet.dot(axis))-1.5,92.5-4*packet.dot(up),3,3)
  }
  let diff=deposit.clone().sub(entry),d=-diff.dot(shaft())
  if(diff.addScaledVector(shaft(),d).length()<.01){c.fillStyle='#a6c7ff';c.fillRect(cutX(d)-2,114,4,22)}
 }
 if(!hidden){
  c.fillStyle='#172027';c.fillRect(0,89,x,10);c.fillStyle='#ecf2ed';c.beginPath();c.moveTo(0,91);c.lineTo(x-9,91);c.lineTo(x,97);c.lineTo(0,97);c.fill()
  c.beginPath();c.arc(x,94,11,0,Math.PI*2);c.lineWidth=3;c.strokeStyle=contact&&travel===limit?'#ff774c':'#ffbc58';c.stroke()
 }
 c.restore()
}
let grip
cut.onpointerdown=e=>{
 if(!surfaceOK||running)return
 cut.setPointerCapture(e.pointerId)
 grip=[e.clientX,travel]
}
cut.onpointermove=e=>{
 if(!grip||running)return
 let delta=(e.clientX-grip[0])*180/cut.getBoundingClientRect().width
 setTravel(Math.round((grip[1]+delta*(precision?.1:1))*10)/10)
}
cut.onlostpointercapture=()=>grip=null
$('fine').onclick=()=>{
 precision=!precision
 $('fine').classList.toggle('on',precision)
 $('fine').textContent=precision?'Точно ×0,1':'Точный ход'
}
