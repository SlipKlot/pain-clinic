'use strict'
// These tolerances score reproduction of the digital lesson only.
function setup93(){
 for(const [key,title] of library92)$('case93').add(new Option(title,key))
 $('examOpen').onclick=()=>{
  $('case93').value=lesson92?.key||(['L3','L4','L5'][level])
  if(!lesson92&&mode===2)$('case93').value='SI'
  $('side93').value=side;history93();$('choose93').showModal()
 }
 $('case93').onchange=$('side93').onchange=history93
 $('random93').onclick=()=>{
  $('case93').selectedIndex=Math.floor(Math.random()*6)
  $('side93').selectedIndex=Math.floor(Math.random()*2);history93()
 }
 $('begin93').onclick=()=>{$('choose93').close();start93($('case93').value,+$('side93').value)}
 $('reset').onclick=()=>exam93?start93(exam93.key,side,!!exam93.practice):lesson92?start92(lesson92.key,side):reset()
 $('save93').onclick=save93
 $('submit93').onclick=submit93
 $('result93').oncancel=e=>e.preventDefault()
 $('again93').onclick=()=>{$('result93').close();start93(exam93.key,side,!!exam93.practice)}
 $('learn93').onclick=()=>leave93(exam93.key)
 $('exit93').onclick=$('leaveExam').onclick=()=>leave93('')
 $('pass93').onclick=()=>{if(exam93?.pass)parent.postMessage(exam93.practice?{type:'practice95',key:exam93.key,score:exam93.practice.score}:'projected-ok',location.protocol==='file:'?'*':location.origin)}
 const q=new URLSearchParams(location.search)
 if(library92.some(a=>a[0]===q.get('exam')))start93(q.get('exam'),q.get('side')==='left'?1:-1)
 else if(q.has('exam'))$('examOpen').click()
}
const storage93=(k,s)=>'pc.exam.093.'+k+(s<0?'R':'L')
function record93(k,s){
 try{return JSON.parse(localStorage.getItem(storage93(k,s)))||{}}catch{return {}}
}
function history93(){
 let r=record93($('case93').value,+$('side93').value)
 $('best93').textContent=r.count?'Попыток · '+r.count+'　Лучший результат · '+r.best+'/100':'Билет ещё не сдан'
}
function toggle93(on){
 if(!on)mode95(false)
 document.body.classList.toggle('exam',on)
 $('ticket').hidden=$('examDock').hidden=!on
}
function leave93(key){
 $('result93').close();exam93=null;toggle93(false)
 start92(key,side)
}
function start93(key,s,combined=false){
 // Resolve the exact same surface intersection and named mesh as the lesson.
 exam93=null;toggle93(false);start92(key,s)
 if(!lesson92?.steps)return
 const {origin,goal,start,axis,mesh,i,title}=lesson92
 start92('',s)
 exam93={origin,goal,start,axis,mesh,i,title,key,shots:[],pass:false}
 mode=i===5?2:0;level=i<3?i:1
 toggle93(true);reset()
 $('amount').value='1'
 $('examName').textContent=title+' · '+sideLabel92()
 $('level').textContent=key+' · '+sideLabel92()
 $('count93').textContent='Кадров · 0 из 8'
 $('submit93').disabled=false
 if(combined)attach95(exam93)
}
function save93(){
 const e=exam93
 if(!e||e.submitted)return
 const {project,Z}=projector(),tip=point(),[x,y]=project(...tip.toArray())
 if(!surfaceOK||!travel||hidden||Math.hypot(x-size/2,y-size/2)>size/2-14){
  $('count93').textContent='Кадр не записан. Нужен видимый кончик введённой иглы в поле снимка.';return
 }
 render(true)
 const img=document.createElement('canvas');img.width=img.height=size
 img.getContext('2d').drawImage(film,0,0)
 const label=P.yaw+'° / '+P.pitch+'° · '+mm92(travel)+' мм · '+P.fill+'%'
 if(e.shots.length===8)e.shots.shift()
 e.shots.push({tip,entry:entry.clone(),axis:Z,img,label})
 $('count93').textContent='Кадров · '+e.shots.length+' из 8　'+label+(e.shots.length===8?' · дальше заменяется первый':'')
}
function grade93(e){
 const tip=point(),distance=tip.distanceTo(e.goal),angle=shaft().angleTo(e.axis)/rad
 const zone=region92(e.i)
 const hit=!!(!crossing100()&&surfaceOK&&travel>0&&travel<limit&&distance<=5&&region91===zone&&tissueGrid(tip,1,1,[e.mesh])[0]&&(e.i!==4||tip.x*side>0))
 const same=f=>f.tip.distanceTo(tip)<.05&&f.entry.distanceTo(entry)<.05
 const frames=e.shots.filter(same)
 // Opposite views are collinear and are not an independent depth check.
 const pair=frames.some(f=>Math.abs(f.axis.z)>.996)&&frames.some(f=>Math.abs(f.axis.x)>.996)
 const trace=!!(cloud&&deposit&&deposit.distanceTo(tip)<.05&&P.fill===100)
 let pattern=false
 if(trace&&hit){
  const h=distribution92(),n=cloud.birth.length
  pattern=h[zone]>=.15*n&&(e.i>=4||h[4]>=.01*n)&&!h[1]&&!h[2]&&!h[5]
 }
 const tipNote=crossing100()?'Пересечение по ходу иглы · '+obstacle100.name:!travel?'Игла не введена.':travel===limit?'Достигнут предел хода модели.':region91!==zone?'Слой у кончика — '+regionNames[region91]+'. Ожидался слой «'+regionNames[zone]+'».':'Проверьте выбранный уровень, сторону и расхождение кончиков на обеих проекциях.'
 const rows=[
 [40,hit,'Кончик',hit?'В заданной области модели.':tipNote],
 [10,travel>0&&angle<=10&&entry.distanceTo(e.start)<=12,'Траектория','Разница направлений '+mm92(angle)+'°, точек входа '+mm92(entry.distanceTo(e.start))+' мм.'],
 [25,pair,'Проекции',pair?'Прямая и боковая проекции фантома.':frames.length<2?'Недостаточно кадров с конечным положением иглы.':'Нужны прямая и боковая проекции одной позиции. Используйте кнопки над снимком.'],
 [25,pattern,'Контраст',!trace?'Нет завершённой фазы с источником у текущего кончика.':!hit?'Источник вне зачётной области.':pattern?'След соответствует учебному распределению.':'След отличается от примера урока.']
 ]
 const score=rows.reduce((n,[w,ok])=>n+(ok?w:0),0)
 return {rows,score,distance,pass:hit&&pair&&pattern,same}
}
function comparison93(e,yaw,title){
 const box=document.createElement('div'),canvas=document.createElement('canvas')
 box.textContent=title;box.append(canvas)
 canvas.width=canvas.height=size
 P.yaw=yaw;P.pitch=P.roll=P.shift=P.trans=0;P.field=250
 const {project}=projector()
 expose(project);prev=''
 const c=canvas.getContext('2d');c.drawImage(base,0,0)
 function line(start,end,color,dash){
  let [x,y]=project(...start.toArray()),[a,b]=project(...end.toArray())
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.setLineDash(dash)
  c.strokeStyle='#07131a';c.lineWidth=9;c.stroke()
  c.strokeStyle=color;c.lineWidth=5;c.stroke();c.setLineDash([])
  c.beginPath();c.arc(a,b,dash.length?14:7,0,Math.PI*2);c.lineWidth=4;c.stroke()
 }
 if(surfaceOK)line(entry,point(),'#ffb44d',[])
 line(e.start,e.goal,'#56ffdb',[10,7])
 return box
}
function submit93(){
 const e=exam93
 if(!e||e.submitted)return
 if(running){$('count93').textContent='Дождитесь конца воспроизведения или поставьте его на паузу.';return}
 if(e.practice)return launch95(e)
 e.submitted=true;pauseFlow()
 const g=grade93(e);e.pass=g.pass
 const rec=record93(e.key,side)
 let count=(rec.count||0)+1,best=Math.max(rec.best||0,g.score),saved=true
 try{localStorage.setItem(storage93(e.key,side),JSON.stringify({count,best}))}catch{saved=false}
 result93(e,g,count,best,saved)
}
function result93(e,g,count,best,saved){
 $('grade93').textContent=(g.pass?'Зачёт':'Разбор ошибок')+' · '+g.score+'/100'
 const d=$('details93')
 d.innerHTML='<strong>'+e.title+' · '+sideLabel92()+'</strong><p>'+(saved?'Попытка '+count+'　Лучший результат '+best+'/100':'Без сохранения')+'　·　'+(surfaceOK?'Расхождение кончиков '+mm92(g.distance)+' мм':'Вход за пределами модели')+'</p>'+
 '<p><b>Бирюзовый пунктир — урок</b>　<em>Янтарная линия — ваша игла</em></p><div class="plots93"></div>'
 const old={...P}
 try{d.querySelector('.plots93').append(comparison93(e,0,'Прямая'),comparison93(e,-side*90,'Боковая'))}
 finally{Object.assign(P,old);draw()}
 for(const [w,ok,name,msg] of g.rows){
  const row=document.createElement('p'),tag=ok?'b':'em'
  row.innerHTML='<'+tag+'>'+(ok?w:0)+'/'+w+' · '+name+'</'+tag+'>　'+msg;d.append(row)
 }
 const strip=document.createElement('div');strip.id='shots93'
 if(cloud){
  // Preserve the actual submitted image even when all saved views predate the bolus.
  render(true)
  const fig=document.createElement('figure'),cap=document.createElement('figcaption'),image=document.createElement('canvas')
  image.width=image.height=size;image.getContext('2d').drawImage(film,0,0)
  cap.textContent='При сдаче · '+P.yaw+'° / '+P.pitch+'° · '+P.fill+'%'
  fig.append(image,cap);strip.append(fig)
 }
 for(const f of e.shots){
  const fig=document.createElement('figure'),cap=document.createElement('figcaption')
  cap.textContent=f.label+(g.same(f)?' · финал':' · другая позиция')
  fig.append(f.img,cap);strip.append(fig)
 }
 if(strip.childElementCount)d.append(strip)
 if(e.practice)review95(e,d)
 else d.insertAdjacentHTML('beforeend','<details><summary>Как рассчитан балл</summary><p>Для зачёта нужны совпадение с заданным объёмом в пределах 5 мм от точки урока, прямая и боковая проекции одной позиции (допуск модели около 5°) и завершённое модельное распределение. За сходство входа в пределах 12 мм и оси в пределах 10° начисляются дополнительные 10 баллов. Это игровые допуски для данного фантома.</p></details><p>Оценка воспроизведения урока. Сосудистый и интратекальный компоненты не моделируются. Клиническая безопасность не оценивается.</p>')
 $('pass93').hidden=!g.pass||parent===window
 $('result93').showModal();$('result93').scrollTop=0
}
