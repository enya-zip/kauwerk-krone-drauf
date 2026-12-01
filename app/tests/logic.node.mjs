import assert from 'node:assert/strict';
import {meta,setup,validateAction,applyAction,isGameOver,viewFor} from '../src/logic.js';
const act=(s,t,type='drop')=>({type,attempt:s.attempt,elapsed:t});
const find=(s,want)=>{for(let t=120;t<meta.levels[s.level-1].limit;t+=2){const a=act(s,t);if(applyAction(s,'p',a).last.quality===want)return a;}throw Error(`No ${want} window L${s.level} slot${s.levelHits}`)};
let s=setup(['p']);assert.equal(validateAction(s,'intruder',act(s,500)).ok,false);
for(const t of [-1,NaN,Infinity,120001])assert.equal(validateAction(s,'p',act(s,t)).ok,false);
assert.equal(validateAction(s,'p',act(s,500,'timeout')).ok,false);
const frozen=JSON.stringify(s),a=find(s,'perfect');let n=applyAction(s,'p',a);assert.equal(n.score,100);assert.equal(n.hits,1);assert.equal(JSON.stringify(s),frozen);assert.equal(validateAction(n,'p',a).ok,false);
s=n;for(let i=1;i<5;i++)s=applyAction(s,'p',find(s,'perfect'));assert.equal(s.level,2);assert.equal(s.rush,5);assert.equal(s.last.stars,3);assert.equal(s.score,750);s=applyAction(s,'p',find(s,'perfect'));assert.equal(s.last.points,200);
for(let i=0;i<3;i++)s=applyAction(s,'p',find(s,'miss'));assert.equal(isGameOver(s).over,true);assert.equal(validateAction(s,'p',act(s,500)).ok,false);
let samples=0;
for(let level=1;level<=12;level++)for(let slot=0;slot<5;slot++){
 const z={...setup(['p'],level),levelHits:slot};const hit=find(z,'perfect');const v=viewFor(z,'p',hit.elapsed);
 assert(v.positions.gateOpen);assert(Math.abs(v.positions.crown-v.positions.target)<=v.course.perfect);samples++;
 const late=applyAction(z,'p',act(z,v.course.limit,'timeout'));assert.equal(late.lives,2);assert.equal(late.last.reason,'timeout');assert.equal(late.levelHits,slot);
 if(v.course.gate){let t=120;while(viewFor(z,'p',t).positions.gateOpen)t+=10;assert.equal(applyAction(z,'p',act(z,t)).last.reason,'gate');}
}
s=setup(['p']);let clears=0;while(!s.completed){s=applyAction(s,'p',find(s,'perfect'));if(s.last.cleared)clears++;assert(s.attempt<=60)}assert.equal(clears,12);assert.equal(s.hits,60);assert.equal(isGameOver(s).completed,true);assert.equal(validateAction(s,'p',act(s,500)).ok,false);
s={...setup(['p'],3),levelHits:4,lives:1};s=applyAction(s,'p',find(s,'perfect'));assert.equal(s.lives,2);assert.equal(s.last.lifeBonus,1);
console.log(`PASS: ${samples} reachable targets, 12-level full campaign, gate, deadline, scoring, stars, life reward, invalid/replayed actions, immutable state, shared render/scoring positions.`);

const legacy={players:['p'],score:1000,hits:11,lives:3,perfects:8,combo:1,rush:0,attempt:15,last:null};const migrated=viewFor(legacy,'p');assert.equal(migrated.level,3);assert.equal(migrated.levelHits,1);assert.equal(JSON.stringify(legacy).includes('level'),false);assert.equal(applyAction(legacy,'p',find(migrated,'perfect')).level,3);
