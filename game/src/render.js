// Rendering: dense DOM screens sized 1280x800 so every screenshot shows the whole
// deckbuilder at thumbnail size — hand, energy orbs, intents, piles, relics, map.
import { ACTS, ROOM_ICON, ROOM_NAME } from './config.js';
import { cardView, CARD_BY_ID } from './cards.js';
import { intentLabel } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';
import { allNodes } from './map.js';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
export function topBar(s){return `<div class="top"><div class="logo">ASHFALL <span>DECK</span></div>
 <div class="pill">❤️ HP <b>${s.hp}/${s.maxHp}</b></div><div class="pill">🪙 Gold <b>${s.gold}</b></div>
 <div class="pill">🗼 Act <b>${s.act}</b> · Floor <b>${s.floor+1}/8</b></div>
 <div class="pill">🃏 Deck <b>${s.deck.length}</b></div><div class="pill">🎲 Seed <b>${s.seed}</b></div>
 <div class="relics">${s.relics.map((r,i)=>`<div class="relic" title="${esc(RELIC_BY_ID[r].name)}: ${esc(RELIC_BY_ID[r].text)}">${RELIC_BY_ID[r].art}<i>${i+1}</i></div>`).join('')||'<div class="pill">no relics yet</div>'}</div></div>`;}
export function cardHtml(inst,i,opts={}){const c=cardView(inst);
 return `<button class="card ${c.type} ${c.rarity==='rare'?'rare':''} ${opts.sel?'sel':''}" data-act="${opts.act||'card'}" data-i="${i}" ${opts.disabled?'disabled':''}>
 <span class="cost">${c.cost}</span><div class="cname">${esc(c.name)}</div>
 <div class="ctype">${c.type} · ${c.rarity}${c.exhaust?' · exhaust':''}</div><div class="cart">${c.art}</div>
 <div class="ctext">${esc(c.text)}</div>
 <div class="cmeta"><span>${c.dmg?`⚔️ ${c.dmg}${c.hits?'×'+c.hits:''} DMG`:c.block?`🛡️ ${c.block} BLOCK`:c.burn?`🔥 ${c.burn} BURN`:'✨ EFFECT'}</span>
 <span class="rarity ${c.rarity}Txt">${c.rarity}</span></div></button>`;}
function enemyHtml(e,i,s){const c=s.combat;const pct=Math.max(0,Math.round(e.hp/e.maxHp*100));
 const sel=c.selected>=0;
 return `<div class="enemy ${e.hp<=0?'dead':''} ${sel&&e.hp>0?'targetable':''}" data-act="target" data-i="${i}">
 <div class="intent ${e.intent.kind}"><small>INTENT</small>${intentLabel(e.intent)}</div>
 <div class="face">${e.art}</div><div class="ename">${esc(e.name)}</div>
 <div class="etype">${e.tier.toUpperCase()} · ${ACTS[s.act-1].name.split('—')[1]||''}</div>
 <div class="hpbar"><div class="hpfill" style="width:${pct}%"></div><div class="hptext">❤️ ${e.hp} / ${e.maxHp} HP${e.block?` · 🛡️ ${e.block}`:''}</div></div>
 <div class="status">${e.burn?`<span class="st burn">🔥 BURN ${e.burn}</span>`:''}${e.vuln?`<span class="st vuln">💔 VULN ${e.vuln}</span>`:''}${e.weak?`<span class="st weak">🌀 WEAK ${e.weak}</span>`:''}${e.str?`<span class="st">💪 STR +${e.str}</span>`:''}${!e.burn&&!e.vuln&&!e.weak?'<span class="st">no status</span>':''}</div></div>`;}
