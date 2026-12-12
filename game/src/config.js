// ASHFALL DECK tuning: one run is 3 acts x 8 floors, 36 cards, 16 foes, 8 relics.
export const GAME = { title:'ASHFALL DECK', tagline:'Draft. Burn. Climb.', width:1280, height:800,
  acts:3, floorsPerAct:8, handSize:5, baseEnergy:3, maxHp:80, startGold:99 };
export const ACTS = [
  {name:'Act I — Cinder Stair', tint:'#ff7b33', note:'Ash imps guard the first stair.'},
  {name:'Act II — Glass Furnace', tint:'#ffd166', note:'The furnace learns your deck.'},
  {name:'Act III — Crown of Smoke', tint:'#c39ae8', note:'Burn the crown, or join it.'}];
export const ROOM_ICON = {battle:'⚔️',elite:'💀',rest:'🔥',shop:'🛒',event:'❓',boss:'👑',treasure:'🎁'};
export const ROOM_NAME = {battle:'Battle',elite:'Elite',rest:'Rest / Upgrade',shop:'Shop',event:'Event',boss:'BOSS',treasure:'Treasure'};
