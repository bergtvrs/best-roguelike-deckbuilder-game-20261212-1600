// 12 regular foes + 3 elites + 1 boss. Intent cycles are deterministic per seed:
// attack N / buff / block / summon / debuff — always shown BEFORE the enemy turn.
const E=(id,name,art,hp,tier,pattern)=>({id,name,art,hp,tier,pattern});
const A=n=>({kind:'attack',n}),B=n=>({kind:'buff',n}),K=n=>({kind:'block',n}),S=()=>({kind:'summon',n:1}),D=()=>({kind:'debuff',n:1});
export const ENEMIES=[
E('ash-imp','Ash Imp','👺',34,'normal',[A(7),A(9),B(2)]),
E('soot-rat','Soot Rat','🐀',28,'normal',[A(6),A(6),A(10)]),
E('coal-golem','Coal Golem','🗿',52,'normal',[K(10),A(11),A(8)]),
E('smoke-wraith','Smoke Wraith','👻',38,'normal',[D(),A(9),A(12)]),
E('cinder-hound','Cinder Hound','🐺',42,'normal',[A(8),A(8),A(13)]),
E('glass-spider','Glass Spider','🕷️',40,'normal',[A(7),D(),A(11)]),
E('furnace-priest','Furnace Priest','🧙',46,'normal',[B(3),A(10),K(8)]),
E('slag-brute','Slag Brute','🦍',64,'normal',[A(13),K(12),A(16)]),
E('ember-bat','Ember Bat','🦇',30,'normal',[A(5),A(5),A(9)]),
E('ash-knight','Ash Knight','♞',58,'normal',[A(11),K(14),A(14)]),
E('pyre-cultist','Pyre Cultist','🕯️',44,'normal',[S(),A(8),B(2)]),
E('obsidian-serpent','Obsidian Serpent','🐍',56,'normal',[A(10),A(14),D()]),
E('elite-warden','ELITE: Gate Warden','🛡️',96,'elite',[A(14),K(18),A(18),B(3)]),
E('elite-witch','ELITE: Ash Witch','🧹',84,'elite',[S(),A(13),D(),A(17)]),
E('elite-colossus','ELITE: Furnace Colossus','🏭',118,'elite',[A(16),A(12),K(20),A(22)]),
E('boss-crown','BOSS: Crown of Smoke','👑',185,'boss',[A(16),S(),B(3),A(21),K(22),A(26)]),
];
export const ENEMY_BY_ID=Object.fromEntries(ENEMIES.map(e=>[e.id,e]));
export function intentLabel(it){return {attack:`⚔️ ATTACK ${it.n}`,buff:`⬆️ BUFF +${it.n}`,block:`🛡️ BLOCK ${it.n}`,summon:'✨ SUMMON',debuff:'💀 CURSE'}[it.kind];}
export function encounterFor(rng,act,kind){
  const normals=ENEMIES.filter(e=>e.tier==='normal');
  const elites=ENEMIES.filter(e=>e.tier==='elite');
  if(kind==='boss')return['boss-crown','ember-bat'];
  if(kind==='elite')return[elites[Math.floor(rng()*elites.length)].id,normals[Math.floor(rng()*normals.length)].id];
  const n=act===1?(rng()<.5?2:1):(rng()<.65?3:2);
  const out=[];for(let i=0;i<n;i++)out.push(normals[Math.floor(rng()*normals.length)].id);return out;}
