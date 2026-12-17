'use strict'
const PC96=(()=>{
 const store='pc.assist.096',modes=['easy','normal','hard']
 const titles=['Easy','Normal','Hard'],descriptions=['Следующий шаг через 5 секунд и полный FAQ','Самостоятельная игра и полный FAQ','Без подсказок и FAQ']
 const id=n=>document.getElementById(n)
 let level='normal',timer,tip,manual,marked,stored=true
 try{const saved=localStorage.getItem(store);if(modes.includes(saved))level=saved}catch{stored=false}
 document.documentElement.dataset.level=level
 const topics=[
 ['Начало',[
 ['С чего начать первую смену?','В главном меню выберите «Карьера · 2 смены». В 07:45 нажмите «Далее» до 08:00 и ещё раз до 08:20. После регистрации Бориса нажмите «Вызвать в кабинет». Время записи и время прихода могут различаться.'],
 ['Чем отличаются режимы?','Easy через 5 секунд показывает следующий шаг. При новом действии отсчёт начинается заново. Normal оставляет справочник. Hard убирает справочник, навигационные подсказки и подстановку иглы в полном случае. Во всех режимах одинаковые часы, задания, ресурсы и условия зачёта. Сложность можно изменить без перезапуска.'],
 ['Как управлять Анной?','Нажмите на свободный участок пола или используйте WASD и стрелки. Нажмите на сотрудника или пациента, чтобы открыть его сведения. Перетаскивайте план пальцем. Кнопки + и − меняют масштаб. «◎ Анна» возвращает камеру к врачу.'],
 ['Как сохранить игру и вернуться?','Смена и главы сохраняются раздельно в этом браузере. Откройте тот же раздел на том же устройстве. В главном меню «Продолжить» относится к первой главе. Для возврата в основную смену выберите «Карьера · 2 смены». При очистке данных сайта прогресс будет потерян. Незавершённая попытка на фантоме не сохраняется.'],
 ['Как начать заново?','В смене или главе 02 откройте настройки режима и выберите сброс. Действие потребует подтверждения. Для первой главы выберите «Глава 01 · Новая смена». Смена сложности не сбрасывает прогресс.']]],
 ['Смена',[
 ['Что нужно успеть за день?','Завершите восемь историй, включая срочные вызовы. Закройте смену, прочитайте отчёт, проверьте рассылку и откройте все восемь контрольных карт. Финальный разбор покажет последствия решений.'],
 ['Как идут часы и что делает «Далее»?','Чтение, движение и ожидание подсказки не расходуют игровое время. «Далее» переносит к следующему событию даже при непустой очереди. Часы идут также при действиях с указанной стоимостью. После 18:00 оставшиеся визиты можно закончить.'],
 ['Почему нельзя вызвать пациента?','Проверьте регистрацию в «Расписании». Закончите переход или нажмите «Продолжить» у отложенного приёма. Для Лидии доступно действие «Подойти в холл». Фигурка и строка расписания открывают электронную карту (ЭМК).'],
 ['Как расходуется время приёма?','Плановый визит даёт 15 минут. Расспросы занимают 5, 7 или 4 минуты, часть осмотра — 2, документ — 1. Перерасход покрывает общий резерв в 25 минут. При завершении учитываются минимум 3 минуты на запись и не менее 15 минут за визит.'],
 ['На что тратятся пять окон команды?','Мнение коллеги, передача визита, консилиум, порученный звонок и открытие тренажёра занимают по одному окну. Передача требует согласия пациента. Коллега принимает его, Анна проверяет итоговый план.'],
 ['Как действовать при тревоге?','Очередь приостановится. Откройте срочную сцену и завершите передачу. Игра вернёт вас к прерванному действию. В эпизоде СЛР чтение не влияет на исход. Для учебного разбора успешное спасение предусмотрено сюжетом.']]],
 ['Приём',[
 ['Как собрать данные и сформировать план?','Выслушайте пациента, изучите доступные факты. Через «Карту боли» откройте осмотр, исследования и гипотезы. Рабочую версию можно пересмотреть. «Сформулировать решение» открывает варианты плана.'],
 ['Как получить заключение или созвать консилиум?','В «Тестах и консилиуме» запрос занимает минуту. Вернитесь к беседе или дождитесь ответа. Откройте готовое заключение до решения. Консилиум занимает 4 минуты и одно окно команды. Статус направлений можно проверить в кабинете врача.'],
 ['Зачем отмечать два факта?','После выбора плана отметьте две изученные записи, на которые он опирается. Можно вернуться к расспросам или продолжить с неполными данными. Обоснование будет учтено при контрольном контакте.'],
 ['Кто отвечает за звонок?','В каждой смене карьеры Анна может взять два личных звонка. Поручение коллеге стоит одно окно команды. При выборе самостоятельного обращения пациента исходящий звонок не обещан. В эпилоге проверьте каждый контакт.'],
 ['Зачем сверять подписи?','Когда в картах появятся два сообщения об обещаниях, станет доступна проверка рассылки. Сопоставьте текст и цель пациента. Своевременная успешная проверка возвращает до одного окна команды. В конце дня доступен поздний разбор.']]],
 ['С-дуга',[
 ['Где открыть полный случай?','На плане смены нажмите «Рентген» или «С-дуга · учебная модель», затем «Пройти полный случай». Запуск занимает 10 игровых минут и одно окно. Перед тревогой доступ ограничен. Запуск из главного меню бесплатный и не меняет отчёт смены.'],
 ['Как управлять иглой и сохранить проекции?','Выберите «Точка входа» или настройте положение и наклон в панели иглы. Шкала глубины и W / S двигают иглу вдоль оси. Смена точки входа или наклона сбрасывает глубину. Для зачёта на фантоме снимите прямую и боковую проекции без смещения иглы. В серии контраста просмотрите раннюю и позднюю фазы. При отключённой анимации используйте кнопки фаз.'],
 ['Что происходит после «К серии»?','Позиция фиксируется. Сопоставьте раннюю и позднюю фазы, при необходимости увеличьте снимок. Выберите тип распространения и примите решение с учётом сообщения команды. При промахе серия из атласа отмечена отдельно.'],
 ['Как засчитать практикум?','За положение кончика даётся 25 баллов, за сходство траектории 5, за проекции 20, за распознавание и решение по 25. Все пункты кроме сходства траектории обязательны. Подстановка позиции урока исключает зачёт. При запуске внутри игры нажмите «Завершить практикум».'],
 ['Как пользоваться тренажёром отдельно?','Уроки показывают последовательность действий. Экзамен по игле оценивает технику. В сериях контраста есть атлас и экзамен на восемь примеров. Все изображения синтетические, сценарии условны. Тренажёр не оценивает клиническую квалификацию.']]],
 ['Главы',[
 ['Глава 01 · Как пройти историю Анны?','Распределите три очка навыков и выйдите на смену. Используйте план или «Далее». В диалогах выберите ответ кнопкой или цифрой. Сверяйтесь с журналом, следите за энергией, стрессом и обещаниями. В этой главе есть один резервный час и звонок в 18:00.'],
 ['Как попасть в учебную комнату?','На плане главы 01 откройте «Учёба». Пять станций доступны по желанию. Полный случай в рентген-операционной засчитывается как одна станция. Повторное прохождение не дублирует награду.'],
 ['Глава 02 · Почему другие ресурсы?','«Чужая подпись» — отдельная история с двумя сменами по четыре пациента. В каждой по два окна команды, 10 минут резерва и один личный звонок. Пройдите все карты дня, передайте смену и вернитесь к историям в эпилоге.'],
 ['Что меняет свободная прогулка?','Здесь можно изучить план, выбрать сотрудника и дать поручение. В «Рентгене» доступен бесплатный практикум. Прогулка не заменяет сохранение сюжетной главы. Вернуться в главное меню можно через меню прогулки.']]]
 ]
 if(document.documentElement.hasAttribute('data-shift')||id('game'))topics.push(['Карьера',[
 ['Где находится RPG?','Выберите «Карьера · 2 смены». Нажмите «Карьера» в верхней панели. На плане в ординаторской открываются события. Точка возле кнопки означает, что появился разговор.'],
 ['Как развивать Анну?','Одно очко доступно сразу. Каждые 5 единиц опыта и каждые 4 изученных навыка дают по одному дополнительному очку. На плане или в отчёте развивайте организацию, разговор и делегирование.'],
 ['От чего зависит доверие?','Согласуйте цель во время визита, соберите данные, обоснуйте решение и выполните обещание. Итог проверьте в контрольной карте. Вклад в доверие и репутацию виден в журнале карьеры.'],
 ['Как устроена экономика?','Плановый визит приносит 4 000 игровых рублей. Расходы за день составляют 18 000 плюс переработка. Покупки доступны на плане. Бюджет и репутация не ограничивают срочную помощь.'],
 ['Как снизить нагрузку?','Между приёмами в разделе «Врач» можно сделать перерыв или передать документы. В разделе «Люди» коллеги с отношениями от 55 могут вернуть окно команды. Высокая нагрузка увеличивает стоимость переработки.'],
 ['Что сохраняет новый цикл?','После восьми контрольных контактов откройте итоговый разбор. Вторая смена открывает восемь новых историй. Два состава пациентов чередуются. Навыки, команда, бюджет и репутация сохраняются. Сброс через настройки возвращает карьеру к началу текущего цикла.']
 ]])
 function picks(){
  return modes.map((m,i)=>'<button data-pick96="'+m+'" type="button" onclick="PC96.setLevel(this.dataset.pick96)" title="'+descriptions[i]+'">'+titles[i]+'</button>').join('')
 }
 function bar(home=false){
  return '<div class="bar96">'+(home?picks():'')+'<button class="rules96" onclick="PC96.open()">'+(home?'<span class="faq96">Правила · FAQ</span><span class="onlyHard96">Режим</span>':'<span class="level96"></span><span class="faq96"> · FAQ</span>')+'</button></div>'
 }
 function labels(){
  document.documentElement.dataset.level=level
  document.querySelectorAll('[data-pick96]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pick96===level?'true':'false'))
  document.querySelectorAll('.level96').forEach(b=>b.textContent=level.toUpperCase())
  if(id('mode96'))id('mode96').textContent=level.toUpperCase()+(level==='hard'?'':' · FAQ')
 }
 function setLevel(m,write=true){
  if(!modes.includes(m))return
  level=m
  if(write)try{localStorage.setItem(store,m)}catch{stored=false}
  if(manual?.open)fill()
  labels();queue()
 }
 function open(){
  if(!manual)return
  fill();labels();if(!manual.open)manual.showModal()
  manual.scrollTop=0
 }
 function fill(){
  const root=id('game'),shift=document.documentElement.hasAttribute('data-shift')
  let active=id('film')?3:shift?1:id('desk')||root&&scene!=='title'?4:0
  manual.innerHTML='<div class="head96"><span>PAIN CLINIC　 /　 1.0</span><button id="close96" aria-label="Закрыть справочник">Закрыть ×</button></div><h2>Режим игры</h2><div class="switch96">'+picks()+'</div><p>'+descriptions[modes.indexOf(level)]+'. Прогресс и правила начисления баллов сохраняются.'+(stored?'':' Настройка действует до перезагрузки.')+'</p>'+
  (level==='hard'?'':'<h2>Правила · FAQ</h2><input type="search" id="search96" placeholder="Найти вопрос или слово" aria-label="Поиск в FAQ"><div id="tabs96"></div><div id="entries96"></div>')+
  (id('desk')?'<button id="restart96">'+(shift?'Начать смену заново':'Сбросить главу 02')+'</button>':'')
  id('close96').onclick=()=>manual.close()
  if(id('restart96'))id('restart96').onclick=()=>{manual.close();askReset()}
  if(level==='hard')return
  function entries(){
   const norm=t=>t.toLowerCase().replaceAll('ё','е').replaceAll('‑','-')
   const q=norm(id('search96').value.trim())
   id('tabs96').innerHTML=topics.map(([t],i)=>'<button aria-pressed="'+(!q&&active===i)+'">'+t+'</button>').join('')
   Array.from(id('tabs96').children).forEach((b,i)=>b.onclick=()=>{active=i;id('search96').value='';entries()})
   const list=q?topics.flatMap(t=>t[1]).filter(row=>q.split(/\s+/).every(v=>norm(row.join(' ')).includes(v))):topics[active][1]
   id('entries96').innerHTML=list.map(([t,a],i)=>'<details '+(!i?'open':'')+'><summary>'+t+'</summary><p>'+a+'</p></details>').join('')||'<p>Совпадений нет. Попробуйте «резерв» или «звонок».</p>'
  }
  id('search96').oninput=entries;entries()
 }
 function next(){
  const pick=(sel,txt)=>[txt,Array.from(document.querySelectorAll(sel)).find(b=>!b.disabled&&b.getClientRects().length)]
  const act=(fn,txt)=>pick('button[onclick^="'+fn+'"]',txt)
  if(id('game')){
   if(scene==='title')return act('startShift','Начните с «Одной смены». Чтобы потренироваться отдельно, выберите полный случай.')
   if(scene==='map'){
    if(s.tour)return ['Нажмите на пол для движения. Выберите сотрудника, чтобы дать поручение.']
    if(hero?.visit!=null)return ['Анна идёт в кабинет. Дождитесь перехода.']
    return act('openScene('+dest()+')','Далее — '+rooms[dest()]+'. '+goals[s.step]+'.')
   }
   if(scene===7)return id('game').querySelector('[onclick="auto()"]')?act('auto','Распределите три очка кнопками «+» или выберите автоматический вариант.'):act('advance','Очки распределены. Выйдите на смену.')
   if(scene==='end')return act('journal','Проверьте записи в журнале или вернитесь в главное меню.')
   return [scene===10?'Запустите полный случай или откройте свободный тренажёр.':'Прочитайте реплику и выберите действие. Варианты можно выбрать цифрами на клавиатуре.']
  }
  if(id('film')){
   if(exam93){
    if(!travel)return pick('#advance','Выберите точку входа и наклон. Для продвижения используйте шкалу глубины или W и S.')
    const same=exam93.shots.filter(f=>f.tip.distanceTo(point())<.05&&f.entry.distanceTo(entry)<.05)
    for(const [axis,sel,title] of [['z','.presets button:first-child','прямую'],['x','.presets button:last-child','боковую']]){
     if(same.some(f=>Math.abs(f.axis[axis])>.996))continue
     if(Math.abs(projector().Z[axis])>.996)return pick('#save93','Сохраните '+title+' проекцию с видимым кончиком иглы.')
     return pick(sel,'Выберите '+title+' проекцию, не перемещая иглу.')
    }
    if(exam93.practice)return pick('#submit93','Перейдите к серии. Положение иглы зафиксируется.')
    return cloud&&P.fill===100?pick('#submit93','Можно сдать попытку и открыть разбор.'):['Проверьте серию контраста и дождитесь завершения фазы перед сдачей.']
   }
   if(lesson92)return ['Изучите пояснение этапа. Используйте ползунок и кнопку перехода, когда просмотр завершён.']
   return pick('#open95','Откройте полный случай или выберите пошаговый урок в списке «Уроки С-дуги».')
  }
  const r=state.records[state.id],f=r?.sheet
  switch(state.phase){
   case 'board':{
    if(!inShift){
     if(list().every(done))return act('handover','Все карты заполнены. Перейдите к следующему этапу.')
     if(state.day&&!done(5))return act('openCase(5)','Откройте срочную карту Виктора.')
     return ['Откройте любую незавершённую карту в списке пациентов.']
    }
    if(state.trip)return act('finishTrip','Встреча уже назначена. Дождитесь прибытия или завершите переход.')
    const i=unfinished(),j=waiting()[0]
    if(i!=null)return act('resumeCase('+i+')','Продолжите отложенный приём. Вас ждёт '+nameOf(i)+'.')
    if(j!=null)return act('invite('+j+')',nameOf(j)+' уже в клинике. '+(j===2?'Подойдите в холл.':'Нажмите «Вызвать в кабинет».'))
    if(agenda.every(done))return act('closeDay','Завершены все восемь историй. Закройте смену и прочитайте отчёт.')
    return act('skip(','Очередь пуста. Нажмите «Далее», чтобы перейти к событию в '+time(nextTime())+'.')
   }
   case 'alarm':return pick('.intro button','Очередь на паузе. Откройте срочный эпизод. Данные текущего приёма сохранены.')
   case 'visit':{
    if(p().urgent||p().resus)return pick('article .primary','Откройте срочное действие под описанием случая.')
    if(inShift&&r.orders?.some(o=>!o.read&&o.due<=state.minute))return act("phase('lab')",'В «Тестах и консилиуме» готово заключение. Изучите его до решения.')
    if(r.facts.length<2&&document.querySelector('button[onclick^="inspect("]:not([disabled]):not([onclick="inspect(3)"])'))return ['Выберите вопрос под описанием пациента. Для обоснования плана понадобятся два факта.']
    if(inShift&&!f?.history.length)return act('open07()','Откройте карту боли, изучите осмотр и выберите рабочую гипотезу.')
    return act("phase('plan')",'Проверьте, достаточно ли данных, и нажмите «Сформулировать решение».')
   }
   case 'exam':{
    if(!f.tab&&!f.seen.length)return ['Выберите область на схеме или в списке. Затем перейдите к осмотру.']
    if(f.tab===3)return f.history.length?act("phase('plan')",'Версия записана. Вернитесь к беседе или сформулируйте решение.'):['Сопоставьте данные приёма и выберите рабочую версию. Её можно изменить.']
    return pick('article > button.primary','Изучите нужные данные в пределах оставшегося времени, затем нажмите «Далее».')
   }
   case 'lab':
    if(r.orders?.some(o=>!o.read&&o.due<=state.minute))return act('read08','Откройте готовый результат, чтобы он попал в карту.')
    return [r.orders?.some(o=>!o.read)?'Пока готовится ответ, продолжите беседу или нажмите «Дождаться».':'Выберите нужный запрос или вернитесь к беседе. Проверьте доступные окна команды.']
   case 'plan':return ['Сопоставьте варианты с целью пациента и выберите план.']
   case 'evidence':
    if(r.evidence.length===2)return act("phase('promise')",'Два факта отмечены. Зафиксируйте обоснование.')
    if(r.facts.length<2)return ['Можно вернуться к расспросам или продолжить с неполными данными.']
    return ['Отметьте ещё '+(2-r.evidence.length===1?'один изученный факт.':'два изученных факта.')]
   case 'promise':return ['Выберите ответственного за связь с пациентом. Проверьте оставшиеся окна команды.']
   case 'code':return ['Прочитайте текущую ситуацию и выберите действие команды. Время чтения не влияет на исход.']
   case 'rescue':return ['Проверьте, кому передаёте пациента, и завершите передачу.']
   case 'feedback':case 'codeEnd':return act('historyBack','Прочитайте разбор и вернитесь к прерванному приёму или очереди.')
   case 'report':return act('epilogue','Изучите итоги дня и перейдите к контрольным контактам.')
   case 'audit':return ['Сравните цели пациентов и сообщения. Выберите способ проверить происхождение обещания.']
   case 'auditEnd':return act('afterAudit','Проверка завершена. Нажмите «Продолжить».')
   case 'follow':return all.every(i=>state.records[i]?.follow)?act("phase('end')",'Все контакты закрыты. Перейдите к разбору главы.'):act('call(','Откройте незакрытую карту и проверьте, что изменилось после визита.')
   case 'revisit':case 'phone':return ['Прочитайте новые сведения и выберите действие для этого контакта.']
   case 'outcome':return act("phase('follow')",'Сравните результат с целью пациента и откройте следующую карту.')
   case 'end':return ['Проверьте события ординаторской. Чтобы сохранить достижения и перейти к следующей восьмёрке пациентов, выберите «Следующая смена с карьерой».']
  }
 }
 function modalHint(){
  if(document.hidden||level!=='easy'||manual.open)return
  const host=document.querySelector('#cine94[open]')||document.querySelector('dialog[open]')
  const box=host?.querySelector('.cue96')
  if(!box)return
  const text={
   choose95:'Выберите задание и сторону, затем нажмите «Начать».',
   choose93:'Выберите процедуру и сторону. Кнопка «Начать экзамен» откроет панель иглы.',
   cine94:id('reading94').hidden?'Выберите строку результата, чтобы заново просмотреть серию.':
    id('decide95')?'Учтите новое сообщение команды. Выберите приоритет и подтвердите решение.':
    id('commit94')?'Сравните раннюю и позднюю фазы. Выберите один вариант и подтвердите ответ.':'Коснитесь снимка для увеличения. Ползунок под снимками меняет фазу.',
   result93:id('pass93').hidden?'Изучите баллы и сравните траектории. Внизу можно повторить задание или открыть урок.':'Нажмите «Завершить практикум» под разбором, чтобы передать зачёт в игру.',
   series92:'Сравните три кадра и ответьте на вопросы под снимками.'
  }[host.id]
  if(text){box.textContent=text;box.hidden=false}
 }
 function clear(){
  document.querySelectorAll('.cue96:not([hidden])').forEach(b=>b.hidden=true)
  clearTimeout(timer)
  marked?.classList.remove('next96');marked=null
  if(tip)tip.hidden=true
 }
 function queue(){
  clear()
  if(!tip||level!=='easy'||document.hidden)return
  const modal=document.querySelector('dialog[open]')
  if(modal){
   if(!manual.open&&modal.querySelector('.cue96'))timer=setTimeout(()=>modalHint(),5000)
   return
  }
  timer=setTimeout(()=>{
   if(document.hidden||level!=='easy'||document.querySelector('dialog[open]'))return
   const message=next()
   if(!message)return
   marked=message[1];marked?.classList.add('next96')
   id('hintText96').textContent=message[0]
   id('find96').hidden=!marked
   tip.hidden=false
   const rect=marked?.getBoundingClientRect()
   tip.classList.toggle('above96',!!rect&&rect.top>innerHeight-170&&rect.left<420)
  },5000)
 }
 function init(){
  document.body.insertAdjacentHTML('beforeend','<dialog id="manual96" aria-label="Режим и правила"></dialog><aside id="tip96" hidden><button id="dismiss96" aria-label="Скрыть подсказку">×</button><b>Следующий шаг</b><div id="hintText96" role="status"></div><button id="find96">Показать →</button></aside>')
  tip=id('tip96');manual=id('manual96')
  labels()
  id('find96').onclick=()=>{if(marked){marked.scrollIntoView({block:'center',inline:'nearest'});marked.focus({preventScroll:true})}clear();queue()}
  id('dismiss96').onclick=queue
  const changed=()=>{labels();queue()}
  const main=id('desk')||id('game')
  if(main)new MutationObserver(changed).observe(main,{childList:true})
  for(const b of document.querySelectorAll('#choose93,#choose95,#result93,#series92,#cine94')){
   b.querySelector('h2')?.insertAdjacentHTML('afterend','<div role="status" class="cue96" hidden></div>')
  }
  for(const dialog of document.querySelectorAll('dialog'))new MutationObserver(changed).observe(dialog,{attributes:true,attributeFilter:['open'],childList:true})
  document.addEventListener('visibilitychange',queue)
  window.addEventListener('pageshow',()=>{try{setLevel(localStorage.getItem(store)||level,false)}catch{queue()}})
  document.addEventListener('click',e=>{if(!e.target.closest('#tip96'))queue()},true)
  document.addEventListener('input',queue,true)
  document.addEventListener('keydown',e=>{
   if((e.key==='F1'||e.key==='?')&&!e.target.matches('input,textarea,select')){
    e.preventDefault();if(manual.open)manual.close();else if(!document.querySelector('dialog[open]'))open()
   }else if(['KeyW','KeyS'].includes(e.code)&&id('film'))queue()
  })
  window.addEventListener('storage',e=>{if(e.key===store)setLevel(e.newValue||'normal',false)})
  queue()
 }
 document.addEventListener('DOMContentLoaded',init)
 return {bar,setLevel,open,get level(){return level}}
})()
