// 8 relics: passive run-changers shown in the top relic row with stack counters.
export const RELICS=[
{id:'ember-locket',name:'Ember Locket',art:'🔥',text:'Start combat: 3 Burn to all foes.'},
{id:'iron-boots',name:'Iron Boots',art:'🥾',text:'+6 Block at combat start.'},
{id:'gold-tooth',name:'Gold Tooth',art:'🦷',text:'+40% gold from battles.'},
{id:'phoenix-ash',name:'Phoenix Ash',art:'🪶',text:'Heal 6 HP after each elite.'},
{id:'wind-chime',name:'Wind Chime',art:'🎐',text:'Spread also deals 3 damage.'},
{id:'deep-pockets',name:'Deep Pockets',art:'👖',text:'Draw +1 card on turn 1.'},
{id:'coal-heart',name:'Coal Heart',art:'🖤',text:'+12 Max HP. Heal 12 now.'},
{id:'lucky-coin',name:'Lucky Coin',art:'🪙',text:'Drafts always offer a Rare.'}];
export const RELIC_BY_ID=Object.fromEntries(RELICS.map(r=>[r.id,r]));
