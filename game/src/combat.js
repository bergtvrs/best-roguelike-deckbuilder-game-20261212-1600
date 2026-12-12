// Combat rules, pure logic (no DOM): energy, hand/deck/discard/exhaust piles,
// Burn + Wind-spread combo, Vulnerable/Weak, powers, deterministic enemy intents.
import { cardView } from './cards.js';
import { ENEMY_BY_ID } from './enemies.js';
import { shuffle } from './random.js';
export function makeEnemy(id,rng,act=1){const b=ENEMY_BY_ID[id];const hp=Math.round(b.hp*.66*(1+(act-1)*.2));
 const pattern=b.pattern.map(p=>p.kind==='attack'?{...p,n:Math.max(3,p.n-4+(act-1))}:p);
 return{id,name:b.name,art:b.art,tier:b.tier,hp,maxHp:hp,block:0,burn:0,vuln:0,weak:0,str:0,
  pattern,step:Math.floor(rng()*pattern.length),intent:null};}
export function nextIntent(e){e.intent=e.pattern[e.step%e.pattern.length];e.step++;}
export function startCombat(state,rng,enemyIds){
 const c=state.combat={turn:1,energy:3,maxEnergy:3,block:0,powers:{},selected:-1,floats:[],
  draw:shuffle(rng,state.deck.map(d=>({...d}))),hand:[],discard:[],exhaust:[],
  enemies:enemyIds.map(id=>makeEnemy(id,rng,state.act)),log:[]};
 for(const e of c.enemies)nextIntent(e);
 if(state.relics.includes('ember-locket'))for(const e of c.enemies)e.burn+=3;
 if(state.relics.includes('iron-boots'))c.block+=6;
 drawCards(state,rng,5+(state.relics.includes('deep-pockets')?1:0));
 c.log.push(`<b>${c.enemies.map(e=>e.name).join(' + ')}</b> block the stair. Intents shown — plan around them!`);
 return c;}
export function drawCards(state,rng,n){const c=state.combat;
 for(let i=0;i<n;i++){if(!c.draw.length){if(!c.discard.length)break;c.draw=shuffle(rng,c.discard);c.discard=[];}
  if(c.hand.length>=10)break;c.hand.push(c.draw.pop());}}
export function alive(c){return c.enemies.filter(e=>e.hp>0);}
function damage(state,e,amount,ignoreBlock=false){let dmg=amount;
 if(e.vuln>0)dmg=Math.floor(dmg*1.5);
 if(!ignoreBlock){const absorbed=Math.min(e.block,dmg);e.block-=absorbed;dmg-=absorbed;}
 e.hp=Math.max(0,e.hp-dmg);state.stats.damage+=dmg;
 state.combat.floats.push({text:`-${dmg}`,at:state.combat.enemies.indexOf(e)});
 if(e.hp===0)state.stats.kills++;return dmg;}
export function playCard(state,rng,handIndex,targetIndex=0){
 const c=state.combat,inst=c.hand[handIndex];if(!inst)return{ok:false,why:'no card'};
 const card=cardView(inst);if(card.cost>c.energy)return{ok:false,why:'not enough energy'};
 const foes=alive(c);if(!foes.length)return{ok:false,why:'no foes'};
 let target=c.enemies[targetIndex];if(!target||target.hp<=0)target=foes[0];
 c.energy-=card.cost;c.hand.splice(handIndex,1);c.selected=-1;
 const targets=card.all?foes:[target];let dealt=0;
 if(card.spread){const pool=Math.max(...foes.map(e=>e.burn),0);
   for(const e of foes){e.burn=Math.max(e.burn,pool*(card.spread>1?1:1));if(card.spread>1)e.burn+=Math.ceil(pool/2);
     if(state.relics.includes('wind-chime'))damage(state,e,3);}
   c.log.push(`🌪️ <b>${card.name}</b> spreads Burn — every foe now burns for <b>${Math.max(...foes.map(e=>e.burn))}</b>!`);}
 for(const e of targets){
   if(card.dmg){let d=card.dmg+(card.perBurn?card.perBurn*e.burn:0)+(card.burnBonus&&e.burn>0?card.burnBonus:0);
     for(let h=0;h<(card.hits||1);h++)dealt+=damage(state,e,d);}
   if(card.burn)e.burn+=card.burn; if(card.vuln)e.vuln+=card.vuln; if(card.weak)e.weak+=card.weak;}
 if(card.block)c.block+=card.block;
 if(card.heal)state.hp=Math.min(state.maxHp,state.hp+card.heal);
 if(card.energy)c.energy+=card.energy;
 if(card.self)state.hp=Math.max(1,state.hp-card.self);
 if(card.power)c.powers[card.power]=(c.powers[card.power]||0)+1;
 if(card.draw)drawCards(state,rng,card.draw);
 (card.exhaust||card.type==='power'?c.exhaust:c.discard).push(inst);
 if(dealt||card.burn)c.log.push(`<b>${card.name}</b>${dealt?` deals <b>${dealt}</b>`:''}${card.burn?` +${card.burn}🔥 Burn`:''}${card.block?` · 🛡️ +${card.block} Block`:''}.`);
 state.stats.cardsPlayed++;
 return{ok:true,card,won:alive(c).length===0};}