export function combatHtml(s){const c=s.combat;
 const orbs=Array.from({length:c.maxEnergy},(_,i)=>`<span class="orb ${i<c.energy?'':'off'}"></span>`).join('');
 return `${topBar(s)}<div class="stage">
 <div class="titlebar"><h1>${s.roomKind==='boss'?'👑 BOSS FIGHT':s.roomKind==='elite'?'💀 ELITE COMBAT':'⚔️ COMBAT'} — Turn ${c.turn}</h1>
 <p>Click a card, then a foe · keys 1–5 play · E end turn · D deck · M map</p></div>
 ${c.floats.map((f,i)=>`<div class="float" style="left:${330+f.at*320}px;top:${150+i*8}px">${f.text}</div>`).join('')}
 <div class="enemies">${c.enemies.map((e,i)=>enemyHtml(e,i,s)).join('')}</div>
 <div class="heroRow"><div class="hero"><div class="face">🧗</div><h3>The Ash Climber</h3>
 <p>❤️ ${s.hp}/${s.maxHp} HP · 🛡️ ${c.block} Block</p><p>${Object.keys(c.powers).length?'✨ Powers: '+Object.entries(c.powers).map(([k,v])=>`${k}×${v}`).join(', '):'No powers yet — draft one!'}</p></div>
 <div class="log">${c.log.slice(-3).join('<br>')}</div>
 <div class="energy"><div class="orbs">${orbs}</div><div class="energyNum">${c.energy}/${c.maxEnergy}</div><div class="keys">ENERGY</div></div></div>
 <div class="hand">${c.hand.map((inst,i)=>cardHtml(inst,i,{sel:c.selected===i,disabled:cardView(inst).cost>c.energy})).join('')}</div>
 <div class="controls"><div class="piles">
 <span class="pile">🂠 DRAW <b>${c.draw.length}</b></span><span class="pile">♻️ DISCARD <b>${c.discard.length}</b></span>
 <span class="pile">🔥 EXHAUST <b>${c.exhaust.length}</b></span><span class="pile">🃏 DECK <b>${s.deck.length}</b></span></div>
 <span class="keys">Burn ticks before foes act · Wind spreads Burn to ALL</span>
 <button id="endTurn" data-act="end">END TURN ▶</button></div></div>`;}
export function mapHtml(s){const floors=s.map;const nodes=allNodes(floors);
 const lines=nodes.flatMap(n=>n.next.map(id=>{const m=nodes.find(x=>x.id===id);
   return `<line x1="${n.x*8.6}" y1="${n.y*6.46}" x2="${m.x*8.6}" y2="${m.y*6.46}" stroke="${s.visited.includes(n.id)&&s.visited.includes(m.id)?'#ffd166':'#8a5a2b'}" stroke-width="${s.visited.includes(n.id)?7:4}" stroke-dasharray="10 7"/>`;}));
 return `${topBar(s)}<div class="stage"><div class="titlebar"><h1>🗺️ ${ACTS[s.act-1].name}</h1>
 <p>${ACTS[s.act-1].note} Choose a glowing room — every path climbs to the boss.</p></div>
 <div class="mapwrap"><div class="map"><svg width="860" height="646" style="position:absolute;inset:0">${lines.join('')}</svg>
 ${nodes.map(n=>{const cls=n.kind==='boss'?'boss':'';const state=s.current===n.id?'now':s.visited.includes(n.id)?'done':s.available.includes(n.id)?'avail':'';
  return `<button class="node ${cls} ${state}" style="left:${n.x}%;top:${n.y}%" data-act="room" data-id="${n.id}" ${state!=='avail'?'disabled':''}>${ROOM_ICON[n.kind]}<small>${ROOM_NAME[n.kind]} F${n.floor+1}</small></button>`;}).join('')}
 </div><div class="panel legend"><h2 style="margin:0 0 8px">🧭 Run so far</h2>
 ⚔️ Battles won <b>${s.stats.battles}</b><br>💀 Elites slain <b>${s.stats.elites}</b><br>
 🃏 Cards drafted <b>${s.stats.drafted}</b> · deck <b>${s.deck.length}</b><br>
 🔥 Damage dealt <b>${s.stats.damage}</b><br>🪙 Gold <b>${s.gold}</b> · ❤️ HP <b>${s.hp}/${s.maxHp}</b><br><br>
 <b>Legend</b><br>⚔️ Battle · 💀 Elite (relic!)<br>🔥 Rest: heal 30% / upgrade<br>
 🛒 Shop · ❓ Event · 🎁 Treasure<br>👑 Boss ends the act — Act III boss ends the RUN.<br><br>
 <span class="keys">Tip: ${esc(s.tip)}</span></div></div></div>`;}
