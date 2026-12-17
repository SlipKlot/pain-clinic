'use strict'
// Positions are defined on this atlas mesh ONLY. [x,y,z] is a world-space
// teaching landmark, not an anatomical coordinate system for real patients.
const library92=[
 ['L3','ТФ L3 · L3–L4',[-14,37,-4,-24,0],[15,38,-5,24,0]],
 ['L4','ТФ L4 · L4–L5',[-18,11,4,-25,0],[18,11,4,25,0]],
 ['L5','ТФ L5 · L5–S1',[-23,-19,10,-25,0],[23,-19,10,25,0]],
 ['S1','ТФ S1 · первое крестцовое отверстие',[-22,-56,31,-8,-14],[22,-56,31,8,-14]],
 ['IL','Интерламинарная L4–L5',[-4,-5,16,-5,-10],[4,-5,16,5,-16]],
 ['SI','Крестцово-подвздошный сустав',[-46,-79,33,0,-20],[45,-79,30,10,-20]]
]
let lesson92=null,playing92=0
const mm92=n=>n.toFixed(1).replace('.',',')
const region92=i=>i===5?3:i===4?4:6
const sideLabel92=()=>side<0?'справа':'слева'
function badges92(){
 try{
  for(let [key,title] of library92){
   const marks=['R','L'].filter(s=>localStorage.getItem('pc.lesson.092.'+key+s)==='1').map(s=>s==='R'?'пр.':'лев.')
   $('lesson').querySelector('[value="'+key+'"]').textContent=title+(marks.length?' ✓ '+marks.join(' '):'')
  }
 }catch{}
}
function setup92(){
 for(let [id,title] of library92)$('lesson').add(new Option(title,id))
 badges92()
 $('lesson').onchange=e=>start92(e.target.value,side)
 $('switchSide').onclick=()=>start92(lesson92.key,-side)
 $('exitLesson').onclick=()=>start92('',side)
 $('reset').onclick=()=>lesson92?start92(lesson92.key,side):reset()
 const q=new URLSearchParams(location.search)
 if(library92.some(a=>a[0]===q.get('lesson')))start92(q.get('lesson'),q.get('side')==='left'?1:-1)
}
function start92(key,s){
 cancelAnimationFrame(playing92);playing92=0
 const i=library92.findIndex(a=>a[0]===key),active=i>=0
 lesson92=null;side=s
 $('lesson').value=key
 document.body.classList.toggle('guided',active)
 for(let id of ['switchSide','exitLesson','teach'])$(id).hidden=!active
 $('depthbox').inert=active
 $('freelab').inert=active
 if(!active){mode=0;level=1;reset();return}
 const row=library92[i], [x,y,z,a,b]=row[s<0?2:3]
 const origin=[0,y,z],goal=V(x,y,z),il=i===4,si=i===5
 mode=si?2:0;level=i<3?i:1
 const wanted=i<4?key+(s<0?' пр.':' лев.'):si?'КПС'+(s<0?' пр.':' лев.'):'Канал'
 const mesh=volumes.find(o=>o.name===wanted&&o.tag===(il?'epidural':si?'capsule':'sheath'))
 lesson92={key,i,goal,origin,mesh,index:0,progress:0,phase:0,cards:[],title:row[1],answers:0}
 reset();let l=lesson92
 $('level').textContent=key+' · '+sideLabel92()
 $('switchSide').textContent=(s<0?'Справа':'Слева')+' ⇄'
 P.a=a;P.b=b
 const skin=firstHit(surfaces,goal,shaft(),150)
 if(!skin||!mesh)return fail92()
 P.x=skin.p.x;P.y=skin.p.y-y;P.field=si?201:174
 $('amount').value='1'
 align()
 l.depth=entry.distanceTo(goal)
 l.axis=shaft().clone()
 l.start=entry.clone()
 if(!surfaceOK||l.depth>=limit||!tissueGrid(goal,1,1,[mesh])[0]||tissueGrid(goal,1,1)[0]!==region92(i))return fail92()
 // For this model, viewing along the needle foreshortens it. Interlaminar
 // and SI lessons instead use a separate overview before the lateral check.
 let oblique=il?0:si?(-s*10):a
 let tilt=il?b:si?-12:Math.round(Math.asin(shaft().y)/rad)
 let lat=s<0?90:-90
 let route=si?'Нижняя часть суставной щели на модели. Проследите взаимное наложение контуров крестца и подвздошной кости.':il?'Междужковое окно L4–L5. Проверьте расположение дужек и остистых отростков.':i===3?'Первое заднее крестцовое отверстие. Отличайте его проекцию от переднего отверстия и от уровня L5–S1.':'Выходящий корешок '+key+' в отверстии '+names[i]+'. Сопоставьте ножки дуг и границы отверстия.'
 l.steps=[
  ['Обзор · прямая',route,0,0,0,0],
  [il?'Междужковое окно':si?'Суставная щель':'Рабочая проекция',il?'На фантоме изменяется наклон поля. Глубину проверим в боковой проекции.':si?'Поворот и наклон разделяют контуры на этом фантоме. По одной линии на снимке глубину не определить.':'Дуга поворачивается вдоль выбранной оси. Из-за укорочения проекции движение кончика может быть почти незаметно.',oblique,tilt,0,0],
  ['Первая часть хода','Двигайте ползунок этапа. Сравните изображение иглы с продольным разрезом. Промежуточная остановка выбрана для демонстрации.',oblique,tilt,.55,0],
  ['Боковая · проверка глубины','Игла неподвижна. Проследите, как её видимая длина меняется при повороте С-дуги.',lat,0,.55,0],
  ['Конечная позиция на фантоме',si?'Цель урока — расчётный объём нижней части КПС. Совпадение на одной проекции недостаточно.':il?'Цель урока — дорсальная эпидуральная область между дужками L4 и L5. Сопротивление тканей не моделируется.':'Цель урока — околокорешковая область '+key+' '+sideLabel92()+'. Золотой маркер обозначает кончик, пунктир — ориентир модели.',lat,0,1,0],
  ['Прямая · повторная проверка','Сверьте тот же кончик в прямой проекции. При смене ракурса его трёхмерные координаты не меняются.',0,0,1,0],
  ['Контраст · ранняя фаза',si?'Проследите начало заполнения у кончика и очертания суставной щели.':il?'Проследите за появлением тени в задней части эпидуральной области.':'Проследите за начальным распространением вокруг корешка '+key+'.',0,0,1,26],
  ['Контраст · поздняя фаза',si?'Сравните протяжённость тени вдоль щели с ранним кадром. Разрыв капсулы и утечка здесь не воспроизводятся.':il?'Сравните неоднородное продольное распространение с ранней фазой. Тень может быть асимметричной.':'Сравните околокорешковую тень и её продолжение к эпидуральной области. Соотношение меняется от случая к случаю.',0,0,1,100],
  ['Боковая · тот же след','Меняется только проекция. Откройте серию, чтобы сравнить положение кончика и распределение в двух фазах.',lat,0,1,100]
 ]
 layout92();draw()
}
function fail92(){
 cancelAnimationFrame(playing92);playing92=0
 $('teach').innerHTML='<p>Не удалось подтвердить геометрию учебной позиции. Этап не засчитан. Сбросьте урок.</p>'
}
function mark92(project){
 const l=lesson92
 if(!l.steps||l.index>=6)return
 const [x,y]=project(...l.goal.toArray())
 ctx.save();ctx.setLineDash([5,4]);ctx.strokeStyle='#163a3a';ctx.lineWidth=5
 ctx.beginPath();ctx.arc(x,y,16,0,Math.PI*2);ctx.stroke()
 ctx.strokeStyle='#71fff0';ctx.lineWidth=2;ctx.stroke();ctx.restore()
}
function readouts92(){
 let v=$('numbers92')
 if(v)v.textContent='Дуга '+P.yaw+'°  ·  наклон '+P.pitch+'°  ·  игла '+mm92(travel)+' мм'+(P.fill?'  ·  '+P.fill+'%':'')
}
function layout92(){
 const l=lesson92,n=l.index,st=l.steps[n],done=l.progress===1||n===0
 $('teach').innerHTML='<div class="lessonTop"><em>'+l.key+'　/　'+(n+1)+' из 9</em><small>ФАНТОМ · '+sideLabel92()+'</small></div>'+
 '<div class="bars92">'+l.steps.map((_,j)=>'<i class="'+(j<n?'passed':j===n?'now':'')+'"></i>').join('')+'</div>'+
 '<strong>'+st[0]+'</strong><p>'+st[1]+'</p><output id="numbers92"></output>'+
 (n?'<input id="scrub92" aria-label="Ход этапа" type="range" min="0" max="100" value="'+Math.round(l.progress*100)+'">':'')+
 '<div class="row"><button id="prev92" '+(!n?'disabled':'')+'>Назад</button>'+(n?'<button id="play92">'+(done?'Повтор':'Показать')+'</button>':'')+
 '<button id="next92" class="primary" '+(done?'':'disabled')+'>'+(n===8?'Разбор':'Далее →')+'</button></div>'
 $('prev92').onclick=()=>go92(n-1,false)
 $('next92').onclick=()=>{if(complete92())n===8?review92():go92(n+1,true)}
 if(n){
  $('scrub92').oninput=e=>{cancelAnimationFrame(playing92);playing92=0;apply92(+e.target.value/100)}
  $('play92').onclick=()=>{if(playing92){cancelAnimationFrame(playing92);playing92=0;$('play92').textContent='Продолжить'}else play92()}
 }
 readouts92()
}
function valid92(){
 let l=lesson92
 return l&&l.steps&&l.axis.distanceTo(shaft())<.0001&&l.start.distanceTo(entry)<.001&&!shown&&surfaceOK
}
function complete92(){
 if(!valid92())return false
 let l=lesson92,n=l.index,[,,yaw,tilt,f,fill]=l.steps[n]
 if(n&&l.progress<1||P.yaw!==yaw||P.pitch!==tilt||P.roll!==0||Math.abs(travel-f*l.depth)>.01||P.fill!==fill)return false
 if(n>=4&&(point().distanceTo(l.goal)>.05||region91!==region92(l.i)||!tissueGrid(point(),1,1,[l.mesh])[0]))return false
 if(n>=6&&(!deposit||!cloud||deposit.distanceTo(point())>.01))return false
 return true
}
function go92(n,animate){
 let l=lesson92
 cancelAnimationFrame(playing92);playing92=0
 if(!valid92()||n<0||n>8)return fail92()
 if(world){
  if([2,4,6,7].includes(n))$('atlas').click()
  else {if(transparent)$('see').click();$('back').click()}
 }
 l.index=n;l.progress=animate?0:1;l.answers=0
 if(n<6&&cloud)clearFlow()
 if(n===6&&!cloud){
  if(point().distanceTo(l.goal)>.05||region91!==region92(l.i))return fail92()
  deposit=point();cloud=spread(deposit)
  if(!cloud)return fail92()
 }
 layout92()
 if(animate)play92();else apply92(1)
}
function apply92(v){
 let l=lesson92,n=l.index,from=l.steps[Math.max(0,n-1)],to=l.steps[n]
 l.progress=v
 const at=k=>from[k]+v*(to[k]-from[k])
 P.yaw=at(2);P.pitch=at(3);P.fill=at(5)
 if(Math.abs(travel-at(4)*l.depth)>.0001)setTravel(at(4)*l.depth)
 if($('scrub92'))$('scrub92').value=Math.round(100*v)
 if($('play92'))$('play92').textContent=playing92?'Пауза':v===1?'Повтор':'Продолжить'
 $('next92').disabled=!complete92()
 readouts92();draw()
}
function play92(){
 let l=lesson92,base=l.progress===1?0:l.progress,t0=performance.now(),duration=l.index===7?2900:1600
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){apply92(1);return}
 function tick(t){
  if(l!==lesson92)return
  let v=Math.min(1,base+Math.max(0,t-t0)/duration)
  playing92=v<1?requestAnimationFrame(tick):0
  apply92(v)
 }
 playing92=requestAnimationFrame(tick);apply92(base)
}
function distribution92(){
 let hist=Array(7).fill(0)
 for(let j=0;j<cloud.end.length;j+=3){
  let d=V().fromArray(cloud.end,j).sub(deposit).multiplyScalar(1/cell).round()
  hist[cloud.zones[mid+d.x+d.y*N+d.z*NN]]++
 }
 return hist
}
function review92(){
 const l=lesson92
 if(!complete92()||l.index!==8)return
 const hist=distribution92(),sum=cloud.birth.length
 // Numerical sanity checks for this particular model, not clinical thresholds.
 if(hist[region92(l.i)]<sum*.15||l.i<4&&hist[4]<sum*.01||hist[1]+hist[2]+hist[5])return fail92()
 $('series92').showModal()
 $('reviewName').textContent=l.title+' · '+sideLabel92()
 for(let [id,angle,phase] of [['early92',0,26],['late92',0,100],['side92',l.steps[8][2],100]]){
  P.yaw=angle;P.fill=phase;render(true)
  $(id).getContext('2d').drawImage(film,0,0)
 }
 draw()
 $('pattern92').textContent=l.i===5?'На примере тень очерчивает область сустава. Модель замкнутой капсулы не показывает выход через дефект. В реальном исследовании возможна утечка.':l.i===4?'Пример продольной эпидуральной тени с дорсальным компонентом в профиль. Варианты распределения могут отличаться.':'В этом примере видны околокорешковый и эпидуральный компоненты. Сравните форму тени на раннем и позднем кадрах.'
 $('answers92').innerHTML=''
 question92(0)
}
function question92(q){
 let l=lesson92,si=l.i===5
 const rows=[
  ['Что показывает учебная серия?', ['Распространение вокруг корешка и в эпидуральной области','Преимущественно дорсальное эпидуральное распространение','Контур сустава КПС'],si?2:l.i===4?1:0],
  [si?'Исключает ли такая тень утечку в реальном суставе?':'Можно ли по последнему кадру исключить сопутствующее сосудистое распространение?',['Да, если тень выглядит ожидаемо','Нет, модель не воспроизводит этот компонент'],1]
 ]
 const [title,options,correct]=rows[q]
 $('answers92').innerHTML='<h3>'+title+'</h3><p id="explain92"></p>'
 options.forEach((title,j)=>{
  const b=document.createElement('button');b.textContent=title
  b.onclick=()=>{
   if(j!==correct){$('explain92').textContent=q?'Сопоставьте ограничения модели и реального исследования.':'Посмотрите ещё раз на расположение тени в обеих проекциях.';return}
   if(!q){l.answers=1;question92(1);return}
   if(l.answers!==1||!complete92())return
   l.answers=2
   let code=l.key+(side<0?'R':'L')
   try{localStorage.setItem('pc.lesson.092.'+code,'1');badges92()}catch{}
   $('answers92').innerHTML='<strong>Учебная серия разобрана</strong><p>Зачёт за сравнение проекций и интерпретацию. Положение иглы у пациента не оценивается.</p>'
   let end=document.createElement('button');end.className='primary';end.textContent=parent===window?'Вернуться к тренажёру':'Завершить практикум'
   end.onclick=()=>{if(parent===window)$('series92').close();else if(complete92()&&l.answers===2)parent.postMessage('projected-ok',location.protocol==='file:'?'*':location.origin)}
   $('answers92').append(end)
  }
  $('answers92').append(b)
 })
}
