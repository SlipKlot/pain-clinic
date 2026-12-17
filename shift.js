'use strict'
// Minutes since midnight. Reception, procedures and the two urgent calls share one clock.
const agenda=[0,1,4,3,2,5,6,7],slots=[510,555,720,660,600,840,900,925]
const arrivals=[500,568,720,648,590,840,900,923],roomsById=[7,8,20,4,7,8,3,7]
const providers=[3,1,3,1,2,4,5,1],D=pop,G=desk
let scene='',s,save=keep
const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const nameOf=i=>patients[i].name
const scheduled=i=>!patients[i].urgent&&!patients[i].resus
const waiting=()=>agenda.filter(i=>scheduled(i)&&arrivals[i]<=state.minute&&!done(i)&&!state.records[i]?.start).sort((a,b)=>arrivals[a]-arrivals[b])
const unfinished=()=>agenda.find(i=>scheduled(i)&&state.records[i]?.start&&!done(i))
const current=()=>state.records[state.id]
function log(text){state.events.unshift({at:state.minute,text});state.unread++}
const secondDay=()=>!!patients[6].epilogue
const dayLabel=()=>secondDay()?'29 ноября':'26 ноября'
function newDay(base,ids,season){
 scene=""
 state={...blank(),minute:465,coverage:[5],reserve:[25],events:[],unread:0,positions:{},stops:0}
 Career.newRun(base,ids,season)
 applySeason(state.rpg.season)
 log((secondDay()?'Смена 02 · За кулисами. ':'Смена 01 · Чужая подпись. ')+'Анна на смене. Первый приём в 08:30. Регистрация откроется до начала приёма.')
}
if(!state.minute)newDay()
function restartShift(){
 modal('Начать день заново?', '<p>Записи и изменения этого цикла будут удалены. Карьера вернётся к началу цикла. Обе сюжетные главы сохранятся.</p>'+btn('Начать заново','Career.restart()','warn'))
}
function status(i){
 let r=state.records[i]
 if(done(i))return 'Завершён · '+time(r.end??state.minute)
 if(r?.start)return state.paused?.id===i?'Прервано':state.id===i?'На приёме':'На паузе'
 if(i===6&&state.minute>=900)return 'Под наблюдением'
 if(state.minute>=arrivals[i])return 'Ожидает · '+(state.minute-arrivals[i])+' мин'
 if(i===1&&state.minute>=slots[i])return 'Опаздывает'
 return i===5?'Вне записи':'По записи'
}
function schedule(){
 modal('Расписание · '+dayLabel(), '<small>07:45–18:00 · '+(secondDay()?'Понедельник':'Пятница')+' · 2032</small><p>08:00 · Передача смены<br>08:30–18:00 · Приём и наблюдение</p>'+
 agenda.filter(i=>i!==5||state.minute>=840).map(i=>btn(time(slots[i])+'　'+nameOf(i)+'<br><small>'+status(i)+'</small>','chart('+i+')','full')).join('')+
 '<p>13:00 · Перерыв команды<br>18:00 · Закрытие и отчёт</p><p class="muted">После закрытия завершаем начатую работу и принимаем всех, кто уже пришёл.</p>')
}
function notifications(){
 state.unread=0;keep()
 let b=document.getElementById('news');if(b)b.textContent='События'
 modal('Журнал событий',state.events.map(e=>'<div class="fact"><b>'+time(e.at)+'</b>'+e.text+'</div>').join(''))
}
const notes={480:'Олег принял регистратуру. Запись на день открыта.',get 555(){return nameOf(1)+' предупредила, что задерживается.'},780:'Перерыв. В клинике остаётся дежурная команда.',get 900(){return nameOf(6)+' в палате наблюдения. Лена рядом.'},1080:'18:00 · Новых записей нет. Завершите оставшиеся приёмы.'}
function advance(target){
 let before=state.minute
 for(let m=before+1;m<=target;m++){
  state.minute=m;notify08(m)
  if(notes[m])log(notes[m])
  else if(slots.includes(m)&&scheduled(slots.indexOf(m))&&!state.records[slots.indexOf(m)])log('Время приёма · '+nameOf(slots.indexOf(m)))
  for(let i of agenda)if(scheduled(i)&&arrivals[i]===m)log(nameOf(i)+(i===2?' в холле. Лена и врач уже рядом.':' · регистрация завершена'))
  if(m===840||m===930){
   let i=m===840?5:6
   if(state.phase!=='board'){
    state.paused={id:state.id,phase:state.phase,remaining:target-m};state.stops++
    log('Приём на паузе · '+nameOf(state.id))
   }
   state.id=i;state.records[i]={facts:[],time:0,start:m}
   log(i===5?'Срочный вызов · '+nameOf(5):'Тревога · палата наблюдения')
   state.phase='alarm'
   return
  }
 }
}
function spend(n){advance(state.minute+n);render(state.phase==='alarm')}
function nextTime(){
 return [...arrivals,...slots,...due08(),480,780,930,1080].filter(m=>m>state.minute).sort((a,b)=>a-b)[0]
}
function skip(m){if(state.phase!=='board'||state.trip||!m||m<=state.minute)return;advance(m);render()}
function alarm(){
 let other=state.paused
 return '<article class="panel intro"><em class="red">● Срочно · '+time(state.minute)+'</em><h1>'+p().room+'</h1><h2>'+p().name+'</h2><p>'+(state.id===5?p().bio:'Лена вызывает бригаду. В палате наблюдения резко ухудшилось состояние пациентки.')+'</p>'+
 (other?'<div class="fact">Приём сохранён · '+nameOf(other.id)+'<br>После передачи вы вернётесь к тому же действию.</div>':'')+
 btn(state.id===5?'К срочному осмотру':'Войти в палату',state.id===5?"phase('visit')":'startCode()','full warn')+'</article>'
}
function leaveRoom(){
 let i=state.id,r=current()
 if(!r.done){r.page=state.phase;log('Приём отложен · '+nameOf(i));state.id=null;return phase('board')}
 r.end=state.minute;log(nameOf(i)+' · '+r.owner)
 if(!scheduled(i)){
  advance(state.minute+(i===5?15:30))
  if(state.paused){
   let prev=state.paused;state.paused=null;state.id=prev.id;advance(state.minute+prev.remaining)
   log('Приём возобновлён · '+nameOf(prev.id));return phase(prev.phase)
  }
 }else{
  state.phase='board';state.id=null
  let end=Math.max(state.minute+3,r.start+15)
  advance(end);r.end=state.minute
  if(state.phase==='alarm')return render()
 }
 state.id=null;phase('board')
}
function chart(i){
 let a=patients[i],r=state.records[i],active=state.phase==='board'&&!state.trip
 let action=state.id===i&&state.phase==='visit'&&scheduled(i)?btn('Карта боли и осмотр','open07()','full primary'):active&&scheduled(i)&&!done(i)&&state.minute>=arrivals[i]?
 (r?btn('Продолжить приём','resumeCase('+i+')','primary full'):btn(i===2?'Подойти в холл':'Вызвать на приём','invite('+i+')','primary full',unfinished()!=null)):''
 modal('ЭМК · 0'+(i+1),'<div class="dossier">'+face(i)+'<div><small>'+status(i)+'</small><h2>'+a.name+'</h2>'+a.age+' · '+a.work+'</div></div>'+action+orders08(i)+meeting08(i)+sheet07(i)+
 '<p class="trust97">Доверие · '+state.rpg.trust[i]+'/100</p><div class="quote">«'+a.line+'»</div><p>'+a.bio+'</p><div class="fact"><b>Цель пациента</b>'+a.goal+'</div>'+
 (r?'<p>Начало · '+time(r.start)+(r.end?'　Завершение · '+time(r.end):'')+'</p>'+
 r.facts.map(k=>'<div class="fact"><b>'+(r.evidence?.includes(k)?'✓ ':'')+a.facts[k][0]+'</b>'+a.facts[k][1]+'</div>').join('')+
 (r.consult?'<p>'+a.colleague+' · '+a.opinion+'</p>':'')+
 (r.transfer?'<p>'+r.transfer+'</p>':'')+(r.answer!=null?'<div class="strip">'+(r.done?'План':'Черновик')+' · '+a.choices[r.answer]+'</div>':'')+
 (i===6?codeReview():'')+'<p>'+(r.owner||'Приём открыт')+'</p><p>'+(r.note||'')+'</p><p>'+(r.result||'')+'</p>':'<p>Осмотр ещё не начат.</p>'))
}
function invite(i){
 if(unfinished()!=null||!waiting().includes(i)||state.trip)return
 state.id=i;state.trip={room:roomsById[i]};log(nameOf(i)+(i===2?' · Анна идёт в холл':' · вызов в кабинет'))
 render()
}
function resumeCase(i){state.id=i;phase(current().page||'visit')}
function transferLabel(i){return 'Запросить мнение · '+patients[i].colleague+(i===4?' · обезличено':'')}
function transfer(send=false){
 let i=state.id,r=current(),a=p(),staff=providers[i]
 if(send){
  if(r.transfer||!state.coverage[0])return;state.coverage[0]--
  r.transfer=time(state.minute)+' · '+cast[staff][0]+' принимает пациента с согласия. Анна проверяет итоговый план.'
  state.trip={room:[8,7,8,7,13,8,3,8][i],staff}
  log(a.name+' · передача специалисту');return phase('board')
 }
 if(r.consult||!state.coverage[0])return
 r.consult=true;state.coverage[0]--;let extra=Math.max(0,5-r.time)
 r.time=Math.max(0,r.time-5);state.reserve[0]-=extra
 spend(5)
}
function arrive(){
 let {staff,room}=state.trip,i=state.id
 state.trip=null
 if(!staff){
  state.records[i]={start:state.minute,time:15,facts:[],room}
  log(nameOf(i)+' · начало приёма');return phase('visit')
 }
 let r=current();r.room=room;r.accepted=cast[staff][0]
 log(r.accepted+' · передача принята')
 state.phase='visit'
 if(!r.consult&&staff===[3,1,5,6,2,4,5,1][i])r.consult=true
 spend(5)
}
function tape(){
 let r=current(),i=state.id
 return '<aside class="receipt"><em>● Лента обещаний</em><h2>'+time(state.minute)+' · Анна</h2>Команда · '+state.coverage[0]+' из 5<br>Резерв · '+state.reserve[0]+' мин<hr>'+
 (r?.accepted?'Передача принята · '+r.accepted+'<hr>':'')+
 (state.phase==='visit'&&scheduled(i)&&!r.transfer?btn('С согласия передать приём · '+cast[providers[i]][0]+' · '+cast[providers[i]][1]+' · 5 мин / 1 ресурс','transfer(true)','full',!state.coverage[0]):'')+
 agenda.filter(done).map(j=>'<p><b>'+nameOf(j)+'</b><br>'+state.records[j].owner+'</p>').join('')+
 (state.audit?'Рассылка остановлена':clues().length>=2&&scheduled(i)?btn('Сверить подписи','audit()','full'):'')+'</aside>'
}
function queue(){
 let w=waiting(),open=unfinished(),next=nextTime(),trip=state.trip
 if(trip)return '<em>Маршрут · '+stations[trip.room][2]+'</em><h2>'+p().name+'</h2><p>'+(trip.staff?cast[trip.staff][0]+' принимает пациента':'Анна и пациент встречаются')+'</p>'+btn('Завершить переход →','finishTrip()','primary full')
 return '<div class="flex"><em>Регистратура</em><em>✓ '+agenda.filter(done).length+' / 8</em></div><h2>В очереди · '+w.length+'</h2>'+
 (open!=null?btn('Продолжить · '+nameOf(open),'resumeCase('+open+')','primary full'):'')+
 w.map(i=>'<div class="row">'+btn(face(i)+'<span>'+nameOf(i)+'<br><small>'+status(i)+'</small></span>','chart('+i+')','dossierLink full')+
 btn(i===2?'Подойти в холл':'Вызвать в кабинет','invite('+i+')','primary full',open!=null)+'</div>').join('')+
 (!w.length&&open==null?'<p class="muted">'+(agenda.every(done)?'Все восемь историй завершены.':state.minute<500&&secondDay()?'В театре по соседству неделя премьеры. В понедельник в клинику один за другим придут те, чьи имена обычно напечатаны мелким шрифтом.':'Регистратура сообщит о поступлении.')+'</p>':'')+
 (next?btn('Далее · '+time(next)+' →','skip('+next+')',w.length||open!=null?'full':'primary full'):'')+
 (agenda.every(done)?btn('Закрыть смену →','closeDay()','full primary'):'')+
 (!state.audit&&clues().length>=2?btn('Проверить рассылку','audit()','full'):'')+
 Career.rail()+btn('С-дуга · учебная модель','training09()','full')+'<div class="slip"><em>'+time(state.events[0].at)+' · Событие</em><p>'+state.events[0].text+'</p></div>'
}
function floorHtml(){
 let labels=Object.entries(stations).filter(([n,a])=>a[2]&&n!=14).map(([n,[x,y,t,a,b]])=>
 '<button class="door '+(state.trip?.room==n?'target':'')+'" style="left:'+a/11+'%;top:'+b/6.19+'%" onclick="walkRoom('+n+')">'+t+'</button>').join('')
 return '<div class="shiftGrid"><div class="mapBox"><div class="viewport"><div class="board"><img src="art/floor.webp" alt="План клиники"><canvas width="2200" height="1238"></canvas>'+labels+'</div></div><nav class="lens">'+btn('−','resizeFloor(-.2)')+btn('◎ Анна','focusOn(0)')+btn('+','resizeFloor(.2)')+btn('Метки','toggleSigns()')+'</nav></div><aside class="panel rail">'+queue()+'</aside></div>'
}
function focusOn(id){focusId=id;followCam=true;centerUnit()}
function walkRoom(n){if(!state.trip){keys.clear();focusOn(0);go(hero,stations[n]);if(n===10)training09();else if(n===5)Career.open('story')}}
function selectUnit(id){
 if(id>=7)return chart(id-7)
 modal(cast[id][0],'<p>'+cast[id][1]+'</p><p>'+statusOf(units[id])+'</p>'+(id?'<p>Отношения · '+state.rpg.team[id]+'/100</p>'+btn('Команда',"Career.open(\'team\')",'full'):'')+btn('Показать на плане','pop.close();focusOn('+id+')','primary'))
}
const shades=['#4b6675','#bb6749','#917d74','#5c5651','#407c77','#63564a','#985343','#525065']
cast.splice(7,5,...patients.map((a,i)=>[a.name,'Пациент',shades[i],['#a4a095','#884d31','#d6caba','#533329','#372726','#ad9984','#573833','#412e25'][i],[4]]))
applySeason(state.rpg?.season||1)
function mountFloor(){
 scene='map';s={tour:true};initFloor()
 units.splice(7)
 for(let u of units)if(state.positions[u.id])u.p=state.positions[u.id]
 let trip=state.trip
 for(let i of agenda){
  if(arrivals[i]>state.minute||done(i))continue
  let r=state.records[i],id=7+i,spot=r?.room??(i===6?3:i===2?20:4)
  let pos=xy(nearest(...stations[spot]))
  if(!r&&scheduled(i)&&i!==2)pos=xy(nearest(...[[175,455],[255,415],null,[105,505],[350,385],null,null,[410,390]][i]))
  units.push({id,p:state.positions[id]||pos,route:[],stationary:true,phase:i,face:1,dy:0,female:[1,2,4,6].includes(i),label:status(i)})
 }
 if(trip){
  let patient=units.find(u=>u.id===7+state.id),to=stations[trip.room]
  focusId=units.indexOf(patient)
  let group=[hero,patient];if(trip.staff)group.push(units[trip.staff])
  group.forEach((u,j)=>{
   u.stationary=true;u.speed=210;u.label=j===1?'На приём':'В пути'
   go(u,[to[0]+[0,23,-23][j],to[1]])
  })
 }
 bindFloor(()=>{
  if(trip&&units.every(u=>!u.stationary||!u.route.length)){finishTrip();return true}
 })
}
function finishTrip(){
 if(!state.trip)return
 for(let u of units)if(u.stationary&&u.route.length)u.p=u.route.at(-1)
 remember();arrive()
}
function remember(){if(scene==='map')for(let u of units)state.positions[u.id]=u.p.slice()}
function closeDay(){
 if(!agenda.every(done))return
 advance(Math.max(1080,...due08()))
 state.id=null
 phase('report')
}
function dayReport(){
 let stats=agenda.map(i=>state.records[i]),waits=agenda.filter(scheduled).map(i=>state.records[i].start-arrivals[i])
 return '<div class="layout"><article class="panel"><small>Москва · '+dayLabel()+' 2032 / '+time(state.minute)+'</small><h1>Смена закрыта</h1><p>'+nameOf(5)+' передан в стационар. '+nameOf(6)+' — кровообращение восстановлено. Исход реанимации задан учебным сценарием.</p>'+
 agenda.map(i=>btn(time(state.records[i].start)+'　'+nameOf(i)+'<br><small>'+state.records[i].owner+'</small>','chart('+i+')','full')).join('')+'</article>'+
 '<aside class="receipt"><em>Анна Соколова · 08 / 08</em><h2>Итоги дня</h2>Среднее ожидание · '+Math.round(waits.reduce((a,b)=>a+b)/waits.length)+' мин<br>Самое долгое · '+Math.max(...waits)+' мин<hr>Передачи специалистам · '+stats.filter(r=>r.accepted).length+'<br>Прервано и продолжено · '+state.stops+'<br>Подстраховка при СЛР · '+state.urgent.filter(a=>a.k).length+' / 3<hr>Обещано звонков · '+stats.filter(r=>r.promised).length+'<br>Переработка · '+(state.minute-1080)+' мин<hr>'+btn(state.audit?'К контрольным звонкам':'Проверить рассылку →','epilogue()','primary full')+btn('Журнал дня','notifications()','full')+btn('Начать заново','restartShift()','full')+'</aside></div>'
}
function epilogue(){if(state.audit)return phase('follow');state.phase='follow';audit(true)}
function guide(){PC96.open()}
function renderShift(scroll){
 remember();cancelAnimationFrame(frameId);scene='';pop.close();Career.tick();keep()
 let map=state.phase==='board',later=['follow','revisit','phone','outcome','end'].includes(state.phase)
 desk.className=map?'onFloor':''
 let content=state.phase==='lab'?lab08():state.phase==='exam'?exam07():map?floorHtml():state.phase==='alarm'?alarm():state.phase==='report'?dayReport():body().replace('К очереди',state.paused?'Вернуться · '+nameOf(state.paused.id):'К очереди').replace('Две смены',secondDay()?'Смена 02':'Смена 01').replace('после обеих смен','после смены')
 if(state.phase==='report')content+='<div class="panel progress07"><p>С-дуга · сеансы '+(state.practice?.visits||0)+' · сравнения '+(state.practice?.passed||0)+' · полные случаи с зачётом '+(state.practice?.cases95||0)+'</p>'+skills08()+'</div>'
 if(state.phase==='visit'&&rounds[state.id]||state.phase==='exam'){
  let count=(current().orders||[]).filter(o=>!o.read&&o.due<=state.minute).length
  content=btn('Тесты и консилиум'+(count?' · готово '+count:''),"phase('lab')",count?'full warn':'full')+content
 }
 if(state.phase==='visit'&&scheduled(state.id))content+=btn('Практикум на фантоме · С-дуга','training09()','full')
 if(state.phase==='outcome')content=Career.outcome(state.id)+compare07(state.id)+content
 if(state.phase==='end')content=Career.report(true)+content+agenda.map(compare07).join('')
 if(state.phase==='report')content+=Career.report(false)
 if(state.phase==='visit'&&scheduled(state.id))content=Career.goalCard()+content
 if(state.phase==='plan'&&scheduled(state.id)){
  let h=current().sheet?.history.at(-1)
  content=btn(h?'Рабочая версия · '+files07[state.id].ideas[h.k]+'　/　Изменить':'Открыть осмотр и гипотезы','open07(3)','full')+content
 }
 desk.innerHTML='<header><a href="./index.html?v=100">‹ PAIN CLINIC</a><small>'+(later?'Эпилог':'<b>'+time(state.minute)+'</b>　'+(secondDay()?'29 НОЯ · 02':'26 НОЯ · 01'))+'</small>'+
 (current()?btn('ЭМК','chart(state.id)','quiet'):'')+btn('Расписание','schedule()','quiet')+
 '<button id="news" class="quiet '+(state.unread?'warn':'')+'" onclick="notifications()">События '+(state.unread||'')+'</button>'+btn('Карьера'+(Career.available().length?' •':''),'Career.open()','quiet careerButton97')+btn('Кабинет врача','tools08()','quiet')+PC96.bar()+
 '</header><section>'+content+'</section><footer>'+(stored?'Автосохранение в браузере':'Сохранение недоступно')+' · Вымышленные случаи · Учебная игра, не руководство по лечению</footer>'
 if(map)mountFloor()
 if(scroll)scrollTo(0,0)
}
render()

