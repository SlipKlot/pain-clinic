'use strict'
const inShift=document.documentElement.hasAttribute('data-shift')
const desk=document.getElementById('desk'),pop=document.getElementById('pop'),key=inShift?'pain.shift.06':'pain.signature.1'
const rota=[[3,0,4,1],[5,2,7,6]],all=rota.flat()
const blank=()=>({day:0,id:null,phase:'board',records:{},calls:[],audit:'',coverage:[2,2],reserve:[10,10],urgent:[],scene:0})
let state=blank(),stored=true
try{state=JSON.parse(localStorage.getItem(key))||blank()}catch{stored=false}
const p=()=>patients[state.id],rec=()=>state.records[state.id],list=()=>inShift?agenda:rota[state.day],done=i=>state.records[i]?.done
function keep(){try{localStorage.setItem(key,JSON.stringify(state))}catch{stored=false}}
function btn(t,f,cl='',locked=false){return '<button '+(locked?'disabled':'')+' class="'+cl+'" onclick="'+f+'">'+t+'</button>'}
const face=(i,c='')=>'<div class="face '+c+'" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100+'%" role="img" aria-label="'+patients[i].name+'"></div>'
function modal(t,html,cl=''){pop.className=cl;pop.innerHTML='<div class="flex"><h2>'+t+'</h2>'+btn('Закрыть ×','pop.close()','quiet')+'</div>'+html;if(!pop.open)pop.showModal();pop.scrollTop=0}
pop.onclose=()=>{if(!pop.open)pop.replaceChildren()}
function story(i){
 const a=patients[i]
 modal(a.title,'<div class="dossier">'+face(i)+'<div><small>Карта 0'+(i+1)+' · '+a.age+' '+(i===3||i===5?'года':i===6?'год':'лет')+'</small><h3>'+a.name+'</h3><p class="muted">'+a.work+'</p></div></div><div class="quote">«'+a.line+'»</div><p>'+a.bio+'</p><div class="fact"><b>Личная цель</b>'+a.goal+'</div>'+btn('Все истории','library()','quiet'))
}
function how(){modal('Как устроена глава','<p>Две смены и контрольные звонки через несколько недель. Выберите пациента, соберите факты, предложите план и назначьте ответственного за связь.</p><p>На обычный приём есть 15 игровых минут. Резерв на смену — 10 минут и две консультации коллег. Чтение историй не расходует время. Срочная помощь всегда доступна.</p><p>Сравните цели пациентов и сообщения в журнале. Поспешное решение можно исправить при повторном обращении. В учебной реанимации команда подхватит пропущенные действия.</p><p>Сохранение этой главы отдельно от первой смены. Карточки содержат вымышленные истории.</p>'+btn('Начать главу заново','askReset()','warn'))}
function askReset(){if(inShift)return restartShift();modal('Сбросить «Чужую подпись»?','<p>История этой главы будет заменена. Первая смена сохранится.</p>'+btn('Сбросить главу','state=blank();render()','warn'))}
const source={ng193:'https://www.nice.org.uk/guidance/ng193',ng65:'https://www.nice.org.uk/guidance/ng65',ng127:'https://www.nice.org.uk/guidance/ng127',cg147:'https://www.nice.org.uk/guidance/cg147',cg150:'https://www.nice.org.uk/guidance/cg150',rcuk:'https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-basic-life-support-guidelines'}
function sources(i){const k=patients[i].source;return '<a target="_blank" rel="noopener" href="'+source[k]+'">'+(k==='rcuk'?'RCUK · BLS 2025':'NICE · '+k.toUpperCase())+' ↗</a>'+({2:' · <a target="_blank" rel="noopener" href="https://www.nice.org.uk/guidance/ng226">NICE NG226 ↗</a>',4:' · <a target="_blank" rel="noopener" href="https://www.nice.org.uk/guidance/cg185">NICE CG185 ↗</a>',6:' · <a target="_blank" rel="noopener" href="https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/special-circumstances-guidelines">RCUK · особые обстоятельства ↗</a>',7:' · <a target="_blank" rel="noopener" href="https://ichd-3.org/8-headache-attributed-to-a-substance-or-its-withdrawal/8-2-medication-overuse-headache-moh/8-2-2-triptan-overuse-headache/">МКГБ-3 ↗</a>'}[i]||'')}
function phase(v){state.phase=v;render()}
function ledger(){
 let body=all.filter(i=>state.records[i]).map(i=>{
 let a=patients[i],r=state.records[i]
 return '<div class="report"><h3>'+a.name+'</h3>'+a.goal+'<p>'+(r.answer!=null?'Ваш план · '+a.choices[r.answer]:'')+'</p>'+(r.note?'<p class="strip">'+r.note+'</p>':'')+(r.sms?message(i):'')+(r.owner?'<p>Связь · '+r.owner+' · '+(r.follow?'ответ получен':'ожидает')+'</p>':'')+sources(i)+'</div>'
 }).join('')
 modal('Журнал решений',body||'<p>После первого приёма здесь появятся ваши наблюдения и обещания.</p>')
}
const clues=()=>all.filter(i=>state.records[i]?.sms)
function message(i){let goal=patients[i].goal;return '<p>В анкете · «'+goal+'»</p><p>В сообщении · «Гарантируем, что вы сможете <b>'+goal+'</b>». Подпись — А. Соколова.</p>'}
function ribbon(){
 if(inShift)return tape()
 return '<aside class="receipt"><em>● &nbsp; Лента обещаний</em><h2>Анна Соколова</h2>Консультации команды · '+state.coverage[state.day]+' / 2<br>Резерв · '+state.reserve[state.day]+' мин<hr>'+list().filter(done).map(i=>'<p><b>'+patients[i].name+'</b><br>'+state.records[i].owner+'</p>').join('')+'<hr>Сообщения для сверки · '+clues().length+(state.audit?'<p>Рассылка остановлена</p>':clues().length>=2?btn('Сверить подписи','audit()','full'):'<p>Найдите две копии сообщений, чтобы проверить подпись.</p>')+'</aside>'
}
function caseBoard(){
 let locked=state.day===1&&!done(5)
 let cards=list().map(i=>{
 let a=patients[i],r=state.records[i],urgent=a.urgent&&!done(i)
 let label=done(i)?'Приём завершён':urgent?'Срочно · новые симптомы':r?'Продолжить':a.room
 return btn(face(i)+'<div class="meta"><small>'+label+'</small><strong>'+a.name+' · '+a.age+'</strong><span>'+a.title+' / '+a.work+'</span></div>','openCase('+i+')','card '+(urgent?'warn':''),locked&&i!==5)
 }).join('')
 const finished=list().every(done)
 return '<div class="layout"><article><small>Глава 02 &nbsp; / &nbsp; Москва, ноябрь 2032</small><h1>Чужая подпись</h1><p class="intro">'+(locked?'Виктор сообщил о новых симптомах. Очередь приостановлена до экстренной оценки.':state.day?'Вторая смена. В холле уже спорят из-за очереди. В палате наблюдения ждёт реставратор, которая узнала наш старый станок.':'«Вы же обещали». Третий раз за утро вам показывают сообщение с вашей подписью. Вы его не писали. Выберите, кого принять первым, и выясните, откуда взялись обещания.')+'</p><div class="cards">'+cards+'</div><p class="muted">На каждого пациента — 15 минут. Врач может пересмотреть решение. При экстренном событии лимит отключается.</p>'+ (finished?btn(state.day?'Перейти к разбору':'Передать смену →','handover()','primary full'):'')+'</article>'+ribbon()+'</div>'
}
function openCase(i){
 if(done(i))return detail(i)
 state.id=i
 state.records[i]??={facts:[],time:15}
 phase('visit')
}
function historyBack(){if(inShift)return leaveRoom();state.id=null;phase('board')}
function portrait(i){let a=patients[i];return '<aside class="panel portrait">'+face(i,'big')+'<div><small>Карта 0'+(i+1)+'</small><h2>'+a.name+'</h2><p class="muted">'+a.work+' · '+a.age+'</p>'+btn('История пациента','story('+i+')','quiet')+'</div></aside>'}
function facts(){let a=p(),r=rec();return r.facts.map(k=>'<div class="fact"><b>'+a.facts[k][0]+'</b>'+a.facts[k][1]+'</div>').join('')+(r.consult?'<div class="fact"><b>'+a.colleague+'</b>'+a.opinion+'</div>':'')}
function inspect(k){
 let r=rec(),cost=k===3?5:[5,7,4][k],extra=Math.max(0,cost-r.time)
 if(extra>state.reserve[state.day])return
 if(k===3){if(inShift)return transfer();if(!state.coverage[state.day]||r.consult)return;state.coverage[state.day]--;r.consult=true}
 else{if(r.facts.includes(k))return;r.facts.push(k);if(k===(p().smsFact??2)&&p().sms&&!state.audit)r.sms=true}
 r.time=Math.max(0,r.time-cost);state.reserve[state.day]-=extra;if(inShift)return spend(cost);render(false)
}
function visit(){
 let a=p(),r=rec(),i=state.id
 let actions=a.facts.map(([t],k)=>[t,[5,7,4][k]]).concat([[inShift?transferLabel(i):state.id===4?'Ирина · без личных данных':a.colleague,5]]).map(([t,c],k)=>{
 let used=k===3?r.consult:r.facts.includes(k),extra=Math.max(0,c-r.time)
 return used?'':btn(t+' · '+c+' мин'+(extra?' (резерв '+extra+')':''),'inspect('+k+')','full',extra>state.reserve[state.day]||k===3&&!state.coverage[state.day])
 }).join('')
 return '<div class="layout case">'+portrait(i)+'<article class="panel"><small>'+a.room+'</small><h2>'+a.title+'</h2><div class="quote">«'+a.line+'»</div><p>'+a.bio+'</p>'+facts()+
 (a.urgent?'<p class="strip">Оценка срочности сейчас. Очередь остановлена.</p>':(inShift?btn('Карта боли · Осмотр · Гипотезы','open07()','primary full'):'')+'<em>Осталось '+r.time+' мин · Резерв '+state.reserve[state.day]+' мин</em>'+actions)+
 btn(a.resus?'Войти в палату →':a.urgent?'Определить срочность →':'Сформулировать решение →',a.resus?'startCode()':"phase('plan')",'primary full')+
 (a.urgent?'':btn('Вернуться к очереди','historyBack()','quiet'))+'</article>'+ribbon()+'</div>'
}
function options(arr,fn,offset){
 return arr.map((_,i)=>{let k=(i+offset)%arr.length;return btn('<em>0'+(i+1)+'</em>'+arr[k],fn+'('+k+')','full choice')}).join('')
}
function plan(){
 const i=state.id,a=p()
 return '<div class="layout case">'+portrait(i)+'<article class="panel"><small>'+a.title+' / Решение</small><h2>Что меняет план?</h2><p>'+a.bio+'</p>'+facts()+options(a.choices,'decide',(i*5+1)%3)+btn('К записи приёма',"phase('visit')",'quiet')+'</article>'+ribbon()+'</div>'
}
function decide(n){
 const a=p(),r=rec()
 r.answer=n;r.initial=n===0
 if(a.urgent&&n!==0){r.note='Срочный маршрут инициировал Илья.';return phase('rescue')}
 if(a.urgent){r.owner='Илья · передача в стационар';r.done=true;r.note='Срочная передача организована.';return phase('feedback')}
 r.evidence=[];phase('evidence')
}
function promise(){
 let d=state.day,used=list().filter(i=>state.records[i]?.owner==='Анна · перезвонить').length>=(inShift?2:1)
 return '<div class="layout case">'+portrait(state.id)+'<article class="panel"><small>Личное обещание</small><h2>Кто выйдет на связь?</h2><p>Цель пациента — '+p().goal+'.</p><div class="fact">'+p().choices[rec().answer]+'</div>'+(state.id===3?'<p class="strip">Игорь согласовал только личный номер. Олег ведёт переписку по претензии. Медицинский план обсуждает врач.</p>':state.id===4?'<p class="strip">Ася выбирает, кто может с ней связаться. Обсуждение с коллегой до согласия обезличено.</p>':'')+'<p>В расписании '+(inShift?'два окна для личных звонков.':'есть одно окно для личного звонка.')+' Для передачи коллеге нужен свободный ресурс команды.</p>'+btn('Позвоню лично · '+(used?'окно занято':'есть окно'),'commitPlan(0)','full',!!used)+btn('С согласия пациента передать звонок коллеге · 1 консультация','commitPlan(1)','full',!state.coverage[d])+btn('Дать контакт клиники без обещания звонка','commitPlan(2)','full')+btn('Пересмотреть план',"phase('plan')",'quiet')+'</article>'+ribbon()+'</div>'
}
function commitPlan(k){
 let r=rec()
 if(k===1)state.coverage[state.day]--
 if(state.id===2&&!r.initial)r.note='Врач и Лена сразу оценили состояние Лидии и обеспечили приватность. Разговор о дальнейшей помощи предстоит исправить.'
 if(state.id===3)r.note='Медицинская связь — только по личному номеру, согласованному с Игорем.'
 r.owner=['Анна · перезвонить',(state.id===3?'Дежурный врач':p().colleague)+' · связаться','Пациент свяжется сам'][k];r.promised=k!==2;r.done=true
 if(p().sms&&!state.audit&&r.facts.includes(p().smsFact??2))r.sms=true
 historyBack()
}
function handover(){
 if(!list().every(done))return
 if(!state.day){state.day=1;historyBack();return}
 if(!state.audit)return audit(true)
 phase('follow')
}
function audit(late=false){
 if(late)for(let i of all)if(patients[i].sms)state.records[i].sms=true
 state.before=state.phase;state.late=late;phase('audit')
}
function trace(n){
 if(n!==1){state.late=true;keep();return modal('Олег нашёл общий шаблон','<p>В журнале отправки нет ручного ввода. Сопоставьте глаголы в анкете с текстом гарантии. Пока шла проверка, очередь звонков выросла.</p>')}
 state.audit=state.late?'late':'early'
 if(state.audit==='early')state.coverage[state.day]=Math.min(inShift?5:2,state.coverage[state.day]+1)
 phase('auditEnd')
}
function compare(){
 return '<article class="panel"><small>Служебная проверка</small><h1>Кто дал обещание?</h1><div class="cards">'+clues().map(i=>'<div class="receipt"><em>'+patients[i].name+'</em>'+message(i)+'</div>').join('')+'</div><h3>Как проверить причину?</h3>'+options(['Запросить объяснения у лечащих врачей по каждой подписи.','Проверить, откуда шаблон гарантии берёт фразу. Остановить рассылку и связаться с получателями.','Проверить вручную только жалобу Игоря.'],'trace',0)+'</article>'
}
const emergency=[
 ['Нет нормального дыхания','В палате после введения препарата появились осиплость, свистящее дыхание и резкое падение давления. При подозрении на анафилаксию ещё до остановки кровообращения команда вызвала скорую помощь и ввела адреналин внутримышечно. Сейчас Светлана не реагирует, редкие судорожные вдохи, пульса нет.',
 ['Немедленно начать СЛР. Лена сообщает диспетчеру об остановке кровообращения, Артём приносит автоматический наружный дефибриллятор (АНД).','Сначала подключить монитор и дождаться уточнения ритма.','Подождать, восстановится ли дыхание после отдельных вдохов.'],
 'Лена начинает компрессии, Артём сообщает диспетчеру об ухудшении и организует доставку АНД.','Редкие агональные вдохи не являются нормальным дыханием. Команда начинает СЛР без ожидания монитора.'],
 ['АНД · разряд не показан','Пока Артём наклеивал электроды, компрессии продолжались. Во время анализа никто не касался Светланы. АНД сообщает, что разряд не показан. Признаков жизни нет. Коллеги параллельно проводят расширенную реанимацию и работают с вероятной обратимой причиной.',
 ['Сразу возобновить СЛР, следовать подсказкам АНД.','Приостановить компрессии до следующего анализа АНД.','Считать отсутствие разряда признаком восстановления кровообращения.'],
 'Артём без задержки возобновляет компрессии.','Решение АНД о разряде не подтверждает восстановление кровообращения.'],
 ['Кровообращение восстановлено','После следующего цикла появились движения. Команда подтвердила пульс и измерила артериальное давление. Скорая помощь прибыла. Конкретный триггер реакции неизвестен.',
 ['Продолжить оценку дыхательных путей, дыхания и кровообращения, мониторинг и передачу бригаде с хронологией и списком препаратов.','Отменить транспортировку после появления пульса, наблюдать до конца смены.','Передать только название предполагаемого аллергена как подтверждённую причину.'],
 'Лена передаёт бригаде хронологию и лист назначений, команда продолжает мониторинг.','После восстановления кровообращения помощь продолжается. Подозреваемый триггер ещё требует проверки.']
]
function startCode(){state.scene=0;state.urgent=[];phase('code')}
function codeScene(){
 const n=state.scene,row=emergency[n],last=state.urgent[n-1]
 return '<div class="layout case">'+portrait(6)+'<article class="panel"><em>Экстренное событие · '+(n+1)+' / 3</em><div class="screen"><div class="status '+(n===2?'ok':'')+'">'+row[0]+'</div></div>'+(last?'<div class="fact">'+(last.k===0?'Команда выполнила ваше решение.':emergency[n-1][3])+'</div>':'')+'<p>'+row[1]+'</p>'+options(row[2],'rescueStep',n+1)+'</article><aside class="receipt"><em>Учебная пауза</em><h2>Вся команда здесь</h2>Очередь приостановлена. Время чтения не влияет на исход.<hr>Вы координируете действия. Технические этапы расширенной реанимации выполняют коллеги.</aside></div>'
}
function rescueStep(k){
 state.urgent.push({k})
 if(++state.scene<3)return render()
 let r=rec();r.done=true;r.owner='Лена · передача в стационар';r.initial=state.urgent.every(v=>v.k===0);r.note='Кровообращение восстановлено. Госпитализирована живой.';phase('codeEnd')
}
function codeReview(){
 return state.urgent.map(({k},n)=>'<div class="report"><em>'+(k===0?'Ваше решение':'Команда подстраховала')+'</em><p>'+emergency[n][2][k]+'</p>'+(k===0?'':'<p class="red">'+emergency[n][3]+'</p>')+emergency[n][4]+'</div>').join('')
}
function rescue(){
 return '<div class="panel"><em>Подстраховка команды</em><h2>'+p().title+'</h2><p>'+p().return+'</p><div class="fact">'+p().why+'</div>'+btn(p().repair,'repairUrgent()','full primary')+'</div>'
}
function repairUrgent(){let r=rec();r.done=true;r.repaired=true;r.owner='Илья · передача в стационар';phase('feedback')}
function follow(){
 let remaining=all.filter(i=>!state.records[i].follow)
 return '<div class="layout"><article><small>Через несколько недель</small><h1>На другом конце</h1><p>Кто-то дождался вашего звонка. Кто-то вернулся сам. Выберите карту, чтобы узнать, что изменилось.</p><div class="cards">'+all.map(i=>{
 let a=patients[i],r=state.records[i]
 return btn(face(i)+'<div class="meta"><small>'+(r.follow?'Закрыто':a.urgent||a.resus?'Из стационара':r.promised?'Обещана связь':'Входящий звонок')+'</small><strong>'+a.name+'</strong><span>'+a.goal+'</span></div>',r.follow?'detail('+i+')':'call('+i+')','card')
 }).join('')+'</div>'+(remaining.length?'':btn('Разобрать главу →',"phase('end')",'full primary'))+'</article><aside class="receipt"><em>Контрольные контакты</em><h2>Осталось '+remaining.length+' из 8</h2>У Анны два окна для личного разговора. Пропущенный звонок не отменяет клиническую помощь.<hr>Окон осталось · '+(2-state.calls.length)+'</aside></div>'
}
function call(i){
 if(inShift&&checkReturn08(i))return
 state.id=i;let a=p(),r=rec()
 if(a.urgent||a.resus){r.follow=true;r.result=r.initial||a.resus?a.out:a.later;return phase('outcome')}
 if(r.owner.startsWith('Анна')&&state.calls.length<2)return phase('phone')
 r.kept=!!r.promised&&!r.owner.startsWith('Анна')
 if(r.initial){r.follow=true;r.result=justified(i)?a.out:'На контрольном приёме коллега заново уточнил пропущенные данные. '+a.out;phase('outcome')}else phase('revisit')
}
function dial(k){
 let r=rec()
 if(!k)state.calls.push(state.id)
 r.kept=!k
 if(!r.initial)return phase('revisit')
 r.result=(justified(state.id)?'':'Команде понадобилась дополнительная беседа для проверки плана. ')+p().out;r.follow=true;phase('outcome')
}
function second(i){
 const a=patients[i]
 return state.records[i].answer===2&&a.other?a.other:[a.return,a.repair]
}
function revisit(){
 let a=p(),r=rec()
 return '<div class="layout case">'+portrait(state.id)+'<article class="panel"><small>Повторное обращение</small><h2>'+a.title+'</h2><div class="quote">«'+second(state.id)[0]+'»</div><p>Ваше первое решение</p><div class="strip">'+a.choices[r.answer]+'</div><p>'+a.facts[a.source==='cg150'?1:0][1]+'</p>'+options([second(state.id)[1],'Сохранить прежний план и сообщить, что новых данных недостаточно.'],'rethink',state.id%2)+'</article><div class="receipt"><em>Обратная связь</em><h2>'+r.owner+'</h2>'+communication(r)+'</div></div>'
}
function rethink(k){
 let a=p(),r=rec();r.repaired=k===0;r.follow=true;r.result=r.repaired?a.later:'В регистратуре поступил запрос на копию карты и второе мнение. Дальнейший результат вам неизвестен.';phase('outcome')
}
function communication(r){return r.promised?(r.kept?'Связались, как договорились.':'Звонок пропущен. Пациенту пришлось позвонить самому.'):'Договорённости о звонке не было.'}
function summary(i){
 let a=patients[i],r=state.records[i]
 return '<h3>'+a.name+' · '+a.title+'</h3><p>Цель — '+a.goal+'.</p>'+(a.resus?codeReview():'<p>Первый план · '+a.choices[r.answer]+'</p>'+(r.repaired?'<p class="strip">Пересмотрено · '+second(i)[1]+'</p>':'')+proof(i)+'<div class="fact">'+a.why+'</div>')+
 (r.result?'<p>'+r.result+'</p>':'')+(a.urgent||a.resus?'':'<p>'+communication(r)+'</p>')+
 '<details><summary>Что можно было узнать</summary>'+a.facts.map(([t,l],k)=>'<p><em>'+(r.facts.includes(k)?'Открыто':'За кадром')+'</em> · '+l+'</p>').join('')+'</details><p>'+sources(i)+'</p>'
}
function detail(i){
 let r=state.records[i];modal(patients[i].name,r.follow?summary(i):'<p>'+r.owner+'</p><p>'+(r.note||patients[i].choices[r.answer])+'</p><small>Продолжение после обеих смен</small>')
}
function end(){
 let regular=all.filter(i=>!patients[i].resus),arr=regular.map(i=>state.records[i]),first=arr.filter(r=>r.initial).length,repaired=arr.filter(r=>r.repaired).length,promises=arr.filter(r=>r.promised),kept=promises.filter(r=>r.kept).length,assists=state.urgent.filter(a=>a.k!==0).length
 return '<div class="layout"><article class="panel"><small>Итоги главы · решение за решением</small><h1>'+(first===7?'Вторая строка':repaired?'Право передумать':'Открытые вопросы')+'</h1><p>'+ (state.audit==='early'?'Вы обнаружили подмену до конца смены. Команда успела остановить рассылку и предупредить пациентов.':'Ошибка шаблона обнаружена с опозданием. Олег и Анна задержались, чтобы обзвонить получателей.')+'</p><p>Светлана вернулась в мастерскую. Утром в клинике появился конверт. В нём — латунная литера «Я» и записка «Подписывайте ею только то, что в ваших силах».</p>'+all.map(i=>'<details class="report"><summary>'+patients[i].name+' · '+patients[i].title+'</summary>'+summary(i)+'</details>').join('')+'</article><aside class="receipt"><em>Лист разбора</em><h2>Две смены</h2>Первичный план по сценарию · '+first+' / 7<hr>Выбор ключевых фактов · '+regular.filter(i=>!patients[i].urgent&&justified(i)).length+' / 6<hr>Пересмотрено · '+(first===7?'не требовалось':repaired+' / '+(7-first))+'<hr>Выполнено обещаний · '+(promises.length?kept+' / '+promises.length:'обещаний не было')+'<hr>СЛР · пациентка спасена<br>Подстраховка команды · '+assists+' / 3<hr>Результаты относятся к сценарию игры. Оценки квалификации нет.'+btn('Пройти заново','askReset()','full')+'</aside></div>'
}
function body(){
 switch(state.phase){
 case 'board':return caseBoard()
 case 'visit':return visit()
 case 'plan':return plan()
 case 'promise':return promise()
 case 'evidence':return evidenceView()
 case 'code':return codeScene()
 case 'codeEnd':return '<article class="panel intro"><small>Передача завершена</small><h1>Светлана жива</h1><p>Бригада приняла пациентку. В этой учебной сцене благоприятный исход задан заранее. Разбираем действия, а не вероятность выживания.</p>'+codeReview()+btn('К очереди','historyBack()','primary full')+'</article>'
 case 'rescue':return rescue()
 case 'feedback':return '<article class="panel intro"><h1>Передача принята</h1><p>'+p().why+'</p><p>'+rec().note+'</p>'+btn('Возобновить приём','historyBack()','primary')+'</article>'
 case 'audit':return compare()
 case 'auditEnd':return '<article class="panel intro"><em>Рассылка остановлена</em><h1>Чужая подпись</h1><p>Шаблон сообщения подставлял поле «Цель пациента» после слова «Гарантируем». Вы отключили рассылку. Олег сверяет получателей, Анна согласует с ними новый текст.</p><p>'+(state.audit==='early'?'Команда сэкономила время на разборе обращений. Восстановлено до одного окна консультации.':'Из-за поздней сверки обзвон придётся закончить после смены.')+'</p>'+btn('Продолжить','afterAudit()','primary')+'</article>'
 case 'follow':return follow()
 case 'phone':return '<article class="panel intro"><em>Звонок Анны</em><h1>'+p().name+'</h1><p>Вы обещали связаться лично. Цель — '+p().goal+'. Коллега просит вас разобрать архив.</p>'+btn('Сначала выполнить обещание','dial(0)','full primary')+btn('Заняться архивом и пропустить звонок','dial(1)','full')+'</article>'
 case 'revisit':return revisit()
 case 'outcome':return '<div class="layout case">'+portrait(state.id)+'<article class="panel">'+summary(state.id)+btn('Следующая карта',"phase('follow')",'primary full')+'</article><div class="receipt">Цель пациента<hr>'+p().goal+'</div></div>'
 case 'end':return end()
 }
}
function afterAudit(){if(inShift)return phase(state.before);phase(state.day===1&&list().every(done)?'follow':state.before)}
function render(scroll=true){
 if(inShift)return renderShift(scroll)
 pop.close();keep()
 desk.innerHTML='<header><a href="./index.html">‹ PAIN CLINIC</a><small>Чужая подпись &nbsp; / &nbsp; '+(['follow','revisit','phone','outcome','end'].includes(state.phase)?'Эпилог':'Смена 0'+(state.day+1))+'</small>'+btn('8 историй','library()','quiet')+btn('Тренировка СЛР','drill()','quiet')+btn('Журнал','ledger()','quiet')+btn('Правила','how()','quiet')+'</header><section>'+body()+'</section><footer>'+(stored?'Прогресс главы сохраняется в этом браузере.':'Сохранение недоступно.')+' Вымышленные случаи. Учебная игра, не руководство по лечению. &nbsp; · &nbsp; POCUS MOSCOW GAMES</footer>'
 if(scroll)scrollTo(0,0)
}
if(!inShift)render()

