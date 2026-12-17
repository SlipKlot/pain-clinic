'use strict'
// Only the integrated shift owns this campaign. Keep the original day index
// for the base game and carry a bounded snapshot between repeat runs.
const Career=(()=>{
 const cash=n=>n.toLocaleString('ru-RU')+' ₽'
 const cap=n=>Math.max(0,Math.min(100,n))
 const r=()=>state.rpg
 const has=k=>!!r().once[k]
 const who=[3,1,5,6,2,4,5,1]
 const over=()=>['report','follow','phone','outcome','revisit','end'].includes(state.phase)||state.phase.startsWith('audit')&&state.before==='follow'
 const free=()=>state.phase==='board'&&!state.trip
 const quiet=()=>free()&&unfinished()==null&&!agenda.every(done)
 const initial=()=>({run:1,cash:30000,doctor:50,clinic:50,load:20,team:[0,50,50,50,50,50,50],talent:[0,0,0],xp:0,assets:[],relics:[],past:[]})
 // Patient records are switched after script loading. Resolve names and goals at display time.
 function storyAt(id){
  const i=Number(id)
  if(i===4){
   const n=nameOf(3)
   return ['Два номера · '+n,'В заявлении на возврат указан рабочий телефон. В карте есть отдельная запись «'+n+' · связь только по личному номеру». Олег приостановил отправку ответа.',
    ['Согласовать с Олегом отдельный ответ на личный номер',n+' +8 · Олег +7 · 1 000 ₽',{p3:8,t6:7,cash:-1000}],
    ['Анна сама сверит контакт и подготовит ответ',n+' +10 · нагрузка +6',{p3:10,load:6}]]
  }
  if(i===5){
   const n=nameOf(4)
   return [n+' · Своими словами','«Моя цель — '+patients[4].goal+'. Не хочу в следующий раз опять объяснять всё сначала». Ирина предлагает обсудить формат встречи.',
    ['С разрешения пациентки пригласить Ирину на часть встречи',n+' +9 · Ирина +5',{p4:9,t2:5}],
    ['Подготовить личную памятку с целью пациентки',n+' +12 · нагрузка +4',{p4:12,load:4}]]
  }
  if(i===6){
   const row=stories[i]
   return [row[0],'В журнале звонков закрыта запись «'+nameOf(6)+'». '+row[1],...row.slice(2)]
  }
  return stories[i]
 }
 const stories=[
 ['Редактор на линии','В районном журнале готовят материал о боли. Редактор просит пять минут до сдачи номера.',
  ['Анна проверит текст сама','Репутация врача +4 · нагрузка +5',{doctor:4,load:5}],
  ['Предложить интервью всей команде','Клиника +3 · Олег +5 · 1 500 ₽',{clinic:3,t6:5,cash:-1500}]],
 ['Последняя пачка бумаги','Регистратор показывает пустой шкаф. На обороте старых типографских бланков проступают строчки чужого романа.',
  ['Заказать доставку до вечера','Олег +7 · 1 200 ₽',{t6:7,cash:-1200}],
  ['Вместе подготовить электронные памятки','Олег +3 · нагрузка +5 · клиника +2',{t6:3,load:5,clinic:2}]],
 ['Обед в ординаторской','Лена отложила обед. На столе две кружки давно остывшего чая. «Опять до вечера на печенье?»',
  ['Заказать обед на всю смену','Лена +8 · нагрузка −10 · 2 500 ₽',{t5:8,load:-10,cash:-2500}],
  ['Взять на себя часть документов','Лена +10 · нагрузка +6',{t5:10,load:6}]],
 ['Пять мнений','Артём и Павел спорят, что именно ограничивает движение пациента. Ирина кладёт на стол чистый лист. «А с какой фразы он сам начал?»',
  ['Попросить Ирину вести обсуждение','Ирина +8 · Артём +3 · Павел +3',{t2:8,t1:3,t3:3}],
  ['Лично собрать мнения в короткую записку','Врач +4 · нагрузка +5 · Павел +5',{doctor:4,load:5,t3:5}]],
 null,null, // 4 and 5 use this shift's patients
 ['Перевёрнутая «Я»','Олег принёс пробный оттиск. Анкеты и письма печатаются из одного шаблона. «Кто будет читать текст до того, как мы поставим вашу подпись?»',
  ['Ввести двойную сверку текстов','3 000 ₽ · клиника +4 · постоянная сверка со следующего цикла',{cash:-3000,clinic:4,t6:6}],
  ['Назначить Анну редактором','Врач +5 · нагрузка +5 · личная редактура со следующего цикла',{doctor:5,load:5}]],
 ['Пустая строка','После принятой передачи Илья нашёл в журнале старой типографии пустую строку для имени второго мастера. «А если оставлять здесь имя того, кто принял пациента?»',
  ['Сделать журнал передач общим','Илья +8 · клиника +3 · в следующих циклах +2 мин резерва',{t4:8,clinic:3}],
  ['Оставить дневник для разборов с наставником','Врач +3 · Илья +5 · в следующих циклах +1 опыт',{doctor:3,t4:5}]]
 ]
 const talents=[['Организация','+2 мин резерва за ступень сразу и при новом цикле'],['Разговор','+3 к доверию за ступень при согласовании цели'],['Делегирование','−2 нагрузки за ступень при принятой передаче']]
 const assets=[['Комната отдыха',6000,'Перерыв снимает ещё 10 нагрузки.'],['Шаблон записи',8500,'+4 мин резерва сразу и каждый цикл.'],['Пост координатора',11000,'Одно дополнительное окно команды за цикл. Активируйте его на плане, когда освободится место.']]
 function newRun(base=initial(),order,season=base.run){
  const ids=order||[Math.floor(Math.random()*2),2+Math.floor(Math.random()*2)]
  state.rpg={...structuredClone(base),season,base:structuredClone(base),ids,trust:Array(8).fill(50),once:{},entries:[],choices:{},opening:base.cash}
  const a=r()
  state.reserve[0]+=2*a.talent[0]+(a.assets.includes(1)?4:0)
  if(a.relics.includes('7.0'))state.reserve[0]+=2
  if(a.relics.includes('7.1'))post('Дневник наставника',{xp:1})
  if(a.relics.includes('6.0'))post('Двойная сверка',{clinic:2})
  if(a.relics.includes('6.1'))post('Личная редактура',{doctor:2,load:3})
  if(a.load>=40){state.reserve[0]-=3;post('Накопленная усталость · −3 мин резерва',{})}
  if(a.doctor>=65){state.reserve[0]+=3;post('Коллеги разгрузили расписание · +3 мин',{})}
  if(a.clinic>=65)post('Поддержка партнёров',{cash:3000})
 }
 const names={doctor:'Врач',clinic:'Клиника',load:'Нагрузка',xp:'Опыт',cash:'Баланс'}
 function post(title,changes){
  const a=r(),parts=[]
  for(const [k,v] of Object.entries(changes)){
   const target=k[0]==='p'?a.trust:k[0]==='t'?a.team:a
   const key=target===a?k:Number(k.slice(1)),old=target[key]
   target[key]=k==='cash'||k==='xp'?old+v:cap(old+v)
   const d=target[key]-old
   if(d)parts.push((names[k]||(target===a.team?cast[key][0]:nameOf(key)))+' '+(d>0?'+':'')+(k==='cash'?cash(d):d))
  }
  a.entries.unshift({title,at:over()&&state.phase!=='report'?'Эпилог':time(state.minute),change:parts.join(' · '),amount:changes.cash||0})
 }
 function once(key,fn){
  if(has(key))return
  r().once[key]=true;fn()
 }
 // Rapport and resolution are separate. A friendly call cannot validate an unresolved plan.
 function resolved(i){
  const v=state.records[i]
  return v.repaired||v.initial&&justified(i)
 }
 function recommended(i){
  const v=state.records[i]
  return scheduled(i)&&r().trust[i]>=70&&resolved(i)&&(!v.promised||v.kept)
 }
 function tick(){
  if(!state.rpg)newRun()
  const a=r()
  a.season??=1
  for(const i of agenda){
   const v=state.records[i]
   if(!v)continue
   const member='t'+who[i]
   if(v.consult&&!v.accepted)once('consult'+i,()=>post('Мнение коллеги · '+nameOf(i),{[member]:4}))
   if(v.meeting?.k!=null)once('meeting'+i,()=>post('Протокол консилиума · '+nameOf(i),{[member]:5,xp:1}))
   if(v.accepted)once('pass'+i,()=>post('Передача · '+nameOf(i),{['t'+providers[i]]:6,load:-3-a.talent[2]*2}))
   if(v.done&&v.end!=null)once('visit'+i,()=>{
    const normal=scheduled(i),reason=normal&&justified(i)&&v.initial
    const trust=(v.facts.length>=2?5:0)+(v.initial?4:-3)+(reason?4:0)+(normal&&v.start-arrivals[i]>60?-5:0)
    post('Визит · '+nameOf(i),{cash:normal?4000:0,load:normal?6:12,xp:1+Number(reason),doctor:v.initial?(normal?(reason?2:0):1):-2,['p'+i]:trust,[member]:normal?0:5})
   })
   if(v.follow)once('follow'+i,()=>{
    const missing=v.promised&&!v.kept,trust=v.promised?(v.kept?12:-18):0
    const change=trust+(v.repaired?7:0)+(!v.initial&&!v.repaired&&scheduled(i)?-6:0)
    const sound=resolved(i)
    post('Контакт · '+nameOf(i),{['p'+i]:change,doctor:missing?-5:v.repaired||v.kept&&sound?1:0,clinic:missing?-3:0,[member]:missing?-4:v.kept?3:0})
    if(scheduled(i)&&!v.initial&&!v.repaired)post('Запрос второго мнения · '+nameOf(i),{clinic:-2})
    if(recommended(i))post('Личная рекомендация · '+nameOf(i),{clinic:v.repaired?1:2})
    if(a.trust[i]<40)post('Повторное обращение в регистратуру · '+nameOf(i),{clinic:-3,load:3})
   })
  }
  if(state.audit)once('audit',()=>post('Проверка рассылки',state.audit==='early'?{clinic:6,t6:8,xp:2}:{clinic:-3,t6:-3,load:6}))
  if(state.practice?.cases95)once('sim',()=>post('Практикум С-дуги · зачёт',{xp:2,t4:4}))
  if(over()&&agenda.every(done))once('close',()=>{
   post('Аренда, зарплаты и материалы',{cash:-18000})
   const extra=Math.ceil(Math.max(0,state.minute-1080)/15)
   if(extra)post('Переработка · '+extra+' × 15 мин',{cash:-extra*(a.load>=70?450:300),load:2*extra})
  })
  if(a.load>=70)once('warning',()=>log('Высокая нагрузка. В «Карьере» доступен раздел восстановления.'))
  for(const n of available())once('story'+n,()=>log('В ординаторской · '+storyAt(n)[0]))
 }
 function available(){
  const a=r(),n=agenda.filter(i=>state.records[i]?.end!=null).length
  const ids=[]
  if(n>=1)ids.push(a.ids[0])
  if(n>=3)ids.push(a.ids[1])
  if(has('visit3')&&state.records[3].facts.includes(2)&&!has('follow3'))ids.push(4)
  if(has('visit4')&&has('goal4')&&!has('follow4'))ids.push(5)
  if(state.audit==='early'&&a.team[6]>=55&&has('follow6')&&!a.relics.some(v=>v.startsWith('6.')))ids.push(6)
  if(agenda.some(i=>state.records[i]?.accepted)&&a.team[4]>=55&&!a.relics.some(v=>v.startsWith('7.')))ids.push(7)
  return ids.filter(i=>a.choices[i]==null)
 }
 const safe=()=>free()||over()
 function choose(i,j){
  const a=r()
  if(!safe()||!available().includes(i)||![0,1].includes(j))return
  const [label,,effect]=storyAt(i)[j+2]
  if(effect.cash&&a.cash+effect.cash<0)return
  a.choices[i]=j
  if(i>=6)a.relics.push(i+'.'+j)
  post(storyAt(i)[0]+' · '+label,effect)
  log(storyAt(i)[0]+' · '+label)
  refresh('story')
 }
 function goal(){
  const i=state.id,v=current(),k='goal'+i
  if(state.phase!=='visit'||!scheduled(i)||has(k)||v.time+state.reserve[0]<2)return
  once(k,()=>{
   const cost=Math.max(0,2-v.time);v.time=Math.max(0,v.time-2);state.reserve[0]-=cost
   post('Общая цель · '+nameOf(i),{['p'+i]:9+3*r().talent[1]})
  })
  spend(2)
 }
 function goalCard(){
  const i=state.id,v=current()
  return '<div class="goal97"><b>Доверие '+r().trust[i]+'/100</b>　'+(has('goal'+i)?'Согласовано · '+p().goal:btn('Уточнить цель «'+p().goal+'» · 2 мин','Career.goal()','quiet',v.time+state.reserve[0]<2))+'</div>'
 }
 const mastered=()=>[...rootLevels.map(a=>a[0]),...Object.keys(rounds).flatMap(i=>['read'+i,'team'+i])].filter(k=>learned[k]).length
 const points=()=>Math.max(0,Math.min(9,1+Math.floor(r().xp/5)+Math.floor(mastered()/4))-r().talent.reduce((x,y)=>x+y,0))
 function improve(i){
  if(!safe()||!points()||!talents[i]||r().talent[i]>=3)return
  r().talent[i]++
  if(i===0)state.reserve[0]+=2
  post('Навык · '+talents[i][0]+' '+r().talent[i]+'/3',{})
  refresh('doctor')
 }
 function buy(i){
  const a=r()
  if(!free()||!assets[i]||a.assets.includes(i)||a.cash<assets[i][1])return
  a.assets.push(i)
  if(i===1)state.reserve[0]+=4
  post(assets[i][0],{cash:-assets[i][1]})
  refresh('budget')
 }
 function restore(type){
  const a=r()
  if(!quiet()||has(type))return
  if(type==='rest'){
   if([840,930].some(t=>t>state.minute&&t<=state.minute+10))return
   once(type,()=>post('Перерыв · 10 минут',{load:a.assets.includes(0)?-25:-15}))
   advance(state.minute+10)
  }else if(type==='extra'&&a.assets.includes(2)&&state.coverage[0]<5){
   once(type,()=>{state.coverage[0]++;post('Координатор освободил окно',{})})
  }else if(type==='cover'&&state.coverage[0]<5&&a.team.some(v=>v>=55)){
   const n=a.team.indexOf(Math.max(...a.team))
   once(type,()=>{state.coverage[0]++;post(cast[n][0]+' берёт дополнительную задачу · окно +1',{['t'+n]:-4})})
  }else if(type==='pay'&&a.cash>=2000){
   once(type,()=>post('Помощь с документацией',{cash:-2000,load:-12}))
  }else return
  refresh(type==='cover'?'team':'doctor')
 }
 function refresh(tab){render(false);open(tab)}
 const mood=v=>v>=70?'риск выгорания':v>=45?'напряжение':'в рабочем ритме'
 const meter=(name,value,hot=false)=>'<div class="meter97 '+(hot?'hot97':'')+'"><div>'+name+'<b>'+value+'</b></div><progress max="100" value="'+value+'"></progress></div>'
 function rail(){
  const a=r(),n=available().length
  return '<div class="rail97"><button onclick="Career.open()" class="profile97"><span>Анна · '+(1+Math.floor(mastered()/4))+' ур.</span><b>'+cash(a.cash)+'</b></button>'+meter('Нагрузка · '+mood(a.load),a.load,a.load>=70)+'<div class="duo97">'+meter('Врач',a.doctor)+meter('Клиника',a.clinic)+'</div>'+
   (n?btn('Ординаторская · '+n+' '+(n===1?'событие':'события'),"Career.open('story')",'full warn'):'')+
   (points()?btn('Развить навыки · '+points(),"Career.open('doctor')",'full'):'')+'</div>'
 }
 function doctor(){
  const a=r()
  return '<div class="hero97"><small>Главный врач · цикл '+a.run+'</small><h2>Анна Соколова</h2><p>Опыт '+a.xp+'　/　Свободные очки '+points()+'</p>'+meter('Нагрузка · '+mood(a.load),a.load,a.load>=70)+'</div>'+
  '<p>Одно очко на старте, ещё по одному за каждые 5 опыта и 4 отметки обучения. Максимум 9. Повышение навыка доступно на плане и в итогах.</p>'+
  talents.map(([t,d],i)=>'<div class="item97"><b>'+t+' · '+a.talent[i]+'/3</b><p>'+d+'.</p>'+btn('Повысить · 1 очко','Career.improve('+i+')','quiet',!safe()||!points()||a.talent[i]>=3)+'</div>').join('')+
  '<h3>Восстановление</h3><p>На свободном плане между визитами каждое действие доступно один раз. При нагрузке от 70 возрастает цена переработки. После отдыха между циклами остаток от 40 уменьшает резерв на 3 минуты.</p>'+
  btn(has('rest')?'Перерыв использован':'Перерыв · 10 мин / −'+(a.assets.includes(0)?25:15)+' нагрузки',"Career.restore('rest')",'full',has('rest')||!quiet()||[840,930].some(t=>t>state.minute&&t<=state.minute+10))+
  btn(has('pay')?'Документы переданы':'Помощь с документами · 2 000 ₽ / −12 нагрузки',"Career.restore('pay')",'full',has('pay')||!quiet()||a.cash<2000)+
  (a.assets.includes(2)?btn('Координатор · вернуть окно',"Career.restore('extra')",'full',has('extra')||!quiet()||state.coverage[0]>=5):'')+'<hr>'+skills08()
 }
 function team(){
  const a=r()
  return '<h3>Команда</h3><p>При отношениях от 55 один коллега может взять дополнительную задачу раз за цикл. Доступно на свободном плане, если израсходовано хотя бы одно окно.</p>'+
   btn(has('cover')?'Поддержка получена':'Запросить поддержку · окно +1 / отношения −4',"Career.restore('cover')",'full',has('cover')||!quiet()||state.coverage[0]>=5||!a.team.some(v=>v>=55))+
   '<div class="duo97">'+cast.slice(1,7).map(([name,role],i)=>meter(name+' · '+role,a.team[i+1])).join('')+'</div>'+
   '<h3>Доверие пациентов</h3><p>На доверие влияют ожидание, обсуждение цели, собранные данные и выполнение обещаний. При доверии от 70 после планового приёма возможна рекомендация. Нужны обоснованный верный план или успешный пересмотр и выполнение данных обещаний. При доверии ниже 40 поступит повторное обращение в регистратуру.</p>'+
   '<div class="duo97">'+agenda.map(i=>meter(nameOf(i),a.trust[i],a.trust[i]<40)).join('')+'</div>'
 }
 function ledger(money){
  return r().entries.filter(e=>!money||e.amount).map(e=>'<div class="item97"><small>'+e.at+'</small>　'+e.title+'<p>'+e.change+'</p></div>').join('')||'<p>Записей пока нет.</p>'
 }
 function budget(){
  const a=r()
  return '<div class="hero97"><small>Бюджет клиники · игровые рубли</small><h2>'+cash(a.cash)+'</h2><p>На старте цикла '+cash(a.opening)+'</p>'+meter('Репутация клиники',a.clinic)+meter('Репутация Анны',a.doctor)+'</div>'+
  '<p>Каждый плановый визит приносит 4 000 ₽ независимо от выбора лечения. При закрытии дня списывается 18 000 ₽. За каждые начатые 15 минут переработки — 300 ₽, при нагрузке от 70 — 450 ₽. Долг не блокирует помощь пациентам.</p><p>В начале нового цикла репутация от 65 приносит бонус. Для клиники это 3 000 ₽, для Анны — 3 минуты резерва.</p>'+
  '<h3>Улучшения · покупка на плане</h3>'+assets.map(([t,c,d],i)=>'<div class="item97"><b>'+t+'</b><p>'+d+'</p>'+btn(a.assets.includes(i)?'Приобретено':'Купить · '+cash(c),'Career.buy('+i+')','quiet',!free()||a.assets.includes(i)||a.cash<c)+'</div>').join('')+
  '<h3>Движение средств</h3>'+ledger(true)
 }
 function story(){
  const a=r(),pending=available()
  return (pending.length?'':'<p>Новых разговоров пока нет. Доступные события зависят от решений и отношений с командой.</p>')+(!safe()?'<p>Ответить можно на плане, в отчёте или эпилоге.</p>':'')+
   pending.map(i=>{
    const [title,story,...choices]=storyAt(i)
    return '<div class="event97"><small>'+(i>=4?'Личная история':'Событие смены')+'</small><h2>'+title+'</h2><p>'+story+'</p>'+choices.map(([txt,note,cost],j)=>btn(txt+'<br><small>'+note+'</small>','Career.choose('+i+','+j+')','full',!safe()||!!cost.cash&&a.cash+cost.cash<0)).join('')+'</div>'
   }).join('')+
   Object.entries(a.choices).map(([i,j])=>'<div class="item97">✓ '+storyAt(i)[0]+'<p>'+storyAt(i)[j+2][0]+'</p></div>').join('')+
   (a.relics.length?'<h3>Наследие</h3>'+a.relics.map(id=>{const [i,j]=id.split('.');return '<p>'+storyAt(i)[0]+' · '+storyAt(i)[Number(j)+2][1]+'</p>'}).join(''):'')
 }
 function open(tab='doctor'){
  const tabs={doctor:'Врач',team:'Люди',budget:'Клиника',story:'События',ledger:'Журнал'}
  const body={doctor,team,budget,story,ledger:()=>ledger(false)}[tab]()
  modal('Карьера · '+r().run,'<nav class="nav97">'+Object.entries(tabs).map(([key,title])=>btn(title+(key==='story'&&available().length?' •':''),"Career.open('"+key+"')",key===tab?'primary':'')).join('')+'</nav>'+body,'career97')
 }
 function outcome(i){
  const a=r(),v=state.records[i]
  const line=v.promised&&!v.kept?'«Вы обещали позвонить. В следующий раз уточню, кто отвечает за связь».':scheduled(i)&&!v.initial&&!v.repaired?'В регистратуру поступил запрос на второе мнение.':recommended(i)?'Клинику порекомендовали знакомым.':a.trust[i]<40?'В регистратуру поступило повторное обращение.':v.kept?'Контакт состоялся в согласованном формате.':'Контакт закрыт.'
  return '<div class="panel outcome97">'+meter('Доверие · '+nameOf(i),a.trust[i])+'<p>'+line+'</p>'+pendingLink()+'</div>'
 }
 function pendingLink(){return available().length?btn('Ординаторская · непрочитанные истории '+available().length,"Career.open('story')",'full warn'):''}
 function report(final){
  const a=r(),net=a.cash-a.opening
  const title=a.load>=85?'Последний свет в окнах':a.clinic>=65?'По рекомендации':a.doctor>=65?'К Анне по записи':'Записи на полях'
  return '<article class="panel report97"><small>Карьера · цикл '+a.run+'</small><h2>'+(final?title:'Клиника к закрытию')+'</h2><p>Баланс '+cash(a.cash)+'　·　Итог цикла '+(net>0?'+':'')+cash(net)+'　·　Опыт '+a.xp+'</p><div class="duo97">'+meter('Анна',a.doctor)+meter('Клиника',a.clinic)+meter('Нагрузка',a.load,a.load>=70)+meter('Среднее доверие',Math.round(a.trust.reduce((x,y)=>x+y,0)/8))+'</div>'+pendingLink()+btn('Открыть журнал изменений',"Career.open('ledger')",'full')+
  (final?'<p>В следующей смене — другой состав пациентов. Две смены по восемь историй чередуются. Сохранятся навыки, отношения команды, репутация, бюджет и улучшения. Нагрузка снизится на 45. Доверие пациентов начнётся с 50.</p>'+btn('Следующая смена с карьерой →','Career.confirmNext()','primary full'):'')+
  a.past.map(h=>'<p>Цикл '+h.run+' · '+cash(h.cash)+' · врач '+h.doctor+' · клиника '+h.clinic+' · нагрузка '+h.load+'</p>').join('')+'</article>'
 }
 function confirmNext(){
  if(state.phase!=='end')return
  modal('Начать следующую смену?', '<p>Вас ждут восемь пациентов другой смены. Текущие карты закроются. В истории останутся итоги пяти последних циклов.'+(available().length?' Непрочитанные события этой смены закроются.':'')+'</p>'+btn('Продолжить карьеру','Career.next()','full primary'))
 }
 function next(){
  if(state.phase!=='end'||!agenda.every(i=>state.records[i]?.follow))return
  const a=r(),b=initial()
  for(const k in b)b[k]=structuredClone(a[k])
  b.past=[{run:b.run,cash:b.cash,doctor:b.doctor,clinic:b.clinic,load:b.load},...b.past].slice(0,5)
  b.run++;b.load=Math.max(0,b.load-45)
  newDay(b,undefined,(a.season||1)+1);render()
 }
 function restart(){const a=r();newDay(a.base,a.ids,a.season||1);render()}
 return {newRun,tick,rail,open,goal,goalCard,report,outcome,choose,improve,buy,restore,restart,next,confirmNext,available}
})()
