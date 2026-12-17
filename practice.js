'use strict'
// Separate educational outcomes from the geometry of the phantom.
const people95=[
 ['Наталья Орлова, 54 года','Преподаёт историю. Боль по передней поверхности бедра мешает подниматься в аудиторию. «Я хочу снова вести урок стоя».'],
 ['Игорь Лебедев, 47 лет','Инженер. После нескольких месяцев боли ведёт дневник ходьбы. «До метро дохожу, а назад уже вызываю такси».'],
 ['Мария Фомина, 39 лет','Редактор. Боль в ноге нарушает сон. «Если станет хуже, я могу сказать об этом прямо во время процедуры?»'],
 ['Павел Соколов, 58 лет','Работает в типографии. Боль от ягодицы до стопы мешает закончить смену. «Предыдущая процедура помогла ненадолго».'],
 ['Галина Белова, 63 года','Библиотекарь. В последние месяцы стала чаще останавливаться при ходьбе. «Хочу дойти до парка с внуком».'],
 ['Андрей Мельников, 44 года','Архитектор. Долгое сидение усиливает боль в области таза. «Раньше я мог работать за чертежами весь вечер».']
]
const events95=[
 ['Медсестра','«Состояние без изменений. Как оформляем серию?»'],
 ['Пациент','«Остановитесь, пожалуйста. Я больше не хочу продолжать».'],
 ['Пациент','«Только что нога резко ослабла. Не могу поднять стопу».'],
 ['Рентгенолаборант','«На основном мониторе пропало изображение. На резервном осталась только запись».']
]
const plans95=[
 ['Зафиксировать ожидаемую картину и передать серию на контроль команды.','В учебной записи виден ожидаемый след. Зафиксируйте наблюдение. По одной серии нельзя подтвердить безопасность вмешательства.'],
 ['Приостановить процедуру, сообщить о нетипичном распространении и пересмотреть ситуацию с командой.','Неожиданный след требует остановки и оценки. При подозрении на артериальный кровоток процедуру прекращают. По симуляции нельзя устанавливать тип сосуда.'],
 ['Прекратить процедуру по просьбе пациента, оценить состояние и обсудить дальнейший план.','Пациент отозвал согласие. Команда останавливается, оценивает состояние и документирует разговор.'],
 ['Немедленно остановиться, позвать помощь и организовать срочную оценку нового неврологического дефицита.','Внезапная слабость требует немедленной медицинской оценки независимо от вида контраста. Сообщите команде время появления симптома и его динамику.'],
 ['Остановиться до восстановления и проверки визуализации. Сообщить о сбое.','Запись не показывает текущее положение иглы. Остановите действия, оцените состояние пациента и сообщите о потере визуализации.']
]
const key95=(k,s)=>'pc.practice.095.'+k+(s<0?'R':'L')
function past95(k,s){
 try{return JSON.parse(localStorage.getItem(key95(k,s)))||{}}catch{return {}}
}
function intro95(){
 const i=$('case95').selectedIndex,[name,text]=people95[i]
 $('name95').textContent=name;$('story95').textContent=text
 const r=past95($('case95').value,+$('side95').value)
 $('history95').textContent=r.count?'Самостоятельных попыток · '+r.count+'　Лучший результат · '+r.best+'/100　Зачётов · '+r.passed:'Самостоятельных попыток пока нет'
}
function setup95(){
 for(const [k,t] of library92)$('case95').add(new Option(t,k))
 $('open95').onclick=()=>{
  $('case95').value=lesson92?.key||(mode===2?'SI':['L3','L4','L5'][level])
  $('side95').value=side;intro95();$('choose95').showModal()
 }
 $('case95').onchange=$('side95').onchange=intro95
 $('random95').onclick=()=>{
  $('case95').selectedIndex=Math.floor(Math.random()*6)
  $('side95').selectedIndex=Math.floor(Math.random()*2);intro95()
 }
 $('begin95').onclick=()=>{
  $('choose95').close();start93($('case95').value,+$('side95').value,true)
 }
 $('guide95').onclick=()=>{
  const e=exam93
  if(!e?.practice||e.submitted||PC96.level==='hard')return
  const [,,,a,b]=library92[e.i][side<0?2:3]
  e.practice.help=true;e.shots=[]
  P.x=e.start.x;P.y=e.start.y-e.origin[1];P.a=a;P.b=b
  align();setTravel(Math.round(e.start.distanceTo(e.goal)*10)/10)
  document.querySelector('.presets button').click()
  $('guide95').textContent='Повторить подсказку · без зачёта'
  $('count93').textContent='Позиция урока. Снимите две проекции. Подсказка отключает зачёт.'
 }
 const q=new URLSearchParams(location.search)
 if(!q.has('practice')||q.has('lesson')||q.has('exam')||q.has('contrast'))return
 $('open95').click()
 if(library92.some(([k])=>k===q.get('practice')))$('case95').value=q.get('practice')
 $('side95').value=q.get('side')==='left'?1:-1;intro95()
}
function mode95(on){
 document.body.classList.toggle('combined',on)
 $('brief93').hidden=on;$('brief95').hidden=$('guide95').hidden=!on
 $('stage95').textContent=on?'01 / 03':'Экзамен'
 $('submit93').textContent=on?'К серии →':'Сдать попытку'
}
function attach95(e){
 const [name,text]=people95[e.i]
 e.practice={help:false}
 mode95(true)
 $('brief95').innerHTML='<b>'+name+'</b>　'+text+'<br>Установите иглу и сохраните два ракурса без смещения. «К серии» фиксирует попытку. После этого изменить позицию нельзя.'
 $('guide95').textContent='Подставить позицию урока · без зачёта'
}
function launch95(e){
 const g=grade93(e),p=e.practice
 if(!g.rows[2][1]){
  $('count93').textContent='Сохраните два разных ракурса с неизменным положением иглы. Проверьте, что кончик виден в обоих кадрах.'
  return
 }
 e.submitted=true;p.tech=g
 const match=g.rows[0][1]
 // A miss is followed by an explicitly separate teaching vignette. Never
 // project a discogram or myelogram from an unrelated needle tip.
 const pool=match?(e.i===5?[4,7]:e.i===4?[6,0]:[0,1,5]):
  e.i===5?[4,7]:e.i===4?[2]:e.i===1?[3]:[0,1,5]
 const id=pool[Math.floor(Math.random()*pool.length)]
 p.item={id,s:side,v:3*Math.floor(Math.random()*200)+e.i}
 if(match)p.item.pose={i:e.i,tip:point(),dir:shaft()}
 else if(![2,3].includes(id))p.item.pose={i:e.i,tip:e.goal.clone(),dir:e.axis.clone()}
 p.archive=!match
 p.event=Math.random()<.45?0:1+Math.floor(Math.random()*3)
 p.expected=p.event?p.event+1:(id<5?1:0)
 series95(e,false)
}
function series95(e,replay){
 const p=e.practice
 cine94={mode:replay?'replay':'case',index:0,deck:[p.item],answers:[]}
 $('cine94').showModal();show94()
}
function screen95(c,item){
 const e=exam93,p=e.practice,replay=c.mode==='replay'
 $('serial94').textContent=replay?'Повтор':'02 / 03'
 $('dashboard94').innerHTML='<p>'+(p.archive?'Позиция вне учебной области. Для интерпретации показана отдельная серия из атласа.':'Положение вашей иглы зафиксировано. Тип распределения задан сценарием.')+' '+(replay?'':'Сравните раннюю и позднюю фазы и выберите ответ.')+'</p>'
 $('quit94').textContent=replay?'К разбору':'Прервать'
 if(replay)$('task94').innerHTML=explain94(item.id)
 else $('commit94').textContent='Зафиксировать ответ →'
}
function decision95(answer){
 stop94()
 const e=exam93,p=e.practice,[actor,phrase]=events95[p.event]
 p.answer=answer
 $('serial94').textContent='03 / 03'
 $('dashboard94').innerHTML='<div class="event95"><strong>'+people95[e.i][0]+'</strong><p>'+actor+' сообщает '+phrase+'</p></div>'
 const task=$('task94')
 task.innerHTML='<strong>Какое действие сейчас в приоритете?</strong><div class="actions95"></div><div class="row"><button class="primary" id="decide95" disabled>Принять решение и открыть разбор</button></div>'
 for(const i of shuffle94(plans95.map((_,i)=>i))){
  const b=document.createElement('button');b.textContent=plans95[i][0]
  b.onclick=()=>{
   p.choice=i
   for(const btn of task.querySelectorAll('.actions95 button'))btn.classList.toggle('on',btn===b)
   $('decide95').disabled=false
  }
  task.querySelector('.actions95').append(b)
 }
 $('decide95').onclick=()=>finish95(e)
 $('cine94').scrollTop=0
}
function finish95(e){
 const p=e.practice
 if(p.done||p.choice==null)return
 p.done=true;stop94();$('cine94').close()
 const g=p.tech,correct=p.answer===p.item.id,safe=p.choice===p.expected
 const rows=g.rows.slice(0,3).map(([w,ok,label,note],i)=>[[25,5,20][i],ok&&!p.help,label,p.help?'Позиция с подсказкой. Баллы за технику не начисляются.':note])
 rows.push([25,correct,'Серия','Ваш ответ — '+scenarios94[p.answer][0]+'.'],[25,safe,'Решение',safe?'Приоритет определён верно.':'Пересмотрите приоритет действий.'])
 const score=rows.reduce((a,[w,ok])=>a+(ok?w:0),0)
 p.score=score
 e.pass=!p.help&&rows[0][1]&&rows[2][1]&&correct&&safe
 const r=past95(e.key,side),count=(r.count||0)+1,best=Math.max(score,r.best||0)
 let saved=false
 if(!p.help)try{localStorage.setItem(key95(e.key,side),JSON.stringify({count,best,passed:(r.passed||0)+Number(e.pass)}));saved=true}catch{}
 result93(e,{...g,score,pass:e.pass,rows},count,best,saved)
 if(p.help)$('grade93').textContent='С подсказкой · '+score+'/50'
}
function review95(e,d){
 const p=e.practice,[actor,msg]=events95[p.event]
 const part=document.createElement('div');part.className='event95'
 const outcome=p.choice===p.expected?[
  'Команда сохранила обе проекции для совместного разбора.',
  'Команда остановила сценарий до следующего этапа и отметила нетипичное распространение.',
  'Пациент подтвердил, что его просьбу услышали. Команда прекратила процедуру.',
  'Вызвана помощь. Команда фиксирует время появления слабости и начинает срочную оценку.',
  'Команда заблокировала дальнейшие действия до восстановления визуализации.'
 ][p.expected]:'Инструктор остановил сценарий. Выбранное действие не решает первоочередную задачу.'
 const dual=p.item.id<5&&p.event?' Дополнительно сообщите о нетипичном распространении и сохраните всю серию.':''
 part.innerHTML='<b>'+people95[e.i][0]+'　·　'+(p.archive?'Серия из атласа':'Сценарий с вашей позицией')+'</b><p>'+actor+' '+msg+'</p><p>Вы выбрали — '+plans95[p.choice][0]+'</p><p>'+outcome+'</p><p><b>Приоритет</b>　'+plans95[p.expected][0]+'</p><p>'+plans95[p.expected][1]+dual+'</p>'+explain94(p.item.id)+'<br><button id="replay95">Повторить эту серию</button><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12002863/" target="_blank" rel="noopener">IPSIS · безопасность ↗</a>'
 d.append(part)
 $('replay95').onclick=()=>series95(e,true)
 d.insertAdjacentHTML('beforeend','<p>Зачёт требует самостоятельного попадания в учебную область, двух разных проекций, верной интерпретации и решения. Близость траектории даёт ещё 5 баллов. Учебная симуляция не оценивает готовность к работе с пациентом.</p>')
}
function close95(){
 if(cine94?.mode==='case'){
  if(!confirm('Прервать случай и выйти без сохранения?'))return
  leave93('')
 }
 stop94();$('cine94').close()
}
