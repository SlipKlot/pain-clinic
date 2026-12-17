// Floor coordinates in architectural drawing units. The narrow links are doors.
const stations={
 2:[625,300,'План смены',612,200],3:[399,288,'Наблюдение',406,179],
 4:[175,455,'Регистратура',89,365],5:[396,570,'Ординаторская',312,467],
 6:[539,579,'Консилиум',516,468],7:[291,312,'Кабинет',189,242],
 8:[850,319,'Осмотр',815,235],9:[850,319],10:[538,169,'Рентген',512,92],
 11:[684,184,'УЗИ 1',691,97],12:[880,184,'УЗИ 2',865,101],
 13:[672,566,'Психиатр',697,490],14:[298,584,'Журнальный клуб',302,526],
 15:[586,302],16:[603,289],18:[977,308,'Физиотерапия',975,209],19:[928,383,'ЛФК',966,349],
 20:[330,332],21:[572,377],22:[363,286],23:[648,365],24:[786,384],
 25:[182,433],26:[470,583],27:[745,197],28:[324,392],29:[580,334],30:[715,291]
}
const cells=new Set(),keyOf=(x,y)=>y*256+x,xy=k=>[(k%256)*5,Math.floor(k/256)*5]
function area(x,y,r,b){for(let i=Math.ceil(x/5);i<=r/5;i++)for(let j=Math.ceil(y/5);j<=b/5;j++)cells.add(keyOf(i,j))}
;[[290,251,321,390],[273,295,331,362],[295,278,436,395],[319,389,418,403],
[381,390,468,419],[425,278,475,290],[428,375,484,414],[470,387,589,402],[554,287,660,421],[644,281,707,316],[685,256,726,302],[661,301,679,333],
[723,188,757,268],[441,163,589,172],[550,170,599,181],[580,177,762,185],[725,181,840,193],[791,177,927,185],
[659,303,789,319],[760,310,868,328],[856,303,991,316],[961,292,1040,302],
[758,379,928,393],[913,368,947,390],[650,363,682,419],[678,409,701,427],[691,423,750,438],[742,394,763,438],[756,381,805,395],
[419,411,437,563],[612,413,633,582],[378,542,456,592],[265,565,678,594],[231,567,291,581],[643,545,685,570],[475,592,604,606],
[307,374,329,412],[265,404,319,421],[171,415,275,419],[170,420,196,451],[166,449,192,462],[137,460,181,486],[102,483,155,508],[75,508,119,537]].forEach(a=>area(...a))
const dist2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function nearest(x,y){
 let k=keyOf(Math.round(x/5),Math.round(y/5))
 if(cells.has(k))return k
 let best=Infinity
 for(let n of cells){let [i,j]=xy(n),d=(i-x)**2+(j-y)**2;if(d<best){best=d;k=n}}
 return k
}
function clearLine(a,b){
 let n=Math.ceil(dist2(a,b)/2)
 for(let i=1;i<=n;i++)if(!cells.has(keyOf(Math.round((a[0]+(b[0]-a[0])*i/n)/5),Math.round((a[1]+(b[1]-a[1])*i/n)/5))))return false
 return true
}
function path(a,b){
 let start=nearest(...a),end=nearest(...b),q=[start],prev=new Map([[start,null]])
 for(let n=0;n<q.length&&!prev.has(end);n++){
 let p=q[n];for(let d of [1,-1,256,-256,255,257,-255,-257]){
 let t=p+d;if(cells.has(t)&&!prev.has(t)&& (Math.abs(d)===256||Math.abs(d)===1||clearLine(xy(p),xy(t)))){prev.set(t,p);q.push(t)}
 }}
 if(!prev.has(end))throw Error('Недоступна точка '+b)
 let list=[];for(let p=end;p!=null;p=prev.get(p))list.push(xy(p))
 let r=[],last=a
 while(list.length){let j=list.findIndex(v=>clearLine(last,v));if(j<0)j=list.length-1;r.push(last=list[j]);list.length=j}
 return r
}
const cast=[
// name, role, tunic, hair, habitual stops
 ['Анна','Главврач','#f4e8d2','#2c2021',[21]],
 ['Артём','Невролог','#d6dfd9','#593b2a',[22,2,8,23,6]],
 ['Ирина','Психиатр','#e7d6be','#893f24',[13,6,5,20,2]],
 ['Павел','Травматолог-ортопед','#32636a','#c5b6a1',[19,24,18,23,3]],
 ['Илья','Нейрохирург','#435767','#332921',[10,11,27,12,2,6]],
 ['Лена','Медсестра','#328581','#60402f',[29,3,11,30,22]],
 ['Олег','Администратор','#785441','#372626',[4,28,7,2,25]],
 ['Валентина','Пациентка','#aa5633','#d5d2bf',[25,28,20,22,4]],
 ['Сергей','Пациент','#4b5156','#968777',[24,19,18,8]],
 ['Нина','Пациентка','#8c7443','#543128',[26,13,5,20,4]],
 ['Георгий','Пациент','#554356','#342827',[23,30,8,18,24]],
 ['Максим','Пациент','#75634e','#362b22',[7,20,28,4,25]]]
