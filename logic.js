const levels = [
 {name:'Werkbank',rule:'Finde deinen Rhythmus. Setze fünf Kronen präzise auf das Ziel.',tag:'TIMING',period:3300,motion:'swing',drift:0,good:.085,perfect:.036,limit:10000,scene:'lab'},
 {name:'Politur',rule:'Die Krone wird schneller und bremst wieder. Achte auf den Takt.',tag:'TEMPOWECHSEL',period:2900,motion:'pulse',drift:0,good:.078,perfect:.032,limit:9000,scene:'polish'},
 {name:'Digitaler Scan',rule:'Die Zahnreihe bewegt sich mit. Verfolge das leuchtende Ziel.',tag:'BEWEGLICHES ZIEL',period:2700,motion:'swing',drift:.075,good:.070,perfect:.030,limit:8000,scene:'scan'},
 {name:'Nachtschicht',rule:'Die Werkbank liegt im Dunkeln. Ziel und Krone bleiben beleuchtet.',tag:'NACHTMODUS',period:2500,motion:'pulse',drift:.04,good:.064,perfect:.028,limit:7500,scene:'night'},
 {name:'Fräslabor',rule:'Der Laserschutz öffnet im Takt. Setze die Krone nur bei FREI.',tag:'LASERSCHUTZ',period:2450,motion:'swing',drift:.03,gate:2100,good:.062,perfect:.026,limit:7000,scene:'mill'},
 {name:'Expressauftrag',rule:'Nur vier Sekunden pro Krone. Die Bewegung bleibt gleichmässig.',tag:'ZEITDRUCK',period:2200,motion:'linear',drift:0,good:.060,perfect:.025,limit:4000,scene:'express'},
 {name:'Keramikatelier',rule:'Eine helle Keramikkrone, eine schmale Fassung. Millimeter zählen.',tag:'FEINARBEIT',period:2450,motion:'swing',drift:.05,good:.049,perfect:.022,limit:6000,scene:'ceramic'},
 {name:'Doppelpendel',rule:'Krone und Zahnreihe bewegen sich in unterschiedlichem Takt.',tag:'GEGENBEWEGUNG',period:2150,motion:'double',drift:.10,good:.047,perfect:.021,limit:5500,scene:'scan'},
 {name:'Qualitätsprüfung',rule:'Nur perfekte Treffer zählen. Die schmale Mint-Zone ist dein Ziel.',tag:'NUR PERFEKT',period:2500,motion:'pulse',drift:.03,good:.027,perfect:.027,limit:6000,scene:'precision'},
 {name:'Nachtexpress',rule:'Bewegliches Ziel, wenig Licht und nur 3,6 Sekunden pro Krone.',tag:'NACHT + EXPRESS',period:2100,motion:'linear',drift:.09,good:.045,perfect:.020,limit:3600,scene:'night'},
 {name:'Lasertakt',rule:'Das Doppelpendel trifft auf den Laserschutz. Warte auf die Lücke.',tag:'PENDEL + LASER',period:2000,motion:'double',drift:.075,gate:1600,good:.043,perfect:.019,limit:5000,scene:'mill'},
 {name:'Meisterstück',rule:'Alles zusammen: enges Ziel, Gegenbewegung, Laserschutz und Zeitdruck.',tag:'FINALE',period:1900,motion:'double',drift:.10,gate:1450,good:.040,perfect:.018,limit:3800,scene:'master'}
];
for(let i=1;i<levels.length;i++){const c=levels[i];c.period=Math.round(c.period*.92);c.good*=.93;c.perfect*=.95;}
export const meta={game:'Krone drauf!',minPlayers:1,maxPlayers:1,levels};
export function setup(players,startLevel=1){
 const level=Number.isInteger(startLevel)?Math.max(1,Math.min(12,startLevel)):1;
 return {players:players.slice(0,1),score:0,hits:0,lives:3,perfects:0,combo:0,rush:0,attempt:0,last:null,level,startLevel:level,levelHits:0,levelPerfects:0,levelMisses:0,completed:false};
}
// Persisted rooms from the original endless version have no campaign fields.
function hydrate(state){if(Number.isInteger(state.level))return state;const level=Math.min(12,1+Math.floor(state.hits/5));return {...setup(state.players,level),...state,level,startLevel:1,levelHits:state.hits%5,levelPerfects:0,levelMisses:0,completed:false};}
function positions(state,elapsed){
 const c=levels[(state.level||1)-1],phase=elapsed/c.period*Math.PI*2;
 let wave=-Math.cos(phase);
 if(c.motion==='pulse')wave=-Math.cos(phase+.38*Math.sin(phase*2));
 if(c.motion==='linear')wave=1-4*Math.abs((elapsed/c.period)%1-.5);
 if(c.motion==='double')wave=-Math.cos(phase+.25*Math.sin(phase*3));
 const crown=.5+.39*wave,slot=state.levelHits||0;
 const target=.2+.15*Math.min(4,slot)+c.drift*Math.sin(elapsed/1000*1.65+slot*.6);
 const gatePhase=c.gate?(elapsed%c.gate)/c.gate:0;
 return {crown,target,gateOpen:!c.gate||gatePhase<.64,gatePhase,remaining:Math.max(0,c.limit-elapsed)};
}
export function validateAction(state,playerId,action){
 if(!state.players.includes(playerId))return {ok:false,error:'unknown player'};
 if(state.lives<=0||state.completed)return {ok:false,error:'game over'};
 if(!action||!['drop','timeout'].includes(action.type)||action.attempt!==state.attempt)return {ok:false,error:'invalid action'};
 if(!Number.isFinite(action.elapsed)||action.elapsed<120||action.elapsed>120000)return {ok:false,error:'invalid time'};
 if(action.type==='timeout'&&action.elapsed<levels[(state.level||1)-1].limit)return {ok:false,error:'too early'};
 return {ok:true};
}
export function applyAction(state,playerId,action){
 state=hydrate(state);
 if(!validateAction(state,playerId,action).ok)return state;
 const c=levels[(state.level||1)-1],p=positions(state,action.elapsed),distance=Math.abs(p.crown-p.target);
 const reason=action.type==='timeout'||p.remaining<=0?'timeout':!p.gateOpen?'gate':'aim';
 const quality=reason!=='aim'?'miss':distance<=c.perfect?'perfect':distance<=c.good?'good':'miss';
 const success=quality!=='miss',combo=quality==='perfect'?state.combo+1:0,activated=combo>=5;
 const points=(quality==='perfect'?100:quality==='good'?50:0)*(state.rush>0?2:1);
 const levelHits=(state.levelHits||0)+(success?1:0),levelPerfects=(state.levelPerfects||0)+(quality==='perfect'?1:0),levelMisses=(state.levelMisses||0)+(success?0:1);
 const cleared=levelHits>=5,stars=cleared?(levelPerfects===5?3:levelMisses===0?2:1):0;
 const bonus=cleared?stars*50+(levelMisses===0?100:0):0;
 const lifeBonus=cleared&&state.level%3===0&&state.lives<3?1:0;
 return {...state,score:state.score+points+bonus,hits:state.hits+(success?1:0),lives:Math.min(3,state.lives-(success?0:1)+lifeBonus),perfects:state.perfects+(quality==='perfect'?1:0),combo:activated?0:combo,rush:activated?5:Math.max(0,state.rush-1),attempt:state.attempt+1,level:cleared?Math.min(12,state.level+1):state.level,levelHits:cleared?0:levelHits,levelPerfects:cleared?0:levelPerfects,levelMisses:cleared?0:levelMisses,completed:cleared&&state.level===12,last:{quality,points,distance,crown:p.crown,target:p.target,activated,reason,cleared,clearedLevel:cleared?state.level:null,stars,bonus,lifeBonus}};
}
export function isGameOver(state){return state.lives<=0||state.completed?{over:true,winner:state.players[0],score:state.score,completed:!!state.completed}:{over:false};}
export function viewFor(state,playerId,elapsed=0){state=hydrate(state);return {...state,yourTurn:state.players.includes(playerId),course:levels[(state.level||1)-1],positions:positions(state,elapsed)};}
