// World flavour: the ash tower, its three acts and the events between fights.
export const EVENTS=[
{art:'🪦',title:'Shrine of Cinders',text:'A shrine still warm. Offer blood, or take its coal?',
 choices:[{label:'Offer 8 HP → gain a Rare card',fx:'rare'},{label:'Take coal → +45 gold',fx:'gold'}]},
{art:'🧳',title:'Lost Climber',text:'A climber trades stories for supplies.',
 choices:[{label:'Trade 30 gold → heal 18 HP',fx:'heal'},{label:'Listen → upgrade a card',fx:'upgrade'}]},
{art:'🕳️',title:'Cracked Furnace',text:'Heat roars from a crack in the stair.',
 choices:[{label:'Reach in → relic, lose 6 HP',fx:'relic'},{label:'Walk past safely',fx:'skip'}]},
{art:'📚',title:'Burned Library',text:'One book survived. Its pages are cards.',
 choices:[{label:'Read → draft 1 of 3 cards',fx:'draft'},{label:'Burn it → remove a card',fx:'remove'}]}];
export const TIPS=['Burn ticks BEFORE enemies act — stack it, then Fan the Flames.',
'Weak foes hit 25% softer. Vulnerable foes take 50% more damage.',
'Exhaust thins your deck for the rest of the fight. Thin decks win.',
'Elites pay relics. Rest sites heal 30% OR upgrade a card.',
'The Crown of Smoke summons bats — save an all-foe card for them.'];
