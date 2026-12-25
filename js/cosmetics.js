// ── COSMETICS ─────────────────────────────────
// 🎨 What Epic and Legendary chests (and the weekly saga) give, and the
// Collection page. Four kinds, each changes something you see:
//   theme — the whole app's colours: buttons, glow, the Today card, the sky
//           v: [accent, accent-hi] · sky: the three glows behind everything
//   card  — the pattern of the Today card (drawn in cosmetics.css)
//   title — a name plate in your ☰ profile
//   boss  — who leads your weakest words into battle: v: its aura, q: its line
// Ids are stable (owned ones are stored by id): a look may be redrawn, an
// id never changes. No two of a kind may look alike — tools/quests/
// t-cosmetics.mjs measures it, and that every colour can be read.
const COS_FR = typeof IS_FRENCH_APP !== "undefined" && IS_FRENCH_APP;
const COSMETICS = [
  { id: "th_amber", kind: "theme", icon: "🟠", name: "Amber", rar: "common", v: ["#F5A623", "#FFD166"], sky: ["0,201,177", "245,166,35", "155,127,232"], free: true },
  { id: "th_ocean", kind: "theme", icon: "🌊", name: "Ocean", rar: "epic", v: ["#3BA3FF", "#7FDBFF"], sky: ["12,84,200", "0,190,220", "24,60,170"] },
  { id: "th_rose", kind: "theme", icon: "🌹", name: "Rose", rar: "epic", v: ["#F472B6", "#FCCBE6"], sky: ["190,40,120", "244,114,182", "150,70,190"] },
  { id: "th_mint", kind: "theme", icon: "🍃", name: "Mint", rar: "epic", v: ["#34D399", "#B4F5DA"], sky: ["5,150,105", "110,231,183", "16,110,130"] },
  { id: "th_violet", kind: "theme", icon: "🔮", name: "Violet", rar: "epic", v: ["#9D7BFF", "#7FA0FF"], sky: ["91,33,200", "120,90,255", "40,50,190"] },
  { id: "th_sunset", kind: "theme", icon: "🌇", name: "Sunset", rar: "epic", v: ["#FF8A3D", "#FF6FAE"], sky: ["200,70,40", "255,120,120", "130,40,140"] },
  { id: "th_ice", kind: "theme", icon: "❄️", name: "Ice", rar: "epic", v: ["#A8ECFA", "#F2FDFF"], sky: ["110,170,215", "200,240,255", "120,140,210"] },
  { id: "th_lime", kind: "theme", icon: "🍏", name: "Green Apple", rar: "epic", v: ["#A3E635", "#E6FF9E"], sky: ["70,130,20", "190,230,60", "20,100,60"] },
  { id: "th_cherry", kind: "theme", icon: "🍒", name: "Cherry", rar: "epic", v: ["#FF4568", "#FF9AAE"], sky: ["150,10,40", "255,50,80", "40,110,50"] },
  { id: "th_lavender", kind: "theme", icon: "🪻", name: "Lavender", rar: "epic", v: ["#DCC2FF", "#F7EFFF"], sky: ["130,110,200", "216,190,254", "90,130,150"] },
  { id: "th_coral", kind: "theme", icon: "🪸", name: "Coral Reef", rar: "epic", v: ["#FFA58C", "#FFE1CC"], sky: ["0,150,165", "255,150,125", "0,105,150"] },
  { id: "th_gold", kind: "theme", icon: "⚜️", name: "Royal Gold", rar: "legendary", v: ["#E9CB6B", "#FFF6CF"], sky: ["96,30,150", "233,203,107", "70,25,140"] },
  { id: "th_aurora", kind: "theme", icon: "🌌", name: "Aurora", rar: "legendary", v: ["#2DD4BF", "#B08CFF"], sky: ["16,200,140", "150,90,250", "30,180,230"] },
  { id: "th_ember", kind: "theme", icon: "🔥", name: "Ember", rar: "legendary", v: ["#FF5B3A", "#FFC44D"], sky: ["170,30,20", "255,130,20", "110,20,20"] },
  // boss skins
  { id: "bs_dragon", kind: "boss", icon: "🐲", name: "Jade Dragon", rar: "epic", v: "52,211,120", q: "Every word you forgot is in my hoard." },
  { id: "bs_squid", kind: "boss", icon: "🦑", name: "Deep Squid", rar: "epic", v: "244,114,150", q: "Ten arms. One for each mistake." },
  { id: "bs_ghost", kind: "boss", icon: "👻", name: "Forgetful Ghost", rar: "epic", v: "210,220,255", q: "Boo! Wait… what was the word again?" },
  { id: "bs_robot", kind: "boss", icon: "🤖", name: "Grammar Bot", rar: "epic", v: "90,190,235", q: "ERROR 404: your verb was not found." },
  { id: "bs_scorpion", kind: "boss", icon: "🐝", name: "Spelling Bee", rar: "epic", v: "255,205,50", q: "One wrong letter and I sting." },
  { id: "bs_zombie", kind: "boss", icon: "🧟", name: COS_FR ? "Undead Accent" : "Undead Umlaut", rar: "epic", v: "130,200,110", q: COS_FR ? "Give me your accents… é… è… êêê…" : "Give me your dots… ä… ö… üüü…" },
  { id: "bs_shark", kind: "boss", icon: "🦈", name: "Syntax Shark", rar: "epic", v: "70,130,220", q: "I smell a mistake from miles away." },
  { id: "bs_croc", kind: "boss", icon: "🐊", name: "Article Croc", rar: "epic", v: "60,160,80", q: COS_FR ? "Le, la, les? I swallow all three." : "Der, die, das? I swallow all three." },
  { id: "bs_bat", kind: "boss", icon: "🦇", name: "Night Verb", rar: "epic", v: "130,90,210", q: "I only conjugate after dark." },
  { id: "bs_spider", kind: "boss", icon: "🕷️", name: "Web of Tenses", rar: "epic", v: "200,60,70", q: "Past, present, future: all one web." },
  { id: "bs_octopus", kind: "boss", icon: "🦜", name: "Repeat Parrot", rar: "epic", v: "255,110,60", q: "Say it again! Say it again! Say it again!" },
  { id: "bs_trex", kind: "boss", icon: "🦄", name: "The Great Exception", rar: "legendary", v: "255,170,240", q: "No rule has ever caught me." },
  { id: "bs_alien", kind: "boss", icon: "👽", name: "Foreign Word", rar: "legendary", v: "120,255,160", q: "Take me to your dictionary." },
  // card patterns
  { id: "cb_none", kind: "card", icon: "▫️", name: "Plain", rar: "common", free: true },
  { id: "cb_stars", kind: "card", icon: "✨", name: "Starfield", rar: "epic" },
  { id: "cb_waves", kind: "card", icon: "🌊", name: "Waves", rar: "epic" },
  { id: "cb_dots", kind: "card", icon: "🟡", name: "Confetti Dots", rar: "epic" },
  { id: "cb_grid", kind: "card", icon: "📓", name: "Notebook", rar: "epic" },
  { id: "cb_stripes", kind: "card", icon: "🍬", name: "Candy Stripes", rar: "epic" },
  { id: "cb_hearts", kind: "card", icon: "💞", name: "Hearts", rar: "epic" },
  { id: "cb_zigzag", kind: "card", icon: "🧶", name: "Zigzag Knit", rar: "epic" },
  { id: "cb_glow", kind: "card", icon: "🌟", name: "Golden Frame", rar: "legendary" },
  { id: "cb_prism", kind: "card", icon: "🔷", name: "Prism", rar: "legendary" },
  // titles
  { id: "ti_none", kind: "title", icon: "🏷️", name: "No title", rar: "common", free: true },
  { id: "ti_word", kind: "title", icon: "🖋️", name: "Wordsmith", rar: "epic" },
  { id: "ti_knight", kind: "title", icon: "🛡️", name: "Grammar Knight", rar: "epic" },
  { id: "ti_owl", kind: "title", icon: "🦉", name: "Night Scholar", rar: "epic" },
  { id: "ti_rocket", kind: "title", icon: "🚀", name: "Speed Speller", rar: "epic" },
  { id: "ti_heart", kind: "title", icon: "🐿️", name: "Word Collector", rar: "epic" },
  { id: "ti_idiom", kind: "title", icon: "📜", name: "Idiom Hunter", rar: "epic" },
  { id: "ti_keeper", kind: "title", icon: "🕯️", name: "Streak Keeper", rar: "epic" },
  { id: "ti_slayer", kind: "title", icon: "⚔️", name: "Boss Slayer", rar: "epic" },
  { id: "ti_dict", kind: "title", icon: "📖", name: "Living Dictionary", rar: "legendary" },
  { id: "ti_sage", kind: "title", icon: "🧙", name: "Polyglot Sage", rar: "legendary" },
  { id: "ti_crown", kind: "title", icon: "👑", name: "Vocab Royalty", rar: "legendary" },
];
// The four kinds, in the Collection's order: the section, what it changes,
// what a new one is called when a chest gives it.
const COS_KINDS = [
  { k: "theme", label: "🎨 Themes", does: "The colours of the whole app", one: "New theme" },
  { k: "card", label: "🃏 Card patterns", does: "The background of your Today card", one: "New card pattern" },
  { k: "title", label: "🏷️ Titles", does: "Your name plate at the top of ☰", one: "New title" },
  { k: "boss", label: "👾 Boss skins", does: "Leads your weakest words into battle (Games → Bosses)", one: "New boss skin" },
];
function cosmeticById(id) { return COSMETICS.find(x => x.id === id) || null; }
function cosmeticOwned(id) { const c = cosmeticById(id); return !!c && (c.free || S.quests.cos.owned.includes(id)); }
function grantCosmetic(kind, minRar = "epic") {
  const idx = RARITIES.indexOf(minRar);
  let cands = COSMETICS.filter(c => !c.free && !S.quests.cos.owned.includes(c.id) && (!kind || c.kind === kind));
  const exact = cands.filter(c => c.rar === minRar);
  if (exact.length) cands = exact;
  else cands = cands.filter(c => RARITIES.indexOf(c.rar) >= Math.min(idx, 2));
  if (!cands.length) return null;
  const c = cands[Math.floor(Math.random() * cands.length)];
  S.quests.cos.owned.push(c.id);
  cosmeticNew([c.id, ...cosmeticNew()]);
  logEvent("cosmetic", { id: c.id });
  return c;
}
// Won and not looked at yet, latest first: marked NEW in the Collection,
// counted in ☰. (This device only: a nudge, not progress.)
function cosmeticNew(ids) {
  const key = STORAGE_KEY + "_cosnew";
  try {
    if (ids) localStorage.setItem(key, JSON.stringify([...new Set(ids)].slice(0, 30)));
    const l = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(l) ? l.filter(id => cosmeticById(id) && cosmeticOwned(id)) : [];
  } catch (e) { return ids || []; }
}
function activeCosmetic(kind) {
  const id = S.quests && S.quests.cos && S.quests.cos.on[kind];
  return id && cosmeticOwned(id) ? cosmeticById(id) : null;
}
function cosmeticOn(c) { return ((activeCosmetic(c.kind) || {}).id || (c.free ? c.id : "")) === c.id; }
function wearCosmetic(id) {
  const c = cosmeticById(id);
  if (!c || !cosmeticOwned(id)) return false;
  S.quests.cos.on[c.kind] = id;
  saveState();
  applyCosmetics();
  return true;
}
function equipCosmetic(id) {
  if (!wearCosmetic(id)) return;
  haptic("select");
  renderCollection(true);
}
const COS_THEME_VARS = ["--accent", "--accent-hi", "--accent-rgb", "--accent-dim", "--accent-glow", "--sky-1", "--sky-2", "--sky-3", "--sky-a"];
function applyCosmetics() {
  if (!S.quests) return;
  const th = activeCosmetic("theme"), root = document.documentElement.style;
  if (th && !th.free) {
    const [a, b] = th.v, vals = [a, b, hexRgb(a), hexA(a, 0.13), hexA(a, 0.35), ...th.sky, th.rar === "legendary" ? 1.7 : 1.4];
    COS_THEME_VARS.forEach((p, i) => root.setProperty(p, vals[i]));
  } else COS_THEME_VARS.forEach(p => root.removeProperty(p));
  document.body.classList.toggle("theme-legend", !!th && th.rar === "legendary");
  const cb = activeCosmetic("card");
  document.body.dataset.cardback = cb ? cb.id : "";
}
function hexRgb(hex) { const n = parseInt(hex.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; }
function hexA(hex, a) { return `rgba(${hexRgb(hex)},${a})`; }
function activeTitle() { const t = activeCosmetic("title"); return t && t.id !== "ti_none" ? t : null; }
function activeBossSkin() { return activeCosmetic("boss"); }

// ── WHAT IT LOOKS LIKE ────────────────────────
// The thing itself, small (a tile) or big (out of a chest): a theme's sky and
// button, a card's pattern, a name plate, a boss in its aura.
function cosmeticArtHtml(c) {
  if (c.kind === "theme") return `<span class="ca ca-theme" style="--a:${c.v[0]};--b:${c.v[1]};--s1:${c.sky[0]};--s2:${c.sky[1]};--s3:${c.sky[2]}"><span class="ca-ico">${c.icon}</span><i></i></span>`;
  if (c.kind === "card") return `<span class="ca ca-card pat" data-pat="${c.id}"></span>`;
  if (c.kind === "boss") return `<span class="ca ca-boss" style="--aura:${c.v}"><span class="ca-ico">${c.icon}</span></span>`;
  return `<span class="ca ca-title"><span class="ca-ico">${c.icon}</span></span>`;
}
// A chest's collectible, shown as a card before the rest of the loot.
function prizeHtml(p) {
  const x = p.cos ? cosmeticById(p.cos) : idiomList().find(i => i.id === p.idiom);
  if (!x) return "";
  const kind = p.cos ? COS_KINDS.find(k => k.k === x.kind) : null;
  return `<div class="prize r-${x.rar}">
    ${kind ? cosmeticArtHtml(x) : `<span class="ca ca-idiom"><span class="ca-ico">${x.icon}</span></span>`}
    <div class="prize-kind">${RARITY_INFO[x.rar].name} · ${kind ? kind.one : "New idiom card"}</div>
    <div class="prize-name">${escapeHtml(kind ? x.name : x.p)}</div>
    <div class="prize-does">${escapeHtml(kind ? (x.q ? `“${x.q}”` : kind.does) : x.mean)}</div>
    ${kind ? `<button class="prize-btn" onclick="prizeWear('${x.id}', this)">Use it now</button>`
      : `<button class="prize-btn" onclick="openIdiom('${x.id}')">📜 Read it</button>`}
  </div>`;
}
function prizeWear(id, btn) {
  if (!wearCosmetic(id)) return;
  cosmeticNew(cosmeticNew().filter(x => x !== id));
  btn.disabled = true;
  btn.textContent = "✓ In use";
  haptic("correct");
}

// ── COLLECTION PAGE ───────────────────────────
const _collOpen = {}; // the kinds whose locked ones are shown
function collToggle(k) { _collOpen[k] = !_collOpen[k]; renderCollection(true); }
// The things chests give to use, one line each: a tap says what it does.
function collItems() {
  const Q = S.quests;
  return [
    { icon: "🧊", n: Q.freezes, cap: FREEZE_CAP, name: "Freezes", does: "Covers a missed day by itself, so your streak lives on." },
    { icon: "🎟️", n: Q.tokens, cap: TOKEN_CAP, name: "Rerolls", does: "Tap 🎲 on a quest to swap it for another." },
    { icon: "⚡", n: Q.boosts, name: "Boosts", does: "Your next Today session gives ×1.5 XP. Used by itself." },
    { icon: "🛡️", n: Q.shields, cap: SHIELD_CAP, name: "Shields", does: "When a miss would cost a word its stage, tap “🛡️ Shield it” to keep it." },
    { icon: "🗝️", n: Q.keys, name: "Boss keys", tile: "Keys", does: "Summon a minion whenever you like: Games → Bosses." },
    { icon: "❤️", n: Q.hearts, cap: heartCap(), name: "Boss hearts", tile: "Hearts", does: "Bring them to a 👑 deck boss: each one forgives a mistake. Losing the fight spends them." },
  ];
}
function collItemTap(i) {
  const it = collItems()[i], el = document.getElementById("coll-does");
  document.querySelectorAll(".coll-use").forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); });
  el.innerHTML = `<b>${it.icon} ${it.name}</b> ${escapeHtml(it.does)}`;
}
function collTileHtml(c, fresh) {
  const own = cosmeticOwned(c.id), on = own && cosmeticOn(c), inner = `${cosmeticArtHtml(c)}
    <span class="coll-txt"><span class="coll-name">${escapeHtml(c.name)}</span><span class="coll-rar">${on ? "✓ In use" : own ? (c.free ? "Always yours" : RARITY_INFO[c.rar].name) : `🔒 ${RARITY_INFO[c.rar].name}`}</span></span>
    ${fresh.includes(c.id) ? `<span class="coll-new">NEW</span>` : ""}`;
  const cls = `coll-item k-${c.kind} r-${c.rar} ${on ? "on" : ""}`;
  return own ? `<button class="${cls} own" onclick="equipCosmetic('${c.id}')" aria-pressed="${on}">${inner}</button>` : `<div class="${cls} locked">${inner}</div>`;
}
// again: redrawn after a tap — nothing slides in, you stay where you were.
function renderCollection(again = false) {
  showGameScreen();
  if (again !== true) logScreen("collection");
  const all = COSMETICS.filter(c => !c.free), owned = all.filter(c => cosmeticOwned(c.id)).length, Q = S.quests;
  const rank = c => c.free ? 0 : c.rar === "legendary" ? 1 : 2;
  const fresh = cosmeticNew();
  const y = window.scrollY;
  document.getElementById("main-screen").innerHTML = `<div class="screen coll-screen ${again === true ? "still" : ""}" data-nav="">
    <div class="screen-top"><div class="screen-label">🎨 Collection · ${owned}/${all.length}</div>${backBtnHtml()}</div>
    ${Q.pending.length ? `<button class="g-big-btn coll-chest" onclick="openPendingChest()">🎁 Open your chest${Q.pending.length > 1 ? `s (${Q.pending.length})` : ""}</button>` : ""}
    <div class="coll-uses">${collItems().map((it, i) => `<button class="coll-use ${it.n ? "" : "none"}" aria-pressed="false" onclick="collItemTap(${i})"><span class="cu-i">${it.icon}</span><b>${it.n}${it.cap ? `<small>/${it.cap}</small>` : ""}</b><span class="cu-n">${it.tile || it.name}</span></button>`).join("")}</div>
    <div class="coll-does" id="coll-does" aria-live="polite">Tap one to see what it does · 📦 ${Q.chest.opened} chest${Q.chest.opened === 1 ? "" : "s"} opened</div>
    ${COS_KINDS.map(({ k, label, does }) => {
      const list = COSMETICS.filter(c => c.kind === k), mine = list.filter(c => cosmeticOwned(c.id)).sort((a, b) => rank(a) - rank(b));
      const left = list.filter(c => !cosmeticOwned(c.id)).sort((a, b) => rank(b) - rank(a)), leg = left.filter(c => c.rar === "legendary").length;
      const total = list.filter(c => !c.free).length;
      return `<section class="coll-sec"><div class="coll-head"><div class="stats-section-title">${label}</div><span>${total - left.length}/${total}</span></div>
      <div class="coll-sub">${does}</div>
      <div class="coll-grid k-${k}">${mine.map(c => collTileHtml(c, fresh)).join("")}${_collOpen[k] ? left.map(c => collTileHtml(c, fresh)).join("") : ""}</div>
      ${left.length ? `<button class="coll-more" aria-expanded="${!!_collOpen[k]}" onclick="collToggle('${k}')">${_collOpen[k] ? "Hide the ones to win ▴" : `🔒 ${left.length} to win${leg ? ` · ${leg} legendary` : ""} — take a look ▾`}</button>` : `<div class="coll-full">✓ You have them all</div>`}</section>`;
    }).join("")}
    ${typeof idiomSectionHtml === "function" ? idiomSectionHtml() : ""}
    ${typeof collectionsSummaryHtml === "function" ? collectionsSummaryHtml() : ""}
    <div class="coll-how">Epic and Legendary chests always hold something new: an idiom card or a cosmetic. A finished weekly saga gives a cosmetic too.</div>
  </div>`;
  if (again === true) window.scrollTo(0, y); else if (fresh.length) cosmeticNew([]);
}
