'use strict'
// Reading-room sequences are scripted synthetic cases. They are isolated from
// live needle controls, including the placement exam and the shift score.
const scenarios94=[
 ['Сосудистое','Тонкая извилистая тень быстро уходит от источника, ветвится и вымывается. На последнем кадре она почти незаметна. По этому примеру нельзя определить тип сосуда.'],
 ['Смешанное · сосудистое и эпидуральное','На ранних кадрах видна быстро меняющаяся ветвь. После её вымывания остаётся околокорешковый и эпидуральный след. Поздняя эпидуральная тень не исключает сосудистого распространения.'],
 ['Интратекальное','В прямой проекции виден центральный столб контраста. В профиль проследите плавный градиент плотности внутри контура дурального мешка. Сравните с более тонкой дорсальной полосой в эпидуральном примере.'],
 ['Внутридисковое','На боковой проекции тень удерживается в пределах межпозвонкового диска. В прямой проекции она распространяется поперечно и остаётся локальной.'],
 ['КПС · выход за пределы сустава','Сначала заполняется суставная щель. Затем от её заднего контура отходит дополнительный след в сторону крестца. В этом примере есть и внутрисуставная, и внесуставная части. Выход контраста сам по себе не доказывает промах или клиническое осложнение.'],
 ['Околокорешковое и эпидуральное','Проследите тень вдоль корешка и её переход к эпидуральной области. В этой серии нет быстрого исчезновения отдельной ветви.'],
 ['Дорсальное эпидуральное','В профиль виден узкий неоднородный продольный след в задней части канала. В прямой проекции заполнение асимметрично.'],
 ['КПС · внутрисуставное','Контраст очерчивает неровную суставную щель. В этой модели за её пределами нет отдельного следа. По одному снимку нельзя исключить небольшую утечку.']
]
const refs94=['https://pmc.ncbi.nlm.nih.gov/articles/PMC11571312/','https://pmc.ncbi.nlm.nih.gov/articles/PMC11569795/','https://pmc.ncbi.nlm.nih.gov/articles/PMC7657746/']
let cine94=null,raf94=0
function samples94({id,s,v,pose}){
 const joint=id===4||id===7,tf=[0,1,5].includes(id)
 const idx=pose?pose.i:tf?v%3:joint?5:4
 const [x,y,z,a,b]=library92[idx][s<0?2:3]
 let tip=V(x,y,z),dir=V(Math.tan(a*rad),Math.tan(b*rad),1)
 if(id===2)tip=V(s*2,-5,10)
 if(id===3){tip=V(s*14,-2,-10);dir=V(s*1.3,-.18,1)}
 if(pose){tip=pose.tip.clone();dir=pose.dir.clone()}
 let seed=v+47
 function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const packets=[]
 function put(x,y,z,t,w,life=0){
  packets.push([x,y,z,Math.max(0,t),w,life])
 }
 // Sample the interior of the atlas, with a nonuniform dose field. Times
 // are narrative phases and weights are optical densities, not flow rates.
 function volume(meshes,centre,n,fn){
  const g=tissueGrid(centre,n,1,meshes),h=(n-1)/2
  for(let i=0;i<g.length;i++)if(g[i]){
   const x=centre.x+i%n-h,y=centre.y+Math.floor(i/n)%n-h,z=centre.z+Math.floor(i/n/n)-h
   const p=fn(x,y,z,g[i])
   if(!p||p[1]<.002)continue
   for(let k=0;k<3;k++)put(x+random()-.5,y+random()-.5,z+random()-.5,p[0]+random()*5,p[1]*(.6+.8*random())/3)
  }
 }
 if([1,5,6].includes(id)){
  const m=volumes.filter(o=>o.tag==='epidural'||o.tag==='dura'||o.tag==='roots'||(tf&&o.tag==='sheath'&&o.name===library92[idx][0]+(s<0?' пр.':' лев.')))
  volume(m,tip,85,(x,y,z,k)=>{
   let d=tip.distanceTo(V(x,y,z))
   if(k===6)return [d*2,.34*Math.exp(-d/19)]
   if(k!==4)return
   const reach=tf?y-tip.y-7:y-tip.y
   const lateral=Math.exp(-Math.pow((x-s*(tf?7:4))/6,2))
   const dorsal=tf?1:Math.min(1,Math.exp((z+.26*y-13)*1.4))
   return [d*1.65,.48*lateral*dorsal*Math.exp(-Math.abs(reach)/19)*(.8+.2*Math.sin(y*.7+x))]
  })
 }
 if(id===2){
  const dura=volumes.find(o=>o.tag==='dura')
  volume([dura],tip,95,(x,y,z)=>{
   const dy=y-tip.y,depth=z-(9.2-.27*dy+.0016*dy*dy)
   const grad=.1+.9/(1+Math.exp((depth+1)*.75))
   return [Math.abs(dy)*1.56+Math.abs(depth)*.65,.17*grad*Math.exp(-Math.pow(dy/36,2))]
  })
 }
 if(id===3){
  volume(volumes.filter(o=>o.name==='L4-L5'),V(0,-4,-20),55,(x,y,z)=>{
   const d=Math.hypot(x/16,(z+20)/11),dy=y+4-(z+20)*.23
   const trail=Math.hypot(z+20-x*s*.71,dy)
   return [tip.distanceTo(V(x,y,z))*2,.18*Math.exp(-d*d*d*d-dy*dy/7)+.37*Math.exp(-trail*trail/2)*(x*s>0)]
  })
 }
 if(joint){
  volume(volumes.filter(o=>o.name==='КПС'+(s<0?' пр.':' лев.')),V(50*s,-67,18),53,(x,y,z)=>{
   let d=tip.distanceTo(V(x,y,z))
   return [d*1.44,.15*Math.exp(-d/42)*(.72+.28*Math.sin(y*.4+z*.35))]
  })
 }
 // Centreline bolus with a moving front and tail. Vessels and the capsular
 // escape route are fictional splines, not patient-specific segmentations.
 function strand(points,r,start,duration,w,life){
  const path=new T.CatmullRomCurve3(points),n=Math.ceil(path.getLength()*18)
  for(let j=0;j<n;j++){
   let u=j/n,p=path.getPointAt(u),width=r*(.82+.18*Math.cos(24*u))*(life?1:.45+u)
   put(p.x+(random()-random())*width,p.y+(random()-random())*width,p.z+(random()-random())*width,start+duration*u,w*(1-.3*u),life)
  }
 }
 if(id===0||id===1){
  const off=(a,b,c)=>tip.clone().add(V(s*a,b,c)),sign=v%2?-1:1
  const fork=off(11+v%5,sign*13,-8),bend=off(8+v%6,sign*26,-13)
  strand([tip,off(6,2*sign,-2),off(9,9*sign,-4),fork,off(11,20*sign,-10),bend,off(15,sign*38,-18),off(12,48*sign,-22)],1.05,0,38,.125,22)
  strand([fork,off(22,15*sign,-12),off(27,22*sign,-13),off(36,23*sign,-22)],.78,13,22,.077,21)
  strand([bend,off(6,sign*33,-14),off(7,sign*44,-10)],.6,24,17,.058,20)
 }
 if(id===4){
  const pt=(x,y,z)=>V(x*s,y,z)
  strand([tip,pt(45,-73,34),pt(39,-68,39),pt(32,-65,41),pt(25,-60,37)],3.4,31,42,.19,0)
  strand([pt(38,-68,39),pt(34,-70,43),pt(28,-68,45)],2.2,55,23,.09,0)
 }
 return {packets,tip,dir,centre:joint?V(s*38,-66,23):V(0,tip.y,tip.z-5),field:joint?126:144+v%3*6}
}
function view94(model,lat,canvas){
 const {tip,centre,dir,field}=model
 const project=(x,y,z)=>{
  x-=centre.x;y-=centre.y;z-=centre.z
  const h=lat?-x:z,k=size/field*605/(605+h)
  return [290+(lat?z:x)*k,290-y*k,h]
 }
 const c=canvas.getContext('2d'),plate=document.createElement('canvas')
 plate.width=plate.height=size
 const pen=plate.getContext('2d')
 expose(project,pen,false)
 // Multi-scale detector texture and a small focal blur soften the mesh edges.
 const raw=pen.getImageData(0,0,size,size),pix=raw.data
 const fields=[3,9,23].map(step=>{
  const stride=Math.ceil(size/step)+2,noise=new Float32Array(stride*stride)
  let state=8401+step+(lat?30:0)
  for(let j=0;j<noise.length;j++){state=(Math.imul(1664525,state)+1013904223)>>>0;noise[j]=state/4294967296-.5}
  return (x,y)=>{
   x/=step;y/=step
   const i=Math.floor(x),j=Math.floor(y),k=i+stride*j
   x-=i;y-=j
   return (noise[k]*(1-x)+noise[k+1]*x)*(1-y)+(noise[k+stride]*(1-x)+noise[k+stride+1]*x)*y
  }
 })
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=(j*size+i)*4
  if(pix[k+1]<15)continue
  const t=(fields[0](i,j)*9+fields[1](i,j)*8+fields[2](i,j)*6)*Math.min(1,(240-pix[k+1])/115)
  for(let h=0;h<3;h++)pix[k+h]+=t
 }
 pen.putImageData(raw,0,0)
 pen.save();pen.beginPath();pen.arc(290,290,285,0,7);pen.clip()
 let [x,y]=project(...tip.toArray()),[u,w]=project(...tip.clone().addScaledVector(dir,130).toArray())
 pen.lineCap='round';pen.beginPath();pen.moveTo(u,w);pen.lineTo(x,y)
 pen.lineWidth=4;pen.strokeStyle='#171717bb';pen.stroke()
 pen.lineWidth=1.7;pen.strokeStyle='#0b0c0d';pen.stroke();pen.restore()
 const layer=document.createElement('canvas');layer.width=layer.height=290
 const lc=layer.getContext('2d'),image=lc.createImageData(290,290),buf=new Float32Array(290*290)
 const pts=model.packets.map(([x,y,z,t,w,l])=>{
  const [a,b]=project(x,y,z)
  return [a*.5,b*.5,t,w,l]
 })
 return (time,diff)=>{
  buf.fill(0)
  for(const [x,y,t,w,life] of pts){
   let dt=time-t
   if(dt<=0)continue
   let weight=w*Math.min(1,dt/6)*(life?Math.max(0,Math.min(1,(life+10-dt)/10)):1)
   if(!weight)continue
   const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
   if(i<1||j<1||i>288||j>288)continue
   let k=j*290+i
   buf[k]+=weight*(1-a)*(1-b);buf[k+1]+=weight*a*(1-b)
   buf[k+290]+=weight*(1-a)*b;buf[k+291]+=weight*a*b
  }
  for(let i=291;i<buf.length-291;i++){
   const d=(buf[i]*4+2*(buf[i-1]+buf[i+1]+buf[i-290]+buf[i+290])+buf[i-291]+buf[i+291]+buf[i-289]+buf[i+289])/16
   image.data[i*4+3]=244*(1-Math.exp(-d*(diff?4.2:3.2)))
  }
  lc.putImageData(image,0,0)
  c.drawImage(plate,0,0);c.save();c.beginPath();c.arc(290,290,285,0,7);c.clip()
  if(diff){c.fillStyle='#d3d6d6';c.fillRect(0,0,size,size)}
  c.drawImage(layer,0,0,size,size);c.restore()
 }
}
function stop94(){
 cancelAnimationFrame(raf94);raf94=0;$('play94').textContent=+$('time94').value===100?'Повтор':'Пуск'
}
function phase94(t){
 const c=cine94
 $('time94').value=t;$('clock94').textContent=t+'%'
 c.views.forEach(view=>view(t,c.diff))
 if(c.checkPhases)c.checkPhases(t)
}
function play94(){
 if(raf94){stop94();return}
 const from=+$('time94').value===100?0:+$('time94').value,begin=performance.now()
 $('play94').textContent='Пауза'
 let last=-1
 function frame(now){
  const t=Math.max(from,Math.min(100,Math.floor(from+(now-begin)/62)))
  if(t!==last){phase94(t);last=t}
  if(t===100)stop94();else raf94=requestAnimationFrame(frame)
 }
 raf94=requestAnimationFrame(frame)
}
function random94(id){
 return {id,s:Math.random()<.5?-1:1,v:Math.floor(1000*Math.random())}
}
function shuffle94(a){
 for(let j=a.length-1;j>0;j--){
  const k=Math.floor((j+1)*Math.random());[a[j],a[k]]=[a[k],a[j]]
 }
 return a
}
function open94(test,id=0){
 if(running)pauseFlow()
 if(playing92)$('play92')?.click()
 stop94()
 if(!$('cine94').open)$('cine94').showModal()
 cine94={mode:test?'test':'study',index:0,deck:test?shuffle94(scenarios94.map((_,i)=>random94(i))):[random94(id)],answers:[]}
 show94()
}
function focus94(el){
 const zoom=$('films94').classList.toggle('focus94',!!el&&!$('films94').classList.contains('focus94'))
 for(const a of [$('ap94'),$('lat94')])a.parentNode.hidden=zoom&&el!==a
}
function explain94(id){
 const ref=id===2?1:[4,7].includes(id)?2:0
 const alert=id===0||id===1?'<p><b>Любой сосудистый компонент потенциально опасен.</b> Введение останавливают. При подозрении на артериальный кровоток процедуру прекращают. <a target="_blank" rel="noopener" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12002863/">IPSIS · безопасность ↗</a></p>':''
 return '<strong>'+scenarios94[id][0]+'</strong><p>'+scenarios94[id][1]+'</p>'+alert+'<a target="_blank" rel="noopener" href="'+refs94[ref]+'">'+['Madhavan и соавт. · обзор и снимки','Madhavan и соавт. · исправленный рис. 8','Fortin и соавт. · артрограммы КПС'][ref]+' ↗</a>'
}
function show94(){
 stop94();focus94(null)
 const c=cine94,item=c.deck[c.index],id=item.id,study=c.mode==='study',review=c.mode==='review'
 c.checkPhases=null
 const top=$('dashboard94'),task=$('task94')
 $('serial94').textContent=study?'Атлас':(review?'Разбор ':'Билет ')+(c.index+1)+' / '+c.deck.length
 $('reading94').hidden=false
 top.innerHTML='';task.innerHTML='';c.diff=false;$('diff94').classList.remove('on')
 if(study){
  top.innerHTML='<div class="row"><select aria-label="Тип распределения" id="kind94"></select><button id="vary94">Другой пример</button><button id="start94" class="primary">Экзамен · 8 серий</button></div>'
  scenarios94.forEach(([title],i)=>$('kind94').add(new Option(title,i)))
  $('kind94').value=id
  $('kind94').onchange=e=>open94(false,+e.target.value)
  $('vary94').onclick=()=>{item.s*=-1;item.v++;show94()}
  $('start94').onclick=()=>open94(true)
  task.innerHTML=explain94(id)
 }else if(review){
  top.innerHTML='<div class="row"><button id="return94">← К результатам</button><button id="forward94">Следующий разбор →</button></div>'
  $('return94').onclick=report94
  $('forward94').onclick=()=>{c.index=(c.index+1)%c.deck.length;show94()}
  task.innerHTML='<p>Ваш ответ — '+scenarios94[c.answers[c.index]][0]+'</p>'+explain94(id)
 }else{
  top.innerHTML='<p>Выберите один вариант по всей серии. Нажмите на снимок для увеличения. Ответы откроются после восьмого билета.</p>'
  task.innerHTML='<div class="options94"></div><div class="row"><button id="commit94" class="primary" disabled>'+(c.index===7?'Завершить экзамен':'Подтвердить ответ →')+'</button></div>'
  // Count displayed frames only. A seek directly to the end skips the early phase.
  let answer=null,early=false,late=false
  const note=document.createElement('p'),commit=$('commit94')
  note.setAttribute('role','status')
  commit.parentNode.before(note)
  c.checkPhases=t=>{
   if(t>=15&&t<=40)early=true
   if(t>=85)late=true
   const text=early&&late?'Ранняя и поздняя фазы просмотрены.':'Для ответа посмотрите '+(!early&&!late?'раннюю и позднюю фазы':!early?'раннюю фазу':'позднюю фазу')+'. Используйте кнопки под снимками или «Пуск».'
   if(note.textContent!==text)note.textContent=text
   commit.disabled=answer===null||!early||!late
  }
  for(let i of shuffle94(scenarios94.map((_,i)=>i))){
   const btn=document.createElement('button');btn.textContent=scenarios94[i][0]
   btn.onclick=()=>{
    answer=i
    for(let b of task.querySelectorAll('.options94 button')){
     b.classList.toggle('on',b===btn);b.setAttribute('aria-pressed',b===btn?'true':'false')
    }
    commit.disabled=!early||!late
   }
   task.firstChild.append(btn)
  }
  $('commit94').onclick=()=>{
   if(answer===null||!early||!late)return
   c.checkPhases=null
   c.answers.push(answer)
   if(c.mode==='case'){decision95(answer);return}
   if(c.answers.length===c.deck.length){finish94();return}
   c.index++;show94()
  }
 }
 if(c.mode==='case'||c.mode==='replay')screen95(c,item)
 const model=samples94(item)
 c.views=[view94(model,false,$('ap94')),view94(model,true,$('lat94'))]
 $('cine94').scrollTop=0
 phase94(0)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){phase94(30);stop94()}
 else play94()
}
function finish94(){
 const c=cine94
 c.score=c.deck.filter(({id},j)=>id===c.answers[j]).length
 c.mode='review';c.summary='Без сохранения'
 try{
  const key='pc.contrast.094',last=JSON.parse(localStorage.getItem(key))||{}
  const result={count:(last.count||0)+1,best:Math.max(last.best||0,c.score)}
  localStorage.setItem(key,JSON.stringify(result))
  c.summary='Попытка '+result.count+'　·　Лучший результат '+result.best+'/8'
 }catch{}
 report94()
}
function report94(){
 stop94()
 const c=cine94,top=$('dashboard94')
 $('reading94').hidden=true;$('serial94').textContent='Итог'
 top.innerHTML='<strong>Распознано '+c.score+' из 8</strong><p>'+c.summary+'</p><p>Выберите строку, чтобы повторить серию с разбором. Баллы отражают распознавание этих примеров на фантоме.</p>'
 c.deck.forEach(({id},j)=>{
  let correct=c.answers[j]===id,b=document.createElement('button')
  b.className='record94 '+(correct?'ok94':'wrong94')
  b.textContent=(correct?'✓ ':'× ')+(j+1)+'　'+scenarios94[id][0]+(correct?'':'　·　Ваш ответ — '+scenarios94[c.answers[j]][0])+'　↗'
  b.onclick=()=>{c.index=j;show94()}
  top.append(b)
 })
 top.insertAdjacentHTML('beforeend','<div class="row"><button id="library94">Атлас серий</button><button class="primary" id="repeat94">Новый экзамен</button></div>')
 $('library94').onclick=()=>open94(false)
 $('repeat94').onclick=()=>open94(true)
 $('cine94').scrollTop=0
}
function setup94(){
 $('studio94').onclick=()=>open94(false)
 $('test94').onclick=()=>open94(true)
 $('play94').onclick=play94
 $('time94').oninput=e=>{phase94(+e.target.value);stop94()}
 $('diff94').onclick=()=>{
  cine94.diff=!cine94.diff;$('diff94').classList.toggle('on',cine94.diff);phase94(+$('time94').value)
 }
 for(let b of document.querySelectorAll('#cine94 [data-phase]'))b.onclick=()=>{phase94(+b.dataset.phase);stop94()}
 for(let el of [$('ap94'),$('lat94')]){
  el.onclick=()=>focus94(el);el.tabIndex=0
  el.onkeydown=e=>{if(e.key==='Enter')focus94(el)}
 }
 $('quit94').onclick=()=>close95()
 $('cine94').oncancel=e=>{e.preventDefault();close95()}
 $('cine94').onclose=()=>{if(!$('cine94').open){stop94();cine94=null;$('quit94').textContent='Закрыть ×'}}
 const key=new URLSearchParams(location.search).get('contrast')
 if(key==='exam'||key==='atlas')open94(key==='exam')
}
