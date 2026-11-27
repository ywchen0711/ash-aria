// node tools/ai_cast.mjs - writes art/cast.json: the fifteen companions, the guests, the villains and the named people of
// the story, with the appearance tags the AI painter uses (C:\LongmenTactics\tools\ai_cast.py). Colours come from the
// game's own walking sprites (js/art.js LOOKS) so the painting matches them; age, build, clothes and weapon come from the
// story bible (STORY.md) and the cast table (js/data.js). A leading '!' on the face marks someone who must not be painted
// pretty (older, burly, bearded or comic).
import fs from 'fs';
import { CHARS } from '../js/data.js';
import { LOOKS } from '../js/art.js';
import { SPEAKERS } from '../js/story.js';

// the nearest of a few plain colour words to a hex colour
const NAMED = { black: '1e1a18', 'dark brown': '4a3020', brown: '7a4a28', auburn: 'a8502a', red: 'c83a3a', 'dark red': '7a2020', orange: 'd87a30',
  blonde: 'f0d070', 'platinum blonde': 'f0e8c0', white: 'f0f0f0', grey: 'a8a8a8', 'dark grey': '5a5a66', silver: 'd0d0e0', blue: '3a6ab8',
  'light blue': '8ab8e0', navy: '2a2e5a', teal: '2a7a7a', aquamarine: '7ad8b8', green: '5a8a3a', 'dark green': '3a5a30', purple: '6a3a8a',
  lavender: 'b8a0d8', violet: '8a3ab8', pink: 'e080a8', gold: 'd8b040', beige: 'c8b090', crimson: 'a83030', maroon: '6a2a2a', 'dark purple': '3a2a4a',
  'dark blue': '3a4a8a', charcoal: '3a3a40' };
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').slice(i, i + 2), 16));
function colour(h) {
  if (!h) return '';
  const c = rgb(h); let best = '', d = 1e9;
  for (const [n, v] of Object.entries(NAMED)) { const o = rgb(v), e = (c[0] - o[0]) ** 2 + (c[1] - o[1]) ** 2 + (c[2] - o[2]) ** 2; if (e < d) { d = e; best = n; } }
  return best;
}
function skin(h) { const [r, g, b] = rgb(h), l = (r + g + b) / 3; return l > 212 ? 'pale skin' : l > 185 ? '' : l > 150 ? 'tan skin' : 'dark skin'; }
// the sprite's hair style as hair words
const HAIR = { pony: 'ponytail', bandana: 'short hair', headband: 'spiky hair', topknot: 'topknot', wild: 'wild spiky hair', long: 'long hair',
  beard: 'short hair', mask: '', beret: 'long hair', hood: 'hair over one eye', regal: 'long hair, sidelocks', helmet: 'short hair', short: 'short hair' };

