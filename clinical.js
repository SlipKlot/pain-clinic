'use strict'
// Fictional requests. Durations are gameplay costs, not clinical turnaround standards.
const rounds={
0:[
 ['Повторная оценка пульса',5,'При повторном сравнении пульс на стопе справа слабее. В покое боли нет.',1],
 ['Сопоставить остановки и позу',8,'При остановке стоя боль проходит. Садиться для облегчения не приходится.',0],
 'Артём · невролог','Стеноз на МРТ заслуживает внимания. Но объясняет ли он облегчение без смены позы и различие пульса?',
 'Коллега заметил, что в направлении фигурирует только позвоночник. Придётся отдельно связаться с Борисом по поводу сосудистых симптомов.'],
1:[
 ['Дневник сна и активности',6,'Пробуждения во второй половине ночи. Движение приносит облегчение.',0],
 ['Запрос дерматологу с согласия',10,'В амбулаторной карте подтверждён псориаз.',1],
 'Павел · ортопед','На работе Алина поднимает противни. А как меняются скованность и ночная боль в отпуске?',
 'Алина приносит ещё одну запись о ночном пробуждении. На повторном приёме команда заново собирает воспалительный анамнез.'],
2:[
 ['Повторная оценка мобильности',5,'Команда подтверждает отсутствие падения. Сегодня перемещаться труднее обычного.',0],
 ['Оценка бытовых препятствий',7,'До квартиры шесть этажей. Лифт не работает, супруг не сможет помочь.',1],
 'Павел · ортопед','Что изменилось с утра? Даже при знакомой боли мне нужно знать, как она встаёт и кто поможет дома.',
 'Дочь звонит из подъезда. Перед следующим визитом требуется согласовать доступный маршрут.'],
3:[
 ['Повторный опрос после вмешательства',6,'Новой слабости и лихорадки не отмечает. За рулём опасается сонливости.',0],
 ['Сверка сообщения с анкетой',5,'В рассылке личную цель водителя превратили в обещание выхода на линию.',1],
 'Артём · невролог','Пока Олег ведёт претензию, кто разберёт бессонницу, сонливость и переносимость сидения?',
 'Игорь получил ответ по оплате, но всё ещё ждёт отдельного разговора о переносимости сидения и сонливости.'],
4:[
 ['Беседа наедине о границах согласия',5,'Пациентка просит не передавать личные сведения без согласования.',0],
 ['Сравнение сна и длительности репетиций',8,'После длинных репетиций хуже спит и отменяет следующие выступления. Днём устаёт.',1],
 'Павел · ортопед','Давайте пока без личных данных. Насколько долго удаётся удерживать инструмент? Что позволяет продолжить игру?',
 'Следующая встреча начинается с восстановления доверия. Состав участников предстоит согласовать заново.'],
7:[
 ['Подсчёт дней головной боли',6,'За последние четыре месяца в среднем 19 дней с головной болью в месяц.',0],
 ['Проверка календаря триптана',9,'В каждом месяце отмечено 12 отдельных дней приёма.',1],
 'Ирина · психиатр','Денис боится сорвать запись. Как учесть этот страх в плане, пока вы разбираете календарь?',
 'Организатор перенёс запись. У Дениса по-прежнему два календаря, и команде приходится сопоставлять их вместе с ним.']
}
const rootLevels=[
 ['L3','Передняя и медиальная поверхность бедра, область колена','Разгибание колена · четырёхглавая мышца · бедренный нерв (L2–L4)','Коленный, преимущественно L3–L4','M47 151L50 181 55 190'],
 ['L4','Медиальная поверхность голени и медиальная лодыжка','Разгибание колена · бедренный нерв. Тыльное сгибание стопы · глубокий малоберцовый нерв (L4–L5)','Коленный, преимущественно L3–L4','M52 194L52 211 49 238'],
 ['L5','Передненаружная поверхность голени и тыл стопы','Разгибание большого пальца · длинный разгибатель · глубокий малоберцовый нерв','Надёжного изолированного стандартного рефлекса нет','M43 199L43 217 46 244 44 254'],
 ['S1','Задняя поверхность голени и наружный край стопы','Подошвенное сгибание стопы · икроножная и камбаловидная мышцы · большеберцовый нерв (S1–S2)','Ахиллов, преимущественно S1','M174 196L177 212 175 239 180 253']
]
const films=[
 ['МРТ','Поясничный отдел · Т2','mri.jpg','Lumbar_MRI_t2-tse-rst-sagittal_09.jpg','Stillwaterising','CC0 1.0','publicdomain/zero/1.0','Проследите контуры тел позвонков и дисков. Это боковой сагиттальный срез. По одному кадру нельзя установить источник боли.'],
 ['КТ','Поясничный отдел · кость','ct.png','BurstSaL4LCT.png','James Heilman, MD','CC BY-SA 4.0','licenses/by-sa/4.0','Автор отметил взрывной перелом L4. Сравните высоту повреждённого тела с соседними позвонками.'],
 ['УЗИ','Коленный сустав','us.jpg','Knee_ultrasound_110331101733_1019530.jpg','Nevit Dilmen','CC BY-SA 3.0','licenses/by-sa/3.0','В авторском описании отмечен выпот в коленном суставе. Сопоставьте тёмные участки жидкости и более яркие окружающие структуры.']
]
function archive08(k=0){
 let [kind,label,path,file,author,license,url,tip]=films[k]
 modal('Архив снимков','<small>Учебные примеры · вне карт пациентов</small><nav class="switch08">'+films.map(([n],j)=>btn(n,'archive08('+j+')',k===j?'primary':'')).join('')+'</nav><h3>'+label+'</h3>'+
 '<div class="film08"><img id="filmImage" src="art/'+path+'" alt="'+kind+' · '+label+'"></div>'+
 '<label class="range08">Масштаб <input aria-label="Масштаб" type="range" min="100" max="300" value="100" oninput="document.getElementById(\'filmImage\').style.width=this.value+\'%\'"></label>'+
 '<label class="range08">Контраст <input aria-label="Контраст" type="range" min="60" max="200" value="100" oninput="document.getElementById(\'filmImage\').style.filter=\'contrast(\'+this.value+\'%)\'"></label>'+
 '<details><summary>Разбор кадра</summary><p>'+tip+'</p></details><p class="muted"><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:'+file+'">'+author+' · оригинал</a> / <a target="_blank" rel="noopener" href="https://creativecommons.org/'+url+'/">'+license+'</a></p>'+btn('К инструментам','tools08()','quiet'),'wide08')
}
function atlas08(k=0){
 let [level,skin,muscle,reflex,d]=rootLevels[k]
 modal('Атлас · L3–S1','<nav class="switch08">'+rootLevels.map(([n],j)=>btn(n,'atlas08('+j+')',k===j?'primary':'')).join('')+'</nav><div class="painGrid"><div class="atlas"><svg viewBox="0 0 220 286" aria-label="Условные ориентиры справа">'+human07(58,false)+human07(162,true)+'<path d="'+d+'" stroke="#ffb356" stroke-width="8" opacity=".86" fill="none" stroke-linecap="round"/><g text-anchor="middle" font-size="9" fill="#eedbc1"><text x="58" y="276">СПЕРЕДИ</text><text x="162" y="276">СЗАДИ</text></g></svg></div><div><small>Правая сторона</small><h2>'+level+'</h2><div class="fact"><b>Чувствительность</b>'+skin+'</div><div class="fact"><b>Движение и нерв</b>'+muscle+'</div><div class="fact"><b>Рефлекс</b>'+reflex+'</div></div></div><p class="muted">Показаны отдельные ориентиры. Зоны соседних корешков перекрываются, а мышцы получают волокна нескольких сегментов. <a href="https://www.msdmanuals.com/professional/multimedia/table/symptoms-of-common-radiculopathies-by-cord-level" target="_blank" rel="noopener">MSD Manual ↗</a></p>'+btn('Проверить себя','quiz08()','primary')+' '+btn('Инструменты','tools08()','quiet'),'wide08')
}
let learned={}
try{learned=JSON.parse(localStorage.getItem('pain.training.08'))||{}}catch{}
function earn08(key){
 learned[key]=true
 try{localStorage.setItem('pain.training.08',JSON.stringify(learned))}catch{}
}
function quiz08(k=rootLevels.findIndex(([n])=>!learned[n]),answer=-1){
 if(k<0)k=0
 if(answer===k)earn08(rootLevels[k][0])
 modal('Проверка локализации','<small>Учебная задача · вне приёма</small><h3>'+rootLevels[k][1]+'</h3><p>Какой корешок стоит проверить по этому ориентиру?</p>'+
 rootLevels.map(([n],j)=>btn(n,'quiz08('+k+','+j+')','full',answer===k)).join('')+
 (answer<0?'':answer===k?'<div class="fact">Верно · '+rootLevels[k][0]+'<br>'+rootLevels[k][2]+'</div>'+btn('Следующий вопрос','quiz08('+((k+1)%4)+')','primary full'):'<p class="red">Проверьте ориентир ещё раз.</p>')+btn('Сверить с атласом','atlas08('+k+')','quiet'))
}
function skills08(){
 let groups=[['Локализация',rootLevels.map(a=>a[0])],['Работа с результатами',Object.keys(rounds).map(i=>'read'+i)],['Командное решение',Object.keys(rounds).map(i=>'team'+i)]]
 let score=groups.flatMap(g=>g[1]).filter(k=>learned[k]).length
 return '<small>Анна Соколова · уровень '+(1+Math.floor(score/4))+'</small><h2>'+score+' / 16 навыков</h2>'+groups.map(([label,keys])=>{
 let n=keys.filter(k=>learned[k]).length
 return '<div class="skill08">'+label+' · '+n+' / '+keys.length+'<progress value="'+n+'" max="'+keys.length+'"></progress></div>'
 }).join('')+'<p class="muted">Каждые четыре отметки повышают игровой уровень. Ответьте на вопросы атласа, изучите результат до решения и запишите вывод консилиума. Для каждого пациента отметка даётся один раз. Прогресс сохраняется между сменами в этом браузере.</p>'
}
function tools08(){
 let entries=agenda.flatMap(i=>(state.records[i]?.orders||[]).map(o=>({i,o})))
 modal('Кабинет врача',btn('Атлас · дерматомы и миотомы','atlas08()','full primary')+btn('Снимки · МРТ / КТ / УЗИ','archive08()','full')+
 (entries.length?'<h3>Направления</h3>'+entries.map(({i,o})=>btn(nameOf(i)+' · '+rounds[i][o.k][0]+'<br><small>'+status08(o)+'</small>','chart('+i+')','full')).join(''):'')+'<hr>'+skills08())
}
const status08=o=>o.read?'Просмотрено':o.due<=state.minute?'Готово · '+time(o.due):'Ожидается к '+time(o.due)
function due08(){
 return agenda.flatMap(i=>(state.records[i]?.orders||[]).map(o=>o.due))
}
function notify08(m){
 for(let i of agenda)for(let o of state.records[i]?.orders||[])if(o.due===m)log(nameOf(i)+' · готово заключение «'+rounds[i][o.k][0]+'»')
}
function order08(k){
 if(state.phase!=='lab'||![0,1].includes(k))return
 let r=current(),test=rounds[state.id][k]
 r.orders??=[]
 if(r.orders.some(o=>o.k===k))return
 r.orders.push({k,due:state.minute+test[1]})
 log(p().name+' · запрос «'+test[0]+'»');spend(1)
}
function read08(i,k){
 let r=state.records[i],o=r.orders.find(v=>v.k===k)
 if(!o||o.due>state.minute||o.read)return
 o.read=state.minute
 if(!r.done){
  let fact=rounds[i][k][3]
  if(!r.facts.includes(fact))r.facts.push(fact)
  if(patients[i].sms&&fact===(patients[i].smsFact??2)&&!state.audit)r.sms=true
  earn08('read'+i)
 }else o.late=true
 keep()
 if(pop.open){render(false);chart(i)}else render(false)
}
function orders08(i,active=false){
 let r=state.records[i]
 if(!r||!rounds[i])return ''
 return [0,1].map(k=>{
  let [title,delay,text]=rounds[i][k],o=r.orders?.find(v=>v.k===k)
  if(!o)return active?btn(title+' · '+delay+' мин','order08('+k+')','full'):''
  return '<div class="fact"><b>'+title+'</b><small>'+status08(o)+'</small>'+
  (o.read?'<p>'+text+'</p>'+(o.late?'Получено после решения.':''):o.due<=state.minute?btn('Изучить результат','read08('+i+','+k+')','primary full'):active?btn('Дождаться · '+(o.due-state.minute)+' мин','spend('+(o.due-state.minute)+')','full'):'')+'</div>'
 }).join('')
}
function convene08(){
 if(state.phase!=='lab'||current().meeting||!state.coverage[0])return
 state.coverage[0]--;current().meeting={at:state.minute}
 log(p().name+' · консилиум');spend(4)
}
function minutes08(k){
 let r=current()
 if(!r.meeting||state.phase!=='lab')return
 r.meeting.k=k
 earn08('team'+state.id)
 render(false)
}
function meeting08(i,active=false){
 let a=patients[i],t=rounds[i],m=state.records[i]?.meeting
 if(!m)return active?btn('Собрать консилиум · 4 мин / 1 ресурс','convene08()','primary full',!state.coverage[0]):''
 let choices=[
  a.focus||({0:'Сопоставить пульс и условия остановки',1:'Сопоставить ночную боль и кожный анамнез',2:'Сопоставить мобильность и доступность жилья',3:'Проверить новые симптомы и обещание в рассылке',4:'Сверить условия согласия и переносимость репетиций',7:'Сопоставить дни боли и приёма триптана'})[i],
  'Сначала обсудить с пациентом его главную цель'
 ]
 return '<h3>Консилиум · '+time(m.at)+'</h3><div class="fact"><b>'+a.colleague+'</b>'+a.opinion+'</div><div class="fact"><b>'+t[2]+'</b>'+t[3]+'</div>'+
 (active?choices.map((v,k)=>btn((m.k===k?'✓ ':'')+v,'minutes08('+k+')',m.k===k?'full primary':'full')).join(''):'')+
 (m.k==null?'':'<p>Протокол · '+choices[m.k]+'</p>'+(m.k===1?'<div class="fact"><b>Цель пациента</b>'+a.goal+'</div>':active?'<p class="muted">Откройте оба результата выше, чтобы проверить эту версию.</p>':''))
}
function lab08(){
 let i=state.id
 return '<div class="layout"><article class="panel"><small>'+p().name+' / '+time(state.minute)+'</small><h2>Диагностический план</h2><p>Каждый запрос занимает одну минуту. Пока команда работает, можно продолжить беседу, осмотр или дождаться ответа.</p>'+orders08(i,true)+
 '<hr>'+meeting08(i,true)+btn('К осмотру и гипотезам','open07(3)','full')+btn('Продолжить беседу',"phase('visit')",'full primary')+'</article><aside class="receipt"><em>Смена · '+time(state.minute)+'</em><h3>Команда · '+state.coverage[0]+' / 5</h3>Ожидание и консилиум сдвигают часы смены. Резерв осмотра сохраняется. До решения откройте полученные результаты для обоснования плана.<hr>'+btn('Атлас','atlas08()','full')+btn('Учебные снимки','archive08()','full')+'</aside></div>'
}
function consequence08(i){
 let r=state.records[i]
 if(!r?.follow||!rounds[i])return ''
 let missed=r.orders?.some(o=>!o.read||o.late)
 return '<div class="fact"><b>Последствия решения</b>'+(!r.initial?rounds[i][4]+(r.repaired?' На повторной встрече план пересмотрен.':' Повторное решение требует обсуждения.'):'Первоначальный маршрут сохранён.')+(missed?' Часть результатов не вошла в первое решение. Команда выделила отдельный контакт для сверки.':'')+'</div>'
}
function checkReturn08(i){
 let r=state.records[i]
 if(!rounds[i]||r.checked08||!r.orders?.some(o=>!o.read||o.late))return false
 modal('Сверка перед звонком','<small>'+nameOf(i)+'</small><p>При первом решении часть результатов осталась без разбора. Просмотрите их перед повторным разговором.</p>'+
 r.orders.map(o=>'<div class="fact"><b>'+rounds[i][o.k][0]+'</b>'+rounds[i][o.k][2]+'</div>').join('')+
 btn('Отметить сверку и продолжить','finishReturn08('+i+')','primary full'))
 return true
}
function finishReturn08(i){
 let r=state.records[i]
 for(let o of r.orders)if(!o.read){o.late=true;o.read=state.minute}
 r.checked08=true;call(i)
}
