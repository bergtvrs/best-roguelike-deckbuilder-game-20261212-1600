// ASHFALL DECK — Draft. Burn. Climb. A complete roguelike deckbuilder:
// 36 cards · 16 foes with intents · 3 acts x 8 floors · 8 relics · burn+wind combos.
// Offline, no libraries, keyboard + mouse. ?seed=N fixes the run; ?shot= stages scenes.
import { GAME, ACTS } from './config.js';
import { createRandom, pick, randInt } from './random.js';
import { STARTER_DECK, draftPool, CARDS } from './cards.js';
import { encounterFor } from './enemies.js';
import { RELICS } from './relics.js';
import { buildActMap, nodeById } from './map.js';
import { startCombat, playCard, endTurn } from './combat.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { EVENTS, TIPS } from './world.js';

const params=new URLSearchParams(location.search);
const seed=Number.parseInt(params.get('seed')??'',10)||Math.floor(Math.random()*99999)+1;
const rng=createRandom(seed);
const s={seed,act:1,floor:0,hp:GAME.maxHp,maxHp:GAME.maxHp,gold:GAME.startGold,
 deck:STARTER_DECK.map(id=>({id,up:false})),relics:[],screen:'panel',map:null,current:null,
 visited:[],available:[],combat:null,draft:[],shop:[],rewardGold:0,roomKind:'battle',
 tip:TIPS[0],panel:null,prevScreen:'map',stats:{battles:0,elites:0,drafted:0,damage:0,kills:0,cardsPlayed:0}};
function show(){render(s);}
function score(){return s.stats.battles*100+s.stats.elites*250+(s.act-1)*800+s.floor*60+s.hp*5+s.gold;}
function panel(art,title,text,choices,extra={}){s.panel={art,title,text,choices,...extra};s.screen='panel';show();}
function newAct(act){s.act=act;s.floor=0;s.map=buildActMap(rng,act);s.visited=[];s.current=null;
 s.available=s.map[0].map(n=>n.id);s.tip=pick(rng,TIPS);s.screen='map';show();}
function gainRelic(){const pool=RELICS.filter(r=>!s.relics.includes(r.id));
 if(!pool.length){s.gold+=60;return '60 gold (all relics owned)';}
 const r=pick(rng,pool);s.relics.push(r.id);
 if(r.id==='coal-heart'){s.maxHp+=12;s.hp+=12;}
 return `${r.art} ${r.name} — ${r.text}`;}
function afterRoom(){ // advance: next rooms, next act, or run end
 const node=nodeById(s.map,s.current);
 if(node.floor===7){ if(s.act===3)return winRun();
   return panel('🏆',`${ACTS[s.act-1].name} cleared!`,`The stair opens upward. Heal 25% and climb.`,
     [{label:`Climb to Act ${s.act+1} ▶`,fx:()=>{s.hp=Math.min(s.maxHp,s.hp+Math.round(s.maxHp*.25));newAct(s.act+1);}}]);}
 s.available=node.next;s.screen='map';show();}
function winRun(){panel('👑','THE CROWN BURNS — YOU WIN!',
 `The ash tower is yours. Final score ${score()}.`,
 [{label:'▶ New run (new seed)',fx:()=>location.search='?seed='+(seed+1)}],
 {stats:[[score(),'RUN SCORE'],[s.stats.battles,'BATTLES'],[s.stats.elites,'ELITES'],[s.hp+' HP','HP LEFT'],[s.deck.length,'DECK CARDS'],[s.relics.length+'/8','RELICS']],deck:true});}
function loseRun(){panel('💀','THE ASH CLAIMS YOU',
 `You fell on Act ${s.act}, floor ${s.floor+1}. Score ${score()}. Draft thinner, burn brighter.`,
 [{label:'▶ Try again (new seed)',fx:()=>location.search='?seed='+(seed+1)}],
 {stats:[[score(),'RUN SCORE'],[s.stats.battles,'BATTLES'],[s.stats.kills,'FOES SLAIN'],[s.deck.length,'DECK CARDS']],deck:true});}
function startFight(kind){s.roomKind=kind;startCombat(s,rng,encounterFor(rng,s.act,kind));s.screen='combat';show();}
function combatWon(){const kind=s.roomKind;s.stats.battles++;if(kind==='elite')s.stats.elites++;
 let gold=randInt(rng,18,34)+(kind==='elite'?45:0)+(kind==='boss'?120:0);
 if(s.relics.includes('gold-tooth'))gold=Math.round(gold*1.4);
 s.gold+=gold;s.rewardGold=gold;
 if(kind==='elite'&&s.relics.includes('phoenix-ash'))s.hp=Math.min(s.maxHp,s.hp+6);
 if(kind==='boss'&&s.act===3)return winRun();
 const relicNote=kind==='elite'?` Relic: ${gainRelic()}`:'';
 s.draft=draftPool(rng,s.act);
 if(s.relics.includes('lucky-coin')&&!s.draft.some(id=>CARDS.find(c=>c.id===id).rarity==='rare'))
   s.draft[0]=pick(rng,CARDS.filter(c=>c.rarity==='rare')).id;
 s.screen='draft';s.tip='Victory! +'+gold+' gold.'+relicNote;show();}