// Skills lab is separate from patient care. No procedural outcome is inferred.
function training09(){
 let active=state.phase==='visit'&&scheduled(state.id)||state.phase==='board'&&!state.trip
 if(!active)return
 let nextAlarm=[840,930].find(t=>t>state.minute)
 let blocked=nextAlarm!=null&&nextAlarm<=state.minute+10
 modal('Практикум · С-дуга','<p>Отдельный фантом. Можно пройти полный случай или открыть тренажёр. Зачёт попадёт в отчёт смены. План лечения пациента в очереди не меняется.</p><p>Один сеанс занимает 10 игровых минут и одно окно команды. Время и ресурс списываются при открытии.</p>'+
 (blocked?'<p class="red">Команда недоступна перед срочным вызовом.</p>':!state.coverage[0]?'<p>На сегодня все окна команды заняты.</p>':'')+
 btn('Пройти полный случай','launch09(true)','full primary',blocked||!state.coverage[0])+
 btn('Открыть тренажёр','launch09()','full',blocked||!state.coverage[0]))
}
function launch09(full=false){
 if(!state.coverage[0]||state.trip||[840,930].some(t=>t>state.minute&&t<=state.minute+10))return
 state.coverage[0]--;advance(state.minute+10)
 state.practice??={visits:0,passed:0}
 state.practice.visits++
 log('Практикум на фантоме · 10 мин');render(false)
 modal('С-дуга · учебная модель','<iframe id="sim09" title="С-дуга" src="arm.html?v=100'+(full?'&amp;practice=choose':'')+'" ></iframe>','room09')
}
addEventListener('message',e=>{
 const f=pop.querySelector('#sim09')
 if(!pop.open||!f||e.source!==f.contentWindow||(location.protocol!=='file:'&&e.origin!==location.origin))return
 if(e.data?.type==='practice95'){
  const {key,score}=e.data
  if(!['L3','L4','L5','S1','IL','SI'].includes(key)||![95,100].includes(score))return
  state.practice.cases95=(state.practice.cases95||0)+1
  log('Полный случай · '+key+' · зачёт '+score+'/100')
  return render(false)
 }
 if(e.data!=='projected-ok')return
 state.practice.passed++
 log('С-дуга · проекции сопоставлены')
 render(false)
})
