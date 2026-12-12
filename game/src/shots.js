// Screenshot scenes (?shot=combat|map|draft|boss&seed=1): real game states staged
// deterministically — elite combat cover, Act II map, rare draft, boss fight.
import { startCombat } from './combat.js';
import { buildActMap } from './map.js';
export function stageShot(name,s,rng){
 s.hp=54;s.gold=187;s.act=2;s.floor=4;s.relics=['ember-locket','iron-boots','wind-chime','deep-pockets'];
 s.deck=[...s.deck,{id:'inferno',up:true},{id:'fan-flames',up:false},{id:'obsidian-wall',up:false},
   {id:'dragon-breath',up:false},{id:'second-wind',up:false},{id:'execution',up:true}];
 s.stats={battles:11,elites:2,drafted:9,damage:842,kills:23,cardsPlayed:96};
 if(name==='map'){s.map=buildActMap(rng,2);s.visited=s.map.slice(0,4).map(r=>r[0].id);
   s.current=s.map[3][0].id;s.available=s.map[3][0].next;s.screen='map';return;}
 if(name==='draft'){s.draft=['inferno','furnace-heart','dragon-breath'];s.rewardGold=64;s.screen='draft';return;}
 if(name==='boss'){s.act=3;s.floor=7;s.roomKind='boss';s.hp=61;
   startCombat(s,rng,['boss-crown','ember-bat','ash-knight']);
   s.combat.enemies[0].hp=132;s.combat.enemies[0].burn=9;s.combat.enemies[0].vuln=2;
   s.combat.hand=[{id:'inferno',up:true},{id:'fan-flames',up:false},{id:'obsidian-wall',up:false},
     {id:'execution',up:true},{id:'storm-fan',up:false}];
   s.combat.draw=s.deck.slice(0,8);s.combat.discard=s.deck.slice(0,5);s.combat.exhaust=s.deck.slice(0,2);
   s.combat.floats=[{text:'-24 🔥',at:0}];
   s.combat.log.push('👑 The Crown of Smoke burns for <b>9</b> — Fan the Flames spreads it to every foe!');
   s.screen='combat';return;}
 // combat (cover): elite fight, 3 foes with intents, full hand, floating damage.
 s.roomKind='elite';startCombat(s,rng,['elite-warden','cinder-hound','furnace-priest']);
 s.combat.enemies[0].hp=71;s.combat.enemies[0].burn=6;s.combat.enemies[0].vuln=2;
 s.combat.enemies[1].hp=29;s.combat.enemies[1].burn=3;s.combat.enemies[2].weak=1;
 s.combat.hand=[{id:'molten-arc',up:true},{id:'fan-flames',up:false},{id:'ash-guard',up:true},
   {id:'dragon-breath',up:false},{id:'second-wind',up:false}];
 s.combat.selected=1;s.combat.draw=s.deck.slice(0,9);s.combat.discard=s.deck.slice(0,4);
 s.combat.exhaust=s.deck.slice(0,2);s.combat.block=9;
 s.combat.floats=[{text:'-17',at:0},{text:'🔥 BURN 6',at:1}];
 s.combat.log.push('🌪️ <b>Fan the Flames</b> selected — click a foe: Burn 6 spreads to ALL three!');
 s.screen='combat';}