export function draftHtml(s){return `${topBar(s)}<div class="stage">
 <div class="titlebar"><h1>🎴 DRAFT — choose 1 of 3 cards</h1><p>Victory spoils: +${s.rewardGold} gold · deck ${s.deck.length} cards · gold ${s.gold}</p></div>
 <div class="bigstats"><div class="stat"><b>${s.deck.length}</b><span>DECK SIZE</span></div>
 <div class="stat"><b>${s.gold}</b><span>GOLD</span></div><div class="stat"><b>${s.hp}/${s.maxHp}</b><span>HP</span></div>
 <div class="stat"><b>${s.relics.length}/8</b><span>RELICS</span></div><div class="stat"><b>Act ${s.act}</b><span>FLOOR ${s.floor+1}/8</span></div></div>
 <div class="choices">${s.draft.map((id,i)=>cardHtml({id,up:false},i,{act:'draft'})).join('')}</div>
 <div style="text-align:center;margin-top:20px"><button class="btn alt" data-act="skip-draft">Skip draft (+15 gold)</button>
 <span class="keys"> &nbsp;Rare cards glow gold · thin decks draw their best cards more often</span></div>
 <div class="panel" style="margin-top:18px;padding:12px 18px"><b>🃏 Current deck (${s.deck.length}):</b>
 <div class="deckgrid" style="margin-top:8px">${s.deck.map(d=>`<span class="mini">${CARD_BY_ID[d.id].art} ${esc(cardView(d).name)} · ${CARD_BY_ID[d.id].cost}⚡</span>`).join('')}</div></div></div>`;}
export function panelHtml(s){const p=s.panel;
 return `${topBar(s)}<div class="stage"><div class="panel" style="margin-top:26px">
 <div style="font-size:92px;text-align:center">${p.art}</div>
 <h1 style="text-align:center;font-size:46px;margin:4px">${esc(p.title)}</h1>
 <p style="text-align:center;font:700 21px Arial;color:#ffe6c4">${esc(p.text)}</p>
 ${p.stats?`<div class="bigstats">${p.stats.map(([v,l])=>`<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('')}</div>`:''}
 ${p.deck?`<h3>🃏 Final deck (${s.deck.length} cards)</h3><div class="deckgrid">${s.deck.map(d=>`<span class="mini">${CARD_BY_ID[d.id].art} ${esc(cardView(d).name)} · ${CARD_BY_ID[d.id].cost}⚡</span>`).join('')}</div>`:''}
 <div class="choices">${p.choices.map((ch,i)=>`<button class="btn ${i?'alt':''}" data-act="panel" data-i="${i}">${esc(ch.label)}</button>`).join('')}</div>
 </div></div>`;}
export function shopHtml(s){return `${topBar(s)}<div class="stage">
 <div class="titlebar"><h1>🛒 Ash Market — gold ${s.gold}</h1><p>Buy cards, remove a weak card, or leave. Prices in gold.</p></div>
 <div class="shopgrid" style="margin-top:22px">${s.shop.map((it,i)=>`<div style="text-align:center">${cardHtml({id:it.id,up:false},i,{act:'buy',disabled:s.gold<it.price||it.sold})}
 <div style="font:900 24px Arial;color:#ffd166;margin-top:8px">${it.sold?'SOLD':`🪙 ${it.price} gold`}</div></div>`).join('')}</div>
 <div style="text-align:center;margin-top:26px"><button class="btn" data-act="remove" ${s.gold<75?'disabled':''}>🔥 Burn a card from deck (75 gold)</button>
 <button class="btn alt" data-act="leave">Leave shop ▶</button></div></div>`;}
export function deckHtml(s){return `${topBar(s)}<div class="stage"><div class="panel">
 <h1>🃏 Your deck — ${s.deck.length} cards</h1>
 <div class="deckgrid">${s.deck.map(d=>`<span class="mini">${CARD_BY_ID[d.id].art} ${esc(cardView(d).name)} · ${CARD_BY_ID[d.id].cost}⚡ ${CARD_BY_ID[d.id].type}</span>`).join('')}</div>
 <p class="legend">Relics: ${s.relics.map(r=>`${RELIC_BY_ID[r].art} <b>${RELIC_BY_ID[r].name}</b> — ${esc(RELIC_BY_ID[r].text)}`).join('<br>')||'none yet'}</p>
 <button class="btn" data-act="back">◀ Back</button></div></div>`;}
export function render(s){const app=document.getElementById('app');
 app.innerHTML=s.screen==='combat'?combatHtml(s):s.screen==='map'?mapHtml(s):s.screen==='draft'?draftHtml(s)
  :s.screen==='shop'?shopHtml(s):s.screen==='deck'?deckHtml(s):panelHtml(s);}