function library(){
 modal('Истории пациентов',patients.map((a,i)=>btn(face(i)+'<span>'+a.name+' · '+a.title+'</span>','story('+i+')','full dossierLink')).join(''))
}
function drill(n=0,answers=[]){
 let row=emergency[n],value=JSON.stringify(answers)
 if(n===3)return modal('Светлана спасена','<p>Смоделировано восстановление кровообращения и передача бригаде. В кампании результат тренировки не учитывается.</p>'+answers.map((k,i)=>'<div class="report"><em>'+(k?'Вмешался коллега':'Решение принято')+'</em><p>'+emergency[i][2][k]+'</p>'+(k?'<p>'+emergency[i][3]+'</p>':'')+emergency[i][4]+'</div>').join('')+btn('Ещё раз','drill()','full'))
 modal('Тренировка СЛР · '+(n+1)+' / 3','<em>'+row[0]+'</em>'+(n&&answers[n-1]?'<div class="fact">'+emergency[n-1][3]+'</div>':'')+'<p>'+row[1]+'</p>'+row[2].map((_,i)=>{let k=(i+n+1)%3;return btn(row[2][k],'drill('+(n+1)+','+value+'.concat('+k+'))','full')}).join(''))
}
function evidence(i){
 let a=patients[i],r=state.records[i]
 if(a.urgent||a.resus)return true
 return (a.pairs||[a.keys||[0,1]]).some(pair=>pair.every(k=>r.facts.includes(k)))
}
function evidenceView(){
 let a=p(),r=rec()
 return '<div class="layout case">'+portrait(state.id)+'<article class="panel"><small>Проверка решения</small><h2>На что вы опираетесь?</h2><p>'+a.choices[r.answer]+'</p><p>Выберите два факта, которые важнее всего для проверки первой версии. Можно принять решение в условиях неопределённости.</p>'+
 [0,1,2].map(n=>(n+state.id)%3).map(k=>[a.facts[k],k]).map(([[t,l],k])=>r.facts.includes(k)?btn((r.evidence.includes(k)?'✓ ':'')+l,'markEvidence('+k+')','full '+(r.evidence.includes(k)?'primary':'')):'<p class="muted">Не изучено · '+t+'</p>').join('')+
 btn(r.evidence.length===2?'Зафиксировать обоснование':'Продолжить с неполными данными',"phase('promise')",'full primary')+btn('Вернуться к расспросам',"phase('visit')",'quiet')+'</article>'+ribbon()+'</div>'
}
function markEvidence(k){
 let v=rec().evidence
 if(v.includes(k))v.splice(v.indexOf(k),1)
 else {if(v.length===2)v.shift();v.push(k)}
 render(false)
}
function justified(i){
 let a=patients[i],r=state.records[i]
 return evidence(i)&&(a.urgent||a.resus||(a.pairs||[a.keys||[0,1]]).some(pair=>pair.every(k=>r.evidence?.includes(k)&&r.facts.includes(k))))
}
function proof(i){
 let a=patients[i]
 if(a.urgent||a.resus)return ''
 return '<div class="fact"><b>'+(justified(i)?(state.records[i].initial?'Ключевые факты отмечены':'Ключевые факты отмечены, но решение требует пересмотра'):'Обоснование можно усилить')+'</b>'+(a.pairs?.find(pair=>pair.every(k=>state.records[i].evidence?.includes(k)))||a.keys||[0,1]).map(k=>a.facts[k][1]).join(' ')+'</div>'
}