// who: subject + age + build; look: the sprite to take colours from; body: features; wear: clothes ({c} {c2} = sprite colours); gear: the held
// item; face; plain: must not be painted pretty; chibi: walks the maps and matters
const P = {
  aria:      { who: '1girl, teenage girl, slender', body: 'pink hair ribbon', wear: '{c} tunic, {c2} skirt', gear: 'sword', face: 'calm eyes, closed mouth' },
  rowan:     { who: '1boy, young man, lean', body: '{b} bandana', wear: '{c} courier jacket, {c2} trousers, messenger bag', gear: 'dagger', face: 'tired eyes, smirk' },
  edmund:    { who: '1boy, man, square jaw', body: 'goggles on head, {b} headband', wear: '{c} leather work coat, {c2} trousers, tool belt', gear: 'spear', face: 'confident smile' },
  sai:       { who: '1boy, young man, muscular, broad shoulders', body: '{b} headband', wear: '{c} martial arts gi, bare arms, {c2} sash, hand wraps', gear: '', face: 'determined eyes', plain: true },
  kiriyu:    { who: '1boy, old man, thin, wrinkled face', body: 'grey stubble, cloudy eyes', wear: '{c} kimono, {c2} hakama', gear: 'katana', face: 'narrowed eyes, frown', plain: true },
  galan:     { who: '1boy, little boy, small', body: 'band-aid on nose', wear: '{c} circus vest, {c2} sash, whistle necklace', gear: '', face: 'grin, fang' },
  selene:    { who: '1girl, young woman', body: '', wear: '{c} knight armor, {c2} cape', gear: 'sword, hand bell', face: 'serious eyes, closed mouth' },
  regis:     { who: '1boy, middle-aged man, stocky', body: '{h} beard, weathered face', wear: '{c} herder coat, {c2} scarf', gear: 'playing cards', face: 'kind eyes, smile', plain: true },
  nightcrow: { who: '1girl, woman, athletic', body: 'black face mask over mouth', wear: 'black ninja outfit, dark grey scarf, hawk on shoulder', gear: 'shuriken', face: 'cold eyes' },
  lili:      { who: '1girl, teenage girl, petite', body: 'freckles, {c2} beret', wear: '{c} smock dress', gear: 'calligraphy brush, big book', face: 'big eyes, open mouth' },
  bolo:      { who: '1boy, old man, chubby', hair: 'white hair, balding', body: 'long white beard, bushy eyebrows, monocle', wear: '{c} scholar robe, {c2} trim', gear: 'wooden staff, book', face: 'kind eyes', plain: true },
  moka:      { creature: 'no humans, white fox, snow fox, standing on hind legs, fluffy tail, pale blue markings, red neck ribbon, shrine bell' },
  uma:       { creature: 'no humans, stone golem, giant, beige stone body, mossy rocks, glowing blue face plate' },
  kagami:    { who: '1boy, teenage boy, thin, androgynous', body: 'lavender skin', wear: '{c} hooded robe, {c2} trim, mirror shards', gear: '', face: 'empty eyes, expressionless' },
  leopold:   { who: '1girl, mature woman, tall', body: '', wear: 'black magistrate coat, {c2} trim, {cape} cape', gear: 'sword', face: 'stern eyes, closed mouth' },
  hart:      { look: 'imperial', who: '1boy, man, burly', body: 'stubble, broken nose', wear: 'white plate armor, gold trim, white helmet', gear: 'lance', face: 'bored eyes', plain: true },
  gale:      { look: 'imperial', who: '1boy, young man, lanky', body: '', wear: 'white plate armor, gold trim, white helmet', gear: 'lance', face: 'nervous smile' },
  owen:      { who: '1boy, old man, thin, wrinkled face', body: 'long {h} beard', wear: '{c} robe, {c2} trim', gear: 'wooden staff', face: 'gentle eyes', plain: true },
  // the villains
  orsay:     { look: 'vissek', name: '歐瑟', who: '1boy, middle-aged man, thin', body: 'very pale skin, hollow cheeks', wear: '{c} conductor robes, {c2} trim, {cape} cape', gear: 'conductor baton', face: 'half-closed eyes, gentle smile', plain: true },
  kalan:     { name: '卡蘭', who: '1boy, man, broad shoulders', hair: 'black hair, short hair', body: 'scar on cheek', wear: 'dark purple plate armor, gold trim', gear: 'greatsword', face: 'stern eyes, frown', plain: true },
  gearwick:  { look: 'emperor', name: '齒輪伯爵', who: '1boy, middle-aged man, fat', body: 'big curled mustache, monocle, goggles on head', wear: '{c} frock coat, {c2} trim, {cape} cape', gear: 'wrench', face: 'smug, open mouth', plain: true },
  barg:      { name: '巴爾格', who: '1boy, man, muscular, burly', hair: '', body: 'bald, thick eyebrows, glowing crystal embedded in chest', wear: 'orange martial arts gi, torn sleeves, dark brown sash', gear: '', face: 'angry eyes, clenched teeth', plain: true },
  // the named people of the story
  jon:       { look: 'oldman', who: '1boy, old man, hunched', hair: 'white hair, balding', body: 'white beard', wear: '{c} wool coat, {c2} scarf', gear: 'bell hammer', face: 'squinting', plain: true },
  tobin:     { who: '1boy, old man, very old, thin', body: 'white beard, wrinkled face', wear: '{c} fisherman coat, {c2} trousers', gear: 'lantern', face: 'confused, cloudy eyes', plain: true },
  seren:     { who: '1girl, young woman', body: 'freckles', wear: '{c} dress, {c2} shawl', gear: 'letter', face: 'soft eyes, closed mouth' },
  father:    { look: 'oldwoman', who: '1girl, old woman, wrinkled face', hair: 'grey hair, hair bun', body: '', wear: '{c} shawl, faded ringmaster coat', gear: 'top hat', face: 'tired eyes', plain: true },
  ramus:     { look: 'astral', who: '1boy, old man, very old, frail', hair: 'very long white hair', body: 'long white beard, glowing', wear: 'white hooded robe, lavender trim', gear: '', face: 'closed eyes', plain: true },
  orwell:    { look: 'man', who: '1boy, middle-aged man, fat, double chin', body: 'mustache', wear: 'red noble coat, gold trim, crown', gear: 'wine glass', face: 'smug', plain: true },
  mina:      { look: 'woman', who: '1girl, old woman', hair: 'grey hair, hair bun', body: '', wear: 'pink kimono, white apron', gear: '', face: 'sleepy eyes, closed mouth', plain: true },
  ren:       { look: 'child', hc: 'black', who: '1boy, little boy', body: '', wear: 'light blue kimono', gear: 'wooden sword', face: 'big eyes, open mouth' },
  katie:     { look: 'girl', who: '1girl, little girl', hair: 'brown hair, twin braids', body: '', wear: '{c} dress, white apron', gear: '', face: 'shy, closed mouth' },
};
const SET = 'fantasy';

function entry(id, p) {
  const name = p.name || (CHARS[id] ? CHARS[id].name[0] : SPEAKERS[id] ? SPEAKERS[id][0] : id);
  if (p.creature) return { name, tags: `${p.creature}, ${SET}`, face: '', chibi: true };
  const L = LOOKS[p.look || (CHARS[id] && CHARS[id].look) || id] || LOOKS.man;
  const fill = (s) => s.replace('{c}', colour(L.cloth)).replace('{c2}', colour(L.cloth2)).replace('{cape}', colour(L.cape)).replace('{b}', colour(L.band)).replace('{h}', colour(L.hair));
  const out = [p.who];
  const s = /skin/.test(p.body || '') ? '' : skin(L.skin); if (s) out.push(s);
  // hair from the sprite unless the entry says it (p.hair: the words, or '' for none)
  const hc = p.hc || colour(L.hair), style = /helmet/.test(p.wear) ? '' : HAIR[L.style];
  const hair = p.hair ?? (L.style === 'mask' ? 'black hair, short hair' : `${hc} hair${style ? ', ' + style : ''}`);
  if (hair) out.push(hair);
  if (p.body) out.push(fill(p.body));
  out.push(fill(p.wear));
  if (p.gear) out.push(p.gear);
  out.push(SET);
  return { name, tags: out.join(', '), face: (p.plain ? '!' : '') + p.face, chibi: true };
}

const cast = {};
for (const [id, p] of Object.entries(P)) cast[id] = entry(id, p);
fs.mkdirSync(new URL('../art/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../art/cast.json', import.meta.url), JSON.stringify(cast, null, 1));
console.log(Object.keys(cast).length, 'people');