export function endTurn(state,rng){
 const c=state.combat;c.discard.push(...c.hand);c.hand=[];c.floats=[];
 // Burn ticks before enemies act, ignoring block.
 for(const e of alive(c))if(e.burn>0){const d=damage(state,e,e.burn,true);
   c.log.push(`🔥 Burn ticks <b>${d}</b> on ${e.name} (${e.hp} HP left).`);e.burn=Math.max(0,e.burn-1);}
 if(!alive(c).length)return{won:true,dead:false};
 for(const e of alive(c)){const it=e.intent;
   if(it.kind==='attack'){let d=it.n+e.str;if(e.weak>0)d=Math.floor(d*.75);
     const absorbed=Math.min(c.block,d);c.block-=absorbed;d-=absorbed;state.hp-=d;
     c.log.push(`${e.art} ${e.name} hits for <b>${d}</b>${absorbed?` (${absorbed} blocked)`:''}.`);}
   else if(it.kind==='buff'){e.str+=it.n;c.log.push(`${e.art} ${e.name} buffs +${it.n} Strength.`);}
   else if(it.kind==='block'){e.block+=it.n;c.log.push(`${e.art} ${e.name} gains ${it.n} Block.`);}
   else if(it.kind==='debuff'){state.weak=(state.weak||0)+1;c.log.push(`${e.art} ${e.name} curses you: Weak.`);}
   else if(it.kind==='summon'&&c.enemies.length<4){const m=makeEnemy('ember-bat',rng,state.act);nextIntent(m);c.enemies.push(m);
     c.log.push(`${e.art} ${e.name} summons an Ember Bat!`);}
   if(e.vuln>0)e.vuln--;if(e.weak>0)e.weak--;nextIntent(e);
   if(state.hp<=0){if(c.powers.phoenix){c.powers.phoenix--;state.hp=20;c.log.push('🦅 Ash Phoenix revives you at 20 HP!');}
     else return{won:false,dead:true};}}
 c.turn++;c.block=c.powers.skin?4*c.powers.skin:0;
 c.maxEnergy=3+(c.powers.heart||0);c.energy=c.maxEnergy;
 if(c.powers.pyre)for(const e of alive(c))e.burn+=2*c.powers.pyre;
 drawCards(state,rng,5);
 return{won:alive(c).length===0,dead:false};}
// Greedy autopilot used to prove runs finish: play best affordable card, else end turn.
export function autoplayCombat(state,rng,maxTurns=60){
 let turns=0;while(alive(state.combat).length&&state.hp>0&&turns<maxTurns){
   let played=true,guard=0;
   while(played&&guard++<20){played=false;
     const incoming=alive(state.combat).reduce((a,e)=>a+(e.intent.kind==='attack'?e.intent.n+e.str:0),0);
     const needBlock=incoming>state.combat.block+4;
     const value=c=>(c.dmg||0)*(c.hits||1)+(c.all?8:0)+(c.burn||0)*2+(c.spread?10:0)
       +(c.block||0)*(needBlock?1.6:.4)+(c.draw||0)*3+(c.energy||0)*5+(c.heal||0)*.8+(c.power?9:0);
     const order=state.combat.hand.map((inst,i)=>[cardView(inst),i]).sort((a,b)=>value(b[0])-value(a[0]));
     for(const[card,i]of order){if(card.cost<=state.combat.energy){
       let t=0,low=1e9;state.combat.enemies.forEach((e,j)=>{if(e.hp>0&&e.hp<low){low=e.hp;t=j;}});
       if(card.spread){let hi=-1;state.combat.enemies.forEach((e,j)=>{if(e.hp>0&&e.burn>hi){hi=e.burn;t=j;}});}
       if(playCard(state,rng,i,t).ok){played=true;break;}}}}
   if(!alive(state.combat).length)break;
   const r=endTurn(state,rng);turns++;if(r.dead||r.won)break;}
 return{won:alive(state.combat).length===0,dead:state.hp<=0,turns};}
