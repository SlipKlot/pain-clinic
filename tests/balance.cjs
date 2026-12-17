const fs=require("node:fs"),vm=require('node:vm')
const session=`
const agenda=[0,1,4,3,2,5,6,7],arrivals=[500,568,720,648,590,840,900,923],providers=[3,1,3,1,2,4,5,1],cast=Array.from({length:7},(_,i)=>['C'+i]),time=String,log=()=>{},nameOf=i=>patients[i].name,scheduled=i=>!patients[i].urgent&&!patients[i].resus,done=i=>!!state.records[i]?.done,justified=i=>state.records[i].reason,current=()=>state.records[state.id],spend=n=>{state.minute+=n},advance=n=>{state.minute=n},render=()=>Career.tick(),unfinished=()=>null;
let state
function newDay(b){
state={records:{},phase:'board',reserve:[25],coverage:[5],minute:465};Career.newRun(b,[1,3])
}
for(let style of ['correct','wrong','guess','repaired','missed','late','rest']){
 newDay()
 let days=[]
 for(let day=0;day<4;day++){
 const a=state.rpg,ok=!['wrong','repaired'].includes(style),reason=style!=='guess',promised=!['late','rest'].includes(style),kept=promised&&style!=='missed';
 for(let i of agenda){
 state.phase='visit';state.id=i;state.minute=arrivals[i]
 const v=state.records[i]={start:state.minute,time:15,facts:reason?[0,1]:[],reason,initial:!scheduled(i)||ok}
 if(scheduled(i)){if(reason)Career.goal();Object.assign(v,{promised,kept:kept||style==='missed'&&i>=2,repaired:style==='repaired'})}
 v.done=true;v.end=state.minute;state.phase='board';Career.tick()
 if(style==='rest'&&i===5){a.assets.push(0);a.cash-=day===0?6000:0;a.load=Math.max(0,a.load-25)}
 }
 state.minute=1080+(style==='late'||style==='rest'?45:0);state.audit=style==='late'||style==='rest'?'late':'early';state.phase='report';Career.tick()
 for(let i of agenda){state.phase='outcome';state.id=i;state.records[i].follow=true;Career.tick()}
 state.phase='end';Career.tick()
 let dup=JSON.stringify(a);Career.tick();if(JSON.stringify(a)!==dup)throw Error('Duplicate')
 days.push([a.cash,a.doctor,a.clinic,a.load,a.xp,a.trust[0],a.entries.filter(e=>e.title.includes('рекомендация')).length,state.reserve[0]])
 Career.next()
 }
 console.log(style,JSON.stringify(days))
}`
vm.runInNewContext(['./patients.js',process.argv[2]||'./career.js'].map(file=>fs.readFileSync(file,'utf8')).join('\n')+session,{console,structuredClone})