const jobs=[
 [3,'Помочь в палате наблюдения','Наблюдает за пациентом'],
 [6,'Подготовить консилиум','Раскладывает карты'],
 [8,'Подготовить кабинет осмотра','Проверяет оборудование'],
 [4,'Помочь в регистратуре','Разбирает обращения'],
 [11,'Проверить аппарат УЗИ','Проверяет датчики'],
 [19,'Проводить пациента на ЛФК','Передаёт пациента инструктору'],
 [2,'Сверить расписание','Проверяет записи'],
 [16,'Связаться с Анной','Разговаривает по телефону'],
 [13,'Подготовить приём','Готовит кабинет']]
let floorState,units,hero,focusId=0,keys=new Set(),followCam,frameId
function tour(){s=fresh();s.tour=true;s.step=1;map()}
function tourMenu(){popup('Свободная прогулка','<p>Нажмите на пол или используйте стрелки либо WASD. Выберите сотрудника, чтобы дать поручение. Сюжет и сохранение смены остаются без изменений.</p>'+PC96.bar()+btn('Продолжить прогулку','D.close()')+btn('Команда','roster()')+btn('Главное меню','launchScreen()'))}
function go(u,to){u.route=path(u.p,to);u.wait=0}
function walkTo(i){
 D.close();focusId=0;followCam=true;keys.clear()
 hero.visit=i;go(hero,stations[i]);ding()
}
function initFloor(){
 floorState=s.floor??={at:-1,done:[],units:cast.map(([name,role,c,h,loop],id)=>({
 id,p:xy(nearest(...stations[loop[0]])),route:[],index:0,wait:id%3===1?.1:id*.62,phase:id,face:id%2?1:-1,dy:.4
 }))}
 units=floorState.units;hero=units[0];focusId=0;followCam=true;keys.clear()
 if(!s.tour&&floorState.at!==s.step){
 floorState.at=s.step
 const script={2:[[1,1],[2,1]],3:[[5,2]],5:[[6,6]],6:[[5,0],[1,0]],7:[[6,3],...(s.flags.cover?[[2,7]]:[])],8:[[1,3],[6,6]],9:[[2,8]]}
 for(let [id,j] of script[s.step]||[]){
 let u=units[id];if(!u.job&&!u.escort)assign(id,j,true);else u.pending=j
 }
 }
}
function statusOf(u){
 if(u.label)return u.label
 if(u.escort)return u.route.length?'Идёт с сопровождающим':'Ждёт сотрудника'
 let j=u.job
 if(j)return j.phase==='work'?jobs[j.n][2]+' · '+Math.ceil(u.wait)+' с':j.phase==='meet'?'Идёт за пациентом':'В пути · '+(stations[jobs[j.n][0]][2]||'Телефон')
 return u.route.length?'В пути · '+(stations[cast[u.id][4][u.index]][2]||'Холл'):u.id>6?'Ожидает':'На месте'
}
function roster(){
 popup('Команда смены',units.slice(1,7).map(u=>btn(cast[u.id][0]+' · '+cast[u.id][1]+'<br><small>'+statusOf(u)+'</small>','person('+u.id+')')).join('')+
 (floorState.done.length?'<p>Выполнено</p>'+floorState.done.slice(-6).reverse().map(v=>'<div class="entry">'+v+'</div>').join(''):'')+btn('Вернуться на план','D.close()'),'Поручения · '+units.filter(u=>u.job).length+' в работе')
}
function watch(id){focusId=id;followCam=true;D.close();centerUnit()}
function person(id){
 if(!id)return profile()
 let u=units[id],j=u.job
 popup(cast[id][0],'<p class="green">'+statusOf(u)+'</p>'+btn('Показать на плане','watch('+id+')')+
 (id>6?'':(j?'<p>'+jobs[j.n][1]+'</p>'+btn('Отменить поручение','cancelJob('+id+');person('+id+')'):'<p>Выдать поручение</p>'+[[ ],[0,2,1,5],[8,1,5],[5,2,1],[1,2,0],[4,0,2,5],[3,6,5]][id].map(n=>btn(jobs[n][1],'assign('+id+','+n+')')).join(''))+btn('К списку команды','roster()')),cast[id][1])
}
function cancelJob(id){
 let u=units[id],v=units[u.job?.patient]
 if(v){v.escort=0;v.wait=3;v.route=[]}
 u.job=null;u.route=[];u.wait=1;save()
}
function assign(id,n,script=false){
 let u=units[id],v=n===5?units.slice(7).filter(x=>!x.escort).sort((a,b)=>dist2(a.p,stations[4])-dist2(b.p,stations[4]))[0]:null
 if(n===5&&!v)return toast('Все пациенты уже с сопровождающими')
 if(v){v.route=[];v.escort=id;v.wait=0}
 u.job={n,phase:v?'meet':'walk',patient:v?.id,script}
 go(u,v?v.p:stations[jobs[n][0]])
 if(!script){watch(id);ding(495);toast(cast[id][0]+' · '+jobs[n][1]);save()}
}
function nextStep(u,dt){
 if(u.stationary)return
 if(u.wait>0){u.wait-=dt;return}
 let j=u.job
 if(j){
 let v=units[j.patient]
 if(j.phase==='meet'){
 j.phase='walk';go(u,stations[19]);go(v,stations[19]);v.wait=.55;return
 }
 if(j.phase==='walk'){
 if(v&&(v.route.length||v.wait>0))return
 j.phase='work';u.wait=7;return
 }
 let result=cast[u.id][0]+' · '+jobs[j.n][1]+(v?' · '+cast[v.id][0]:'')
 floorState.done.push(result);if(floorState.done.length>24)floorState.done.shift()
 if(!j.script){toast('Выполнено · '+result);ding(660)}
 cancelJob(u.id);return
 }
 if(u.pending!=null){let n=u.pending;delete u.pending;assign(u.id,n,true);return}
 let loop=cast[u.id][4];u.index=(u.index+1)%loop.length;go(u,stations[loop[u.index]])
}
const moveKeys={KeyW:[0,-1],KeyS:[0,1],KeyD:[1,0],KeyA:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}
addEventListener('keydown',e=>{
 if(scene!=='map'||document.querySelector('dialog[open]')||hero.stationary||e.ctrlKey||e.metaKey||e.altKey)return
 if(moveKeys[e.code]){e.preventDefault();keys.add(e.code);hero.route=[];hero.visit=null;focusId=0;followCam=true}
 if(e.code==='Space'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();if(typeof focusOn==='function')focusOn(0);else watch(0)}
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>keys.clear())
addEventListener('pagehide',()=>{if(scene==='map')save()})
function tick(u,dt){
 let p=u.p,old=p.slice(),manual=!u.id&&keys.size
 let speed=u.speed||(!u.id?143:u.escort||u.job?.patient?50:u.job?89:u.id>6?35+u.id:56+u.id*2)
 if(manual){
 let x=0,y=0;for(let k of keys){x+=moveKeys[k][0];y+=moveKeys[k][1]}
 let m=speed*dt/(Math.hypot(x,y)||1)
 for(let [a,b] of [[x,y],[x,0],[0,y]]){
 let t=[p[0]+a*m,p[1]+b*m]
 if((a||b)&&clearLine(p,t)){u.p=t;break}
 }
 }else if(u.route.length&&!(u.escort&&u.wait>0)){
 let left=speed*dt
 while(left>0&&u.route.length){
 let t=u.route[0],d=dist2(p,t)
 if(d<=left){p[0]=t[0];p[1]=t[1];u.route.shift();left-=d}
 else{p[0]+=(t[0]-p[0])*left/d;p[1]+=(t[1]-p[1])*left/d;left=0}
 }
 if(!u.route.length&&u.id&&!u.job&&!u.escort)u.wait=3+Math.random()*7
 }else if(u.escort)u.wait-=dt
 else if(u.id)nextStep(u,dt)
 else if(u.visit){
 let i=u.visit;u.visit=null;save()
 if(s.tour&&i===10)popup('Рентген-операционная','<p>Свободная тренировка вне зачёта смены.</p>'+btn('Полный случай','arm(true)')+btn('Свободный тренажёр','arm()')+btn('Продолжить прогулку','D.close()'))
 else if(s.tour)popup(stations[i][2]||rooms[i],'<p>В режиме прогулки можно исследовать клинику и давать поручения команде. Для практикума выберите «Рентген».</p>'+PC96.bar()+btn('Продолжить прогулку','D.close()')+btn('К главному меню','launchScreen()'),'Клиника боли')
 else if(i===2&&dest()!==2)journal()
 else visit(i)
 }
 let delta=dist2(old,u.p)
 u.walk=delta>.001
 if(u.walk){
 u.phase+=delta*.21
 if(Math.abs(u.p[0]-old[0])>delta*.2)u.face=Math.sign(u.p[0]-old[0])
 u.dy=(u.p[1]-old[1])/delta
 }
}
let ctx,view,board,clock,zoom=1,hover=-1
function line(points,color,width){
 ctx.beginPath();for(let p of points)ctx.lineTo(...p);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function poly(points,color){
 ctx.beginPath();for(let p of points)ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=color;ctx.fill()
}
function oval(x,y,a,b,c,stroke){
 ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
 if(stroke){ctx.lineWidth=1.25;ctx.strokeStyle=stroke;ctx.stroke()}
}
function shade(x,w,col){
 let g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#201b1bc9');g.addColorStop(.23,col);g.addColorStop(.68,col);g.addColorStop(1,'#161822ce');return g
}
function figure(u,x,y){
 let id=u.id,[name,role,color,hair]=cast[id],staff=id<7,coat=id<3,female=u.female??[0,2,5,7,9].includes(id)
 let skin=['#d59c75','#dfad87','#bf8366'][id%3],dark='#211d1e',trouser=['#273338','#373838','#38343a','#354345','#283744','#235252','#343538'][id]||'#453934'
 let gait=u.walk?Math.sin(u.phase):0,working=u.job?.phase==='work',back=u.dy<-.38,side=Math.abs(u.dy)<.64
 ctx.save();ctx.translate(x,y)
 let z=(.81+y/2300)*(id?.94:1.08)*(1+.025*(id%3))
 ctx.scale(z*u.face,z)
 oval(0,0,16,5,'#140f1060');oval(-3,1,22,6,'#25140d35')
 if(!id||id===focusId||hover===id){
 let c=id?'#ffc366':'#78ffe6';ctx.shadowColor=c;ctx.shadowBlur=2
 oval(0,0,17+Math.sin(clock*4),6,'#2a89834a',c);ctx.shadowBlur=0
 }
 let bob=(u.walk?Math.abs(gait)*1.8:Math.sin(clock*2+id)*.55),rise=-bob
 ctx.lineCap='round';ctx.lineJoin='round'
 function limb(points,w,col){line(points,dark,w+1.35);line(points,col,w);line(points.map(([a,b])=>[a-1.5,b]),'#fff0cd32',w*.24)}
 function leg(sign){
 let stride=gait*sign,swing=side?stride*10:stride*3,lift=u.walk?Math.max(0,Math.cos(u.phase)*sign)*5:0
 let fx=sign*(side?2:4)+swing,fy=-2-lift+stride*u.dy*4
 limb([[sign*4,-28+rise],[sign*3+swing*.45+lift*.7,-15+rise],[fx,fy-2]],6.7,trouser)
 limb([[fx-1,fy],[fx+(side?4:2),fy+1]],3.4,staff?'#938e80':'#302723')
 }
 leg(-1);leg(1)
 ctx.translate(0,rise)
 function arm(sign){
 let sx=(side?5:9)*sign,sw=-sign*gait*(side?10:4)
 let busy=working||(!u.walk&&[1,4,6,9].includes(id))
 let hand=[sx+sw+(busy?6:0),busy?-37+Math.sin(clock*4)*1.4:-25+Math.abs(sw)*.26]
 limb([[sx,-45],[sx*1.22+sw*.38,-35],hand],5.3,color);oval(...hand,2.35,2.95,skin,dark)
 if(sign===1&&busy){poly([[hand[0]-5,hand[1]-8],[hand[0]+5,hand[1]-6],[hand[0]+4,hand[1]+4],[hand[0]-6,hand[1]+2]],'#263537');line([[hand[0]-3,hand[1]-5],[hand[0]+3,hand[1]-4]],'#e6ddc4',2)}
 }
 arm(-1)
 let w=(side?8:10)+(female?0:1),hem=coat?-17:-25,body=[[-w,-46],[-4,-50],[5,-50],[w,-46],[w-2,-34],[w+1,hem],[-w-1,hem],[-w+2,-34]]
 poly(body,color);poly(body,shade(-w,w*2,color));line([...body,body[0]],dark,1.1)
 ctx.translate(side?3:0,0)
 if(!back){
 poly([[-4,-50],[4,-50],[1,-42]],skin)
 if(coat){poly([[-3,-48],[1,-44],[4,-49],[4,-18],[-4,-18]],'#263536');poly([[-6,-49],[-2,-47],[-1,-35]],'#fffaeb');poly([[6,-49],[3,-47],[2,-34]],'#fffaeb')}
 if(staff){line([[-5,-42],[-5,-39]],'#1ba99b',4);line([[-6,-40],[-4,-40]],'#eee6cd',1)}
 else line([[-7,-48],[1,-45],[6,-48]],id===7?'#d3a16d':'#322827',3)
 }else if(coat)line([[-7,-34],[6,-34]],'#91857b',1)
 if(!staff&&female)line([[6,-48],[-7,-27]],'#44281d',2)
 if(female&&id!==0)oval(-4,-55,5.5,8,hair,dark)
 oval(0,-56,6.2,7.9,skin,dark)
 if(!back){
 poly([[5,-58],[7.7,-54],[4,-54]],skin)
 line([[2,-58],[4.7,-58]],'#472d22',.95);oval(3.7,-56.5,.85,.85,dark)
 if(!side)oval(-2,-56.5,.9,.85,dark)
 line([[2,-52],[4,-52]],'#763f2b',.85)
 }
 oval(-1,-61,6.7,4.6,hair,dark);oval(-4,-58,3.6,5.6,hair)
 if(back)oval(0,-57,6.5,6,hair)
 if(!id){oval(-5,-55,3,5,hair);line([[3,-64],[-1,-62],[-4,-58]],'#b0a89d',1.65)}
 if(id===5||id===9)oval(-7,-63,3.7,3.6,hair,dark)
 if(id===8){oval(0,-62,7.6,5,'#353737');line([[-7,-60],[7,-60]],'#68675d',2)}
 ctx.translate(side?-3:0,0);arm(1)
 if(!id){ctx.translate(0,-74+Math.sin(clock*3)*2);poly([[-5,-3],[5,-3],[0,3]],'#79ffea')}
 ctx.restore()
}
function paint(){
 ctx.clearRect(0,0,1100,619)
 passage(428,440,534,30,-.33);passage(622,453,546,37,-.39)
 for(let u of units){
 if(!u.route.length||u.id&&u.id!==focusId&&!u.job)continue
 let col=u.id?'#ffce82':'#91fff2'
 ctx.setLineDash([4,6]);ctx.lineDashOffset=-clock*24
 line([u.p,...u.route],'#1425249e',3.6);line([u.p,...u.route],col,1.65);ctx.setLineDash([])
 oval(...u.route.at(-1),8,3.7,'#24323075',col)
 }
 let ordered=[]
 for(let u of units){
 let [x,y]=u.p
 for(let v of ordered){
 let dx=x-v.x,dy=(y-v.y)*1.6,d=Math.hypot(dx,dy)
 if(d<18){let off=(18-d)*(dx<0?-1:1);x+=off*.83;y+=off*.24}
 }
 ordered.push({x,y,u});u.draw=[x,y]
 }
 for(let {x,y,u} of ordered.sort((a,b)=>a.y-b.y)){
 ctx.save()
 if(y<346&&x>671&&x<827){
  ctx.beginPath();ctx.moveTo(620,0);ctx.lineTo(850,0);ctx.lineTo(850,316);ctx.lineTo(790,325);ctx.lineTo(737,339);ctx.lineTo(737,284);ctx.lineTo(670,334);ctx.lineTo(620,360);ctx.closePath();ctx.clip()
 }
 figure(u,x,y);ctx.restore()
 }
 for(let {x,y,u} of ordered){
 if(!u.id||!u.label&&u.id!==hover&&u.id!==focusId&&!u.job)continue
 let text=u.label&&u.id!==hover&&u.id!==focusId?cast[u.id][0].split(' ')[1]||cast[u.id][0]:cast[u.id][0]+(u.id===hover||u.id===focusId?'  ·  '+statusOf(u):u.job.phase==='work'?'  ✓':'  →')
 ctx.font='12px Os, sans-serif';ctx.textAlign='center'
 let width=ctx.measureText(text).width+14
 x=Math.max(width/2+2,Math.min(1098-width/2,x));y-=69*(.84+y/2300)
 ctx.fillStyle='#101e21ee';ctx.fillRect(x-width/2,y-14,width,20);ctx.fillStyle=u.job?'#ffce82':'#ffedcf';ctx.fillText(text,x,y)
 }
}
function centerUnit(force=true){
 let [x,y]=units[focusId].p,px=board.clientWidth*x/1100,py=board.clientHeight*y/619
 for(let [n,k,size] of [[px,'scrollLeft',view.clientWidth],[py,'scrollTop',view.clientHeight]]){
 let d=n-view[k]-size/2
 if(force||Math.abs(d)>size*.21)view[k]+=force?d:d-Math.sign(d)*size*.21
 }
}
function resizeFloor(by=0){
 zoom=Math.min(2.5,Math.max(.65,zoom+by))
 let w=Math.max(view.clientWidth,view.clientHeight*1100/619,matchMedia('(max-aspect-ratio:5/4)').matches?960:0)*zoom;board.style.marginTop=Math.max(0,(view.clientHeight-w*619/1100)/2)+"px"
 board.style.width=w+'px';board.style.height=w*619/1100+'px'
 centerUnit()
}
function liveMap(){
 scene='map';s.at=0;initFloor();save();cancelAnimationFrame(frameId);hover=-1
 let next=s.tour?0:dest()
 let pins=Object.entries(stations).map(([code,[x,y,t,a,b]])=>{
 let id=+code
 if(next===9&&id===8||[15,16].includes(next)&&id===2)return ''
 if(!t&&id!==next)return ''
 if(!t){[,,t,a,b]=stations[id===9?8:2];t=rooms[id]}
 return '<button class="door '+(next===id?'target':'')+'" style="left:'+a/11+'%;top:'+b/6.19+'%" onclick="walkTo('+id+')">'+(id===next?'<span class="instruction96">◆ </span>':'')+t+'</button>'
 }).join('')
 let controls=s.tour?nav().replace('openScene('+dest()+')','watch(0)').replace('Далее','Анна').replace('journal()','tourMenu()').replace('Журнал','Помощь').replace('academy()','toggleSigns()').replace('Учёба','Метки'):nav()
 show('live','<div class="viewport"><div class="board"><img alt="План клиники" src="art/floor.webp" draggable="false"><canvas width="2200" height="1238"></canvas>'+pins+'</div></div>'+
 '<div class="mapSlip96">'+(s.tour?receipt('Свободная прогулка','Выберите сотрудника или точку на полу'):receipt(rooms[next],goals[s.step]))+'</div>'+
 '<div class="tools metal"><button aria-label="Отдалить" onclick="resizeFloor(-.25)">−</button><button aria-label="Найти Анну" onclick="watch(0)">◎</button><button aria-label="Приблизить" onclick="resizeFloor(.25)">+</button><button aria-label="Метки кабинетов" onclick="toggleSigns()">'+icon('home')+'</button></div>'+controls)
 bindFloor()
}
function bindFloor(onFrame){
 view=G.querySelector('.viewport');board=view.firstChild
 const cv=board.querySelector('canvas')
 ctx=cv.getContext('2d');ctx.scale(2,2)
 resizeFloor()
 let down
 function local(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.x)*1100/r.width,(e.clientY-r.y)*619/r.height]}
 function hit(p){
 let top=-1,best=1
 for(let u of units){let [x,y]=u.draw||u.p;let v=((p[0]-x)/15)**2+((p[1]-y+30)/34)**2;if(v<best){best=v;top=u.id}}
 return top
 }
 cv.onpointerdown=e=>{down=[e.clientX,e.clientY,view.scrollLeft,view.scrollTop];cv.setPointerCapture(e.pointerId)}
 cv.onpointermove=e=>{
 if(down){let dx=e.clientX-down[0],dy=e.clientY-down[1];if(Math.hypot(dx,dy)>6){followCam=false;down[4]=true;view.scrollLeft=down[2]-dx;view.scrollTop=down[3]-dy}}
 else{hover=hit(local(e));cv.style.cursor=hover>=0?'pointer':'crosshair'}
 }
 cv.onpointerleave=()=>hover=-1
 cv.onpointercancel=()=>down=null
 cv.onpointerup=e=>{
 let tap=down&&!down[4];down=null;if(!tap)return
 let p=local(e),id=hit(p)
 if(id>=0)return onFrame?selectUnit(id):person(id)
 if(hero.stationary)return
 hero.visit=null;focusId=0;followCam=true;keys.clear();go(hero,p)
 }
 view.onwheel=e=>{followCam=false}
 let last=performance.now(),saved=last
 function animate(t){
 if(scene!=='map'||!cv.isConnected)return
 let elapsed=Math.min(1.5,Math.max(0,(t-last)/1000));last=t
 if(D.open||document.hidden||document.getElementById("manual96")?.open)keys.clear()
 else{
 clock=t/1000
 let frames=Math.max(1,Math.ceil(elapsed/.04))
 for(let step=0;step<frames;step++){
 for(let u of units){tick(u,elapsed/frames);if(scene!=='map')return}
 if(D.open)break
 }
 if(onFrame&&onFrame())return
 paint();if(followCam)centerUnit(false)
 if(t-saved>1500){save();saved=t}
 }
 frameId=requestAnimationFrame(animate)
 }
 animate(last)
 if(!onFrame&&!s.floor.shown&&PC96.level==='normal'){s.floor.shown=true;toast('Нажмите на пол, чтобы идти. Выберите сотрудника для поручения.')}
}
function toggleSigns(){board.classList.toggle('bare')}
addEventListener('resize',()=>{if(scene==='map')resizeFloor()})

// Cutaway thresholds in the front partition, painted to match the steel frames.
function passage(x,y,b,w,slope){
 ctx.save();ctx.translate(x,y);ctx.transform(1,slope,0,1,0,0)
 let h=b-y,r=w/2
 let fill=ctx.createLinearGradient(0,0,0,h)
 fill.addColorStop(0,'#ad9280');fill.addColorStop(.25,'#887567');fill.addColorStop(.68,'#64564b');fill.addColorStop(1,'#b49d86')
 ctx.fillStyle=fill;ctx.fillRect(-r,0,w,h)
 for(let i=0;i<2;i++){
 let x=i?r:-r
 line([[x,-2],[x,h]],'#302520',5);line([[x-1,0],[x-1,h]],'#aa9374',1.6)
 }
 for(let dy of [0,h]){line([[-r,dy],[r,dy]],'#403935',3);line([[-r,dy-1],[r,dy-1]],'#c7b499',1)}
 for(let dy of [8,h-9])line([[-4,dy+2],[0,dy-1],[4,dy+2]],'#ddc9a7',1)
 ctx.restore()
}
