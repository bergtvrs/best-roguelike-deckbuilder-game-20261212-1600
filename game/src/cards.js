// 36 unique cards. Burn stacks tick at enemy turn start; Wind cards spread Burn to every foe.
// Fields: dmg/block/burn/vuln/weak/draw/energy/heal/strength, all=all foes, exhaust, spread.
const C=(id,name,cost,type,rarity,art,text,o={})=>({id,name,cost,type,rarity,art,text,...o});
export const CARDS=[
C('ember-strike','Ember Strike',1,'attack','common','🗡️','Deal 7 damage. Apply 2 Burn.',{dmg:7,burn:2}),
C('ash-guard','Ash Guard',1,'skill','common','🛡️','Gain 9 Block.',{block:9}),
C('cinder-jab','Cinder Jab',0,'attack','common','👊','Deal 4 damage. Draw 1 card.',{dmg:4,draw:1}),
C('soot-veil','Soot Veil',1,'skill','common','🌫️','Gain 6 Block. Enemy Weak 1.',{block:6,weak:1}),
C('kindle','Kindle',1,'skill','common','🔥','Apply 5 Burn. Exhaust.',{burn:5,exhaust:1}),
C('rusty-spear','Rusty Spear',1,'attack','common','🔱','Deal 9 damage.',{dmg:9}),
C('coal-toss','Coal Toss',1,'attack','common','⚫','Deal 5 damage to ALL. 1 Burn.',{dmg:5,burn:1,all:1}),
C('breath','Deep Breath',0,'skill','common','💨','Gain 1 Energy. Exhaust.',{energy:1,exhaust:1}),
C('patch','Patchwork',1,'skill','common','🩹','Heal 4 HP. Gain 4 Block.',{heal:4,block:4}),
C('trip','Tripwire',1,'skill','common','🪢','Enemy Vulnerable 2.',{vuln:2}),
C('fan-flames','Fan the Flames',1,'skill','uncommon','🪭','SPREAD: copy Burn to ALL foes.',{spread:1}),
C('wind-shear','Wind Shear',1,'attack','uncommon','🌪️','Deal 6. Spread Burn to ALL.',{dmg:6,spread:1}),
C('molten-arc','Molten Arc',2,'attack','uncommon','🌋','Deal 14 damage. 3 Burn.',{dmg:14,burn:3}),
C('iron-umbrella','Iron Umbrella',2,'skill','uncommon','☂️','Gain 16 Block.',{block:16}),
C('second-wind','Second Wind',1,'skill','uncommon','🍃','Draw 3 cards. Exhaust.',{draw:3,exhaust:1}),
C('blood-coal','Blood Coal',0,'skill','uncommon','🩸','Lose 3 HP. Gain 2 Energy.',{energy:2,self:3}),
C('twin-cinders','Twin Cinders',1,'attack','uncommon','✌️','Deal 5 damage twice.',{dmg:5,hits:2}),
C('ashen-step','Ashen Step',1,'skill','uncommon','👣','Gain 7 Block. Draw 1.',{block:7,draw:1}),
C('pyre-rite','Pyre Rite',2,'power','uncommon','🕯️','POWER: +2 Burn every turn.',{power:'pyre'}),
C('stone-skin','Stone Skin',2,'power','uncommon','🗿','POWER: +4 Block every turn.',{power:'skin'}),
C('weak-point','Weak Point',1,'attack','uncommon','🎯','Deal 6. Vulnerable 2.',{dmg:6,vuln:2}),
C('smoke-bomb','Smoke Bomb',1,'skill','uncommon','💣','ALL foes Weak 2. Block 5.',{weak:2,all:1,block:5}),
C('furnace-heart','Furnace Heart',2,'power','rare','❤️‍🔥','POWER: +1 Energy every turn.',{power:'heart'}),
C('inferno','INFERNO',3,'attack','rare','☄️','Deal 18 to ALL. 4 Burn ALL.',{dmg:18,burn:4,all:1}),
C('phoenix','Phoenix Feather',2,'skill','rare','🪶','Heal 14 HP. Exhaust.',{heal:14,exhaust:1}),
C('dragon-breath','Dragon Breath',2,'attack','rare','🐉','Deal 12. Burn 6. Spread.',{dmg:12,burn:6,spread:1}),
C('obsidian-wall','Obsidian Wall',2,'skill','rare','🧱','Gain 22 Block. Draw 1.',{block:22,draw:1}),
C('execution','Execution',2,'attack','rare','🪓','Deal 10 + 2 per Burn stack.',{dmg:10,perBurn:2}),
C('storm-fan','Storm Fan',2,'skill','rare','🌀','Spread Burn twice. Draw 2.',{spread:2,draw:2}),
C('ash-phoenix','Ash Phoenix',3,'power','rare','🦅','POWER: revive once at 20 HP.',{power:'phoenix'}),
C('glass-knife','Glass Knife',1,'attack','uncommon','🔪','Deal 12. Exhaust.',{dmg:12,exhaust:1}),
C('ember-rain','Ember Rain',2,'attack','uncommon','🌧️','Deal 8 to ALL foes.',{dmg:8,all:1}),
C('fortify','Fortify',1,'skill','common','🏰','Gain 8 Block. Draw 1 if no Block.',{block:8}),
C('spark-dance','Spark Dance',1,'attack','common','✨','Deal 3 three times.',{dmg:3,hits:3}),
C('heavy-swing','Heavy Swing',2,'attack','common','🔨','Deal 16 damage.',{dmg:16}),
C('last-ember','Last Ember',0,'attack','rare','🌟','Deal 8. If foe Burning, +8.',{dmg:8,burnBonus:8}),
];
export const CARD_BY_ID=Object.fromEntries(CARDS.map(c=>[c.id,c]));
export const STARTER_DECK=['ember-strike','ember-strike','ember-strike','ember-strike','ash-guard','ash-guard','ash-guard','ash-guard','kindle','fan-flames'];
// Upgraded copy: +3 damage, +3 block, +2 burn, name gains +.
export function cardView(inst){const b=CARD_BY_ID[inst.id];if(!inst.up)return{...b,up:false};
  return{...b,up:true,name:b.name+' +',dmg:b.dmg?b.dmg+3:0,block:b.block?b.block+3:0,burn:b.burn?b.burn+2:0,
  text:b.text+(b.dmg?' (+3 dmg)':'')+(b.block?' (+3 block)':'')+(b.burn?' (+2 burn)':'')};}
export function draftPool(rng,act){const w=c=>c.rarity==='rare'?1+act:c.rarity==='uncommon'?4:6;
  const bag=[];for(const c of CARDS)for(let i=0;i<w(c);i++)bag.push(c.id);
  const out=[];while(out.length<3){const id=bag[Math.floor(rng()*bag.length)];if(!out.includes(id))out.push(id);}return out;}