function enterRoom(id){const node=nodeById(s.map,id);if(!node||!s.available.includes(id))return;
 s.current=id;s.visited.push(id);s.floor=node.floor;
 if(['battle','elite','boss'].includes(node.kind))return startFight(node.kind);
 if(node.kind==='rest')return panel('🔥','Rest Site','Warm ash, quiet stair. Choose one:',
   [{label:`❤️ Heal 30% (${Math.round(s.maxHp*.3)} HP)`,fx:()=>{s.hp=Math.min(s.maxHp,s.hp+Math.round(s.maxHp*.3));afterRoom();}},
    {label:'⬆️ Upgrade a random card (+)',fx:()=>{const p=s.deck.filter(d=>!d.up);if(p.length)pick(rng,p).up=true;afterRoom();}}]);
 if(node.kind==='treasure'){const note=gainRelic();s.gold+=40;
   return panel('🎁','Treasure!',`+40 gold and a relic: ${note}`,[{label:'Take it ▶',fx:afterRoom}]);}
 if(node.kind==='shop'){s.shop=draftPool(rng,s.act).concat(draftPool(rng,s.act)).slice(0,4)
   .map(id=>({id,price:45+Math.floor(rng()*55),sold:false}));s.screen='shop';return show();}
 const ev=pick(rng,EVENTS);
 panel(ev.art,ev.title,ev.text,ev.choices.map(ch=>({label:ch.label,fx:()=>eventFx(ch.fx)})));}
function eventFx(fx){
 if(fx==='rare'){s.hp=Math.max(1,s.hp-8);s.deck.push({id:pick(rng,CARDS.filter(c=>c.rarity==='rare')).id,up:false});s.stats.drafted++;}
 if(fx==='gold')s.gold+=45;
 if(fx==='heal'){if(s.gold>=30){s.gold-=30;s.hp=Math.min(s.maxHp,s.hp+18);}}
 if(fx==='upgrade'){const p=s.deck.filter(d=>!d.up);if(p.length)pick(rng,p).up=true;}
 if(fx==='relic'){s.hp=Math.max(1,s.hp-6);gainRelic();}
 if(fx==='draft'){s.draft=draftPool(rng,s.act);s.rewardGold=0;s.screen='draft';return show();}
 if(fx==='remove'&&s.deck.length>5)s.deck.splice(Math.floor(rng()*s.deck.length),1);
 afterRoom();}
function tryPlay(i,target){const r=playCard(s,rng,i,target??s.combat.enemies.findIndex(e=>e.hp>0));
 if(r.won)return combatWon();show();}
bindInput({
 click(act,d){
  if(act==='card'){const i=Number(d.i);const card=s.combat.hand[i];
    // Targeted cards wait for a foe click; all-foe/self cards fire immediately on 2nd click.
    if(s.combat.selected===i)tryPlay(i);else{s.combat.selected=i;show();}}
  else if(act==='target'&&s.combat.selected>=0)tryPlay(s.combat.selected,Number(d.i));
  else if(act==='end'){const r=endTurn(s,rng);if(r.dead)loseRun();else if(r.won)combatWon();else show();}
  else if(act==='room')enterRoom(d.id);
  else if(act==='draft'){s.deck.push({id:s.draft[Number(d.i)],up:false});s.stats.drafted++;afterRoom();}
  else if(act==='skip-draft'){s.gold+=15;afterRoom();}
  else if(act==='buy'){const it=s.shop[Number(d.i)];
    if(!it.sold&&s.gold>=it.price){s.gold-=it.price;it.sold=true;s.deck.push({id:it.id,up:false});s.stats.drafted++;}show();}
  else if(act==='remove'){if(s.gold>=75&&s.deck.length>5){s.gold-=75;
    const i=s.deck.findIndex(x=>!x.up);s.deck.splice(i<0?0:i,1);}show();}
  else if(act==='leave')afterRoom();
  else if(act==='panel')s.panel.choices[Number(d.i)].fx();
  else if(act==='back'){s.screen=s.prevScreen;show();}},
 key(k,i){
  if(k==='card'&&s.screen==='combat'&&s.combat.hand[i]){s.combat.selected=i;show();}
  else if(k==='end'&&s.screen==='combat'){const r=endTurn(s,rng);if(r.dead)loseRun();else if(r.won)combatWon();else show();}
  else if(k==='deck'){s.prevScreen=s.screen;s.screen='deck';show();}
  else if(k==='map'&&s.map){s.screen='map';show();}
  else if(k==='back'&&s.screen==='deck'){s.screen=s.prevScreen;show();}}});
const shot=params.get('shot');
if(shot){stageShot(shot,s,rng);show();requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__shotReady=true;}));}
else panel('🌋','ASHFALL DECK','Draft. Burn. Climb. 36 cards · 16 foes with intents · 3 acts · 8 relics. '+
 'Stack 🔥 Burn, spread it with 🌪️ Wind, and burn the Crown of Smoke.',
 [{label:'▶ Start run — Act I',fx:()=>newAct(1)}],
 {stats:[['36','UNIQUE CARDS'],['16','FOES + BOSS'],['3×8','ACTS × FLOORS'],['8','RELICS'],['5','HAND SIZE'],['3⚡','ENERGY / TURN']]});
