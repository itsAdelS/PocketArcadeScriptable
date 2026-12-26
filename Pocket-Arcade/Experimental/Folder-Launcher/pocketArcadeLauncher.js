// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: gamepad;
// @arcade-launcher
// Pocket Arcade launcher for Scriptable
//
// - Install this script in Scriptable's main folder and put the games in "Pocket-Arcade/".
// - All subfolders are searched on every start and while the library is open.
//   New games show up on their own, marked NEW. Recognized are
//     - Scriptable scripts (.js) that show a WebView, and
//     - plain web games (.html; index.html if a folder has several files).
// - Games run inside this script. Whatever they save to Scriptable's main folder, localStorage
//   included, goes to "Pocket-Arcade/Saves/" instead. The game files are not changed.
// - Optional header in a game:
//     // @pocket-arcade {"title":"My Game","genre":"Puzzle","icon":"puzzle"}
//   icon: game, dungeon, runner, space, puzzle, pet

const FOLDER = 'Pocket-Arcade';
const SAVE_FOLDER = 'Saves';
const SKIP_DIRS = ['saves', 'src', 'test', 'tests', 'node_modules', 'lib', 'libs', 'vendor', 'assets', 'build', 'dist'];
const MAX_DEPTH = 5;

// ---------------------------------------------------------------- Pixel art

const COLORS = { g: '#e9bd7a', o: '#d38a55', r: '#d77e76', w: '#ebebd9', b: '#7fb8c9', n: '#4d7f96', e: '#91bd8b', d: '#4f7a5c', p: '#b7a1d5', v: '#75628f', k: '#18262c', s: '#8fa3a3' };
const SPRITES = {
  deadsignal: ['....eeee....', '..ee....ee..', '.e...ee...e.', '.e...ee...e.', 'e..........e', 'e.ee.rr.ee.e', 'e.ee.rr.ee.e', 'e..........e', '.e...ee...e.', '.e...ee...e.', '..ee....ee..', '....eeee....'],
  pocketabyss: ['.....gg.....', '.....g......', '....ggg.....', '..ggggggg...', '.gggggggggo.', 'oggkkggbbggo', 'oggkkgbbbbgo', 'ogggggbbbbgo', '.oggggobbgo.', '..ooooooooo.', '...k....k...', '..kkk..kkk..'],
  pocketangler: ['............', '......bb....', '.....bbbb...', 'n...bbbbbb..', 'nn.bbbbbkbb.', 'nnnbbbbbbbbw', 'nnnbnbnbbbbw', 'nn.bbbbbbbb.', 'n...wwwwww..', '.....nn.....', '......n.....', '............'],
  pocketbeat: ['....pppppppp', '....pppppppp', '....p......p', '....p......p', '....p......p', '....p......p', '....p......p', '.vvvp...vvvp', 'vppvv..vppvv', 'vpppv..vpppv', '.vvv....vvv.', '............'],
  pocketdepths: ['.wwwwwwwwww.', 'wwwwwwwwwwww', 'wwkkwwwwkkww', 'wwkkwwwwkkww', 'wwwwwwwwwwww', 'wwwwwrrwwwww', 'wwwwwrrwwwww', 'wwwwwwwwwwww', 'wwkkwwwwkkww', 'wwkkwwwwkkww', 'wwwwwwwwwwww', '.ssssssssss.'],
  pocketgrimoire: ['....gg......', '....ggg..g..', '...ggggggg..', '..oggggggo..', '..oggggggo..', '.oogkggkgoo.', '.oogkggkgoo.', '.ooggggggoo.', '..oggkkggo..', '..oggggggo..', '..oo.oo.oo..', '..oo....oo..'],
  pocketpinball: ['....ssss....', '..ssswwsss..', '.ssswwwwsss.', '.sssswwssss.', '.ssssssssss.', '..ssssssss..', '....ssss....', '............', 'gg........gg', '.ggg....ggg.', '...gg..gg...', '............'],
  pocketpursuit: ['............', '....r..b....', '...wwwwww...', '..wbbwbbbw..', '.wbbbwbbbbw.', 'wwwwwwwwwwww', 'wkkkkkkkkkkw', 'gwwwwwwwwwwr', 'wwkkwwwwkkww', '..kssk.kssk.', '...kk...kk..', '............'],
  rifthopper: ['...eeeeeeee.', '...eekeeeee.', '...eeeeeeee.', '...eeeee....', '...eeeeeee..', 'e..eeee.....', 'ee.eeeeee...', 'eeeeeeee.e..', '.eeeeeee....', '..eeeee.....', '...e..e.....', '...ee.ee....'],
  stardrift: ['.....ww.....', '.....ww.....', '....wwww....', '....wbbw....', '....wbbw....', '...wwwwww...', '.b.wwwwww.b.', '.bwwwwwwwwb.', 'bbwwwwwwwwbb', 'bb.wwwwww.bb', 'b...gggg...b', '.....rr.....'],
  pocketpool: ['....nnnn....', '..nnnnnnnn..', '.nnnwwwwnnn.', '.nnwwnnwwnn.', 'nnnwwnnwwnnn', 'nnnnwwwwnnnn', 'nnnwwnnwwnnn', 'nnnwwnnwwnnn', '.nnnwwwwnnn.', '.nnnnnnnnnn.', '..nnnnnnnn..', '....nnnn....'],
  pocketmuseum: ['.....gg.....', '...gggggg...', '.gggggggggg.', 'gggggggggggg', '............', '.ww..ww..ww.', '.ww..ww..ww.', '.ww..ww..ww.', '.ww..ww..ww.', '.ww..ww..ww.', 'ssssssssssss', 'ssssssssssss'],
  // generic symbols for new games
  game: ['............', '............', '..ssssssss..', '.ssssssssss.', 'sskssssssrss', 'skkksssgssss', 'sskssssssrss', 'ssssssssssss', 'ssss....ssss', 'sss......sss', '.s........s.', '............'],
  dungeon: ['s.ss.ss.ss.s', 'ssssssssssss', 'ssssssssssss', '.ssssssssss.', '.ssskkkksss.', '.sskkkkkkss.', '.sskkggkkss.', '.sskkggkkss.', '.sskkkkkkss.', '.sskkkkkkss.', 'sssggggggsss', 'ssssssssssss'],
  puzzle: ['bbbb.gggg...', 'bbbb.gggg...', 'bbbb.gggg...', 'bbbb.gggg...', '............', 'gggg.rrrr...', 'gggg.rrrr...', 'gggg.rrrr...', 'gggg.rrrr...', '.......eeee.', '.......eeee.', '.......eeee.'],
};
SPRITES.runner = SPRITES.rifthopper;
SPRITES.space = SPRITES.stardrift;
SPRITES.pet = SPRITES.pocketgrimoire;

// Details for games without a @pocket-arcade header.
const KNOWN = {
  pocketdepths: { title: 'Pocket Depths', genre: 'Dice roguelike' },
  rifthopper: { title: 'Rift Hopper', genre: 'Endless runner' },
};

// ---------------------------------------------------------------- Helpers

const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const clip = (s, n) => typeof s === 'string' ? s.trim().slice(0, n) : '';
const message = e => String(e && e.message || e);
const timers = new Set(); // keep a reference so a running timer is not garbage collected
const sleep = ms => new Promise(done => {
  if (typeof Timer === 'undefined') return setTimeout(done, ms);
  const t = new Timer(); timers.add(t);
  t.timeInterval = ms; t.repeats = false; t.schedule(() => { timers.delete(t); done(); });
});
const within = (promise, ms) => Promise.race([Promise.resolve(promise).catch(() => null), sleep(ms).then(() => null)]);
const json = v => JSON.stringify(v === undefined ? null : v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const bare = p => String(p).replace(/^\/private(?=\/var\/)/, '').replace(/\/+$/, '');
const prettify = s => s.replace(/[-_]+/g, ' ').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/\b[a-z]/g, c => c.toUpperCase()).trim();
// On older systems, iCloud files that are not downloaded yet are named ".name.icloud".
const realName = n => { const m = /^\.(.+)\.icloud$/.exec(n); return m ? m[1] : n; };

// ---------------------------------------------------------------- Folders

const managers = [];
try { const c = FileManager.iCloud(); c.documentsDirectory(); managers.push(c); } catch (_) {}
managers.push(FileManager.local());

function locate() {
  for (const m of managers) try {
    const dir = m.documentsDirectory();
    const hit = m.listContents(dir).find(n => norm(n) === norm(FOLDER) && m.isDirectory(m.joinPath(dir, n)));
    if (hit) return { fm: m, folder: hit };
  } catch (_) {}
  return { fm: managers[0], folder: FOLDER };
}
const { fm, folder } = locate();
const ROOT = fm.joinPath(fm.documentsDirectory(), folder);
const SAVES = fm.joinPath(ROOT, SAVE_FOLDER);
const STATE_FILE = fm.joinPath(SAVES, '_arcade.json');
const DOCS = managers.map(m => m.documentsDirectory());

const ensureDir = p => { if (!fm.fileExists(p)) fm.createDirectory(p, true); };
const downloaded = p => { try { return fm.fileExists(p) && (!fm.isFileStoredIniCloud(p) || fm.isFileDownloaded(p)); } catch (_) { return fm.fileExists(p); } };
async function fetchFile(p, ms = 12000) {
  if (!downloaded(p)) { log('download ' + p.slice(ROOT.length + 1)); await within((async () => fm.downloadFileFromiCloud(p))(), ms); }
  return downloaded(p);
}

// ---------------------------------------------------------------- Log

// Set DEBUG to true to log the last few runs to Saves/_log.txt. Every step is written immediately,
// so the file also shows how far the launcher got if it hangs.
const DEBUG = false;
const LOG_FILE = fm.joinPath(SAVES, '_log.txt');
const started = Date.now();
let logText = null;
function log(text) {
  if (!DEBUG || config.runsInWidget) return;
  try {
    if (logText === null) {
      ensureDir(SAVES);
      let old = '';
      try { if (downloaded(LOG_FILE)) old = fm.readString(LOG_FILE); } catch (_) {}
      logText = old.split('\n=== ').slice(-4).join('\n=== ').slice(-12000) + '\n=== ' + new Date().toISOString() + ' ' + Device.systemName() + ' ' + Device.systemVersion() + '\n';
    }
    logText += ((Date.now() - started) / 1000).toFixed(1) + ' ' + text + '\n';
    fm.writeString(LOG_FILE, logText);
  } catch (_) {}
}
/** Waits for a step, but not forever. Errors are passed on, timeouts are logged. */
async function step(name, promise, ms = 10000) {
  const late = {};
  const result = await Promise.race([promise, sleep(ms).then(() => late)]);
  log(name + (result === late ? ': TIMEOUT' : ': ok'));
  return result === late ? null : result;
}

// ---------------------------------------------------------------- Library

let state = { version: 1, last: null, played: {}, index: {} };
let stateText = '';
let stateSafe = true; // false: the file is still in iCloud, so do not overwrite it
let firstRun = true;

async function loadState() {
  const exists = fm.fileExists(SAVES) && fm.listContents(SAVES).map(realName).includes('_arcade.json');
  if (!exists) return;
  firstRun = false;
  if (!await fetchFile(STATE_FILE, config.runsInWidget ? 3000 : 12000)) { stateSafe = false; return; }
  try {
    const x = JSON.parse(fm.readString(STATE_FILE));
    if (x && x.version === 1) state = { version: 1, last: x.last || null, played: x.played || {}, index: x.index || {} };
    stateText = JSON.stringify(state);
  } catch (_) {} // only a cache and "last played", will be rebuilt
}
function saveState() {
  const text = JSON.stringify(state);
  if (!stateSafe || text === stateText) return;
  try { ensureDir(SAVES); fm.writeString(STATE_FILE, text); stateText = text; } catch (e) { console.warn('Pocket Arcade: ' + message(e)); }
}

/** All game files below Pocket-Arcade, as paths relative to that folder. */
function findFiles(rel = '', depth = 0) {
  const dir = rel ? fm.joinPath(ROOT, rel) : ROOT;
  let names;
  try { names = fm.listContents(dir).map(realName); } catch (_) { return []; }
  const scripts = [], pages = [], below = [];
  for (const name of Array.from(new Set(names)).sort()) {
    if (name.startsWith('.')) continue;
    const path = rel ? rel + '/' + name : name;
    if (/\.js$/i.test(name)) scripts.push(path);
    else if (/\.html?$/i.test(name)) pages.push(path);
    else if (depth < MAX_DEPTH && !SKIP_DIRS.includes(name.toLowerCase()) && fm.isDirectory(fm.joinPath(ROOT, path))) below.push(...findFiles(path, depth + 1));
  }
  const index = pages.find(p => /(^|\/)index\.html?$/i.test(p));
  return [...scripts, ...(index ? [index] : pages), ...below];
}

/** Reads title, genre and symbol from the source. Nothing is executed here. */
function inspect(path, source) {
  const parts = path.split('/'), file = parts[parts.length - 1].replace(/\.(js|html?)$/i, '');
  const html = !/\.js$/i.test(path), base = norm(file);
  if (!html && (/^\/\/ @arcade-launcher/m.test(source.slice(0, 2000)) || base.startsWith('pocketarcade'))) return { game: false };
  let tag = {};
  const line = /^\s*\/\/\s*@pocket-arcade\s+(\{.*\})\s*$/m.exec(source.slice(0, 8192));
  if (line) try { tag = JSON.parse(line[1]) || {}; } catch (_) {}
  if (!html && !line && !/\bnew\s+WebView\b|\bWebView\s*\.\s*load(HTML|File|URL)\b/.test(source)) return { game: false };
  const known = KNOWN[base] || {};
  const pageTitle = html ? (/<title>([^<]{1,60})<\/title>/i.exec(source) || [])[1] : '';
  const fallback = html && base === 'index' && parts.length > 1 ? parts[parts.length - 2] : file;
  const sprite = SPRITES[base] ? base : (Object.prototype.hasOwnProperty.call(SPRITES, tag.icon) ? tag.icon : 'game');
  return { game: true, title: clip(tag.title, 40) || known.title || clip(pageTitle, 40) || prettify(fallback), genre: clip(tag.genre, 40) || known.genre || (html ? 'Web game' : 'Homebrew game'), sprite };
}

/** Looks for games. Unchanged files come from the cache. */
async function scan() {
  const games = [], index = {};
  for (const path of findFiles()) {
    const full = fm.joinPath(ROOT, path), old = state.index[path];
    const ready = downloaded(full) || (!old && !config.runsInWidget && await fetchFile(full));
    let entry = old;
    if (ready) {
      let stamp = '';
      try { const d = fm.modificationDate(full); stamp = String(d ? Math.floor(d.getTime() / 1000) : 0); } catch (_) {}
      if (!old || old.stamp !== stamp) try {
        entry = { ...inspect(path, fm.readString(full)), stamp, isNew: old ? !!old.isNew : !firstRun };
      } catch (_) { if (!old) continue; }
    }
    if (!entry) continue;
    index[path] = entry;
    if (entry.game) games.push({ id: path, title: entry.title, genre: entry.genre, sprite: entry.sprite, isNew: !!entry.isNew, played: state.played[path] || 0, cloud: !ready });
  }
  firstRun = false;
  state.index = index;
  if (!config.runsInWidget) saveState();
  return games.sort((a, b) => (b.isNew - a.isNew) || a.title.localeCompare(b.title));
}
const lastGame = games => games.find(g => g.id === state.last) || null;

// ---------------------------------------------------------------- Redirect saves

/** FileManager for a game: "documents" points to Pocket-Arcade/Saves instead of the main folder. */
function sandbox(gameName) {
  const initial = new Set(fm.listContents(SAVES).map(realName));
  const stem = n => n.replace(/\d+(?=\.\w+$)/, '#');
  const stems = new Set(Array.from(initial).map(stem));

  const map = path => {
    if (typeof path !== 'string') return path;
    const p = bare(path);
    for (const d of DOCS.map(bare)) {
      if (p === d) return SAVES;
      if (!p.startsWith(d + '/')) continue;
      const rel = p.slice(d.length + 1);
      if (rel === folder) return ROOT;
      return rel.startsWith(folder + '/') ? fm.joinPath(ROOT, rel.slice(folder.length + 1)) : fm.joinPath(SAVES, rel);
    }
    return path;
  };
  // Move this game's older saves over from the main folder once, unless there are saves here already.
  const adopt = path => {
    if (!path.startsWith(SAVES + '/') || fm.fileExists(path)) return;
    const name = path.slice(SAVES.length + 1);
    if (name.includes('/') || !/\.json$/i.test(name) || !norm(name).startsWith(gameName) || stems.has(stem(name)) || initial.has(name)) return;
    managers.forEach((m, i) => {
      const from = m.joinPath(DOCS[i], name);
      if (fm.fileExists(path) || !m.fileExists(from) || m.isDirectory(from)) return;
      const text = m.readString(from);
      fm.writeString(path, text);
      if (fm.readString(path) === text) m.remove(from);
    });
  };
  const READS = ['read', 'readString', 'readImage', 'fileExists', 'fileSize', 'modificationDate', 'creationDate'];
  const PLAIN = ['joinPath', 'fileName', 'fileExtension', 'bookmarkedPath', 'bookmarkExists'];
  const wrap = native => new Proxy({}, {
    get(_, key) {
      if (key === 'documentsDirectory') return () => SAVES;
      if (key === 'libraryDirectory') return () => { const p = fm.joinPath(SAVES, 'Library'); ensureDir(p); return p; };
      const value = native[key];
      if (typeof value !== 'function') return value;
      if (PLAIN.includes(key)) return (...a) => value.apply(native, a);
      const two = key === 'move' || key === 'copy';
      return (...a) => {
        if (a.length) a[0] = map(a[0]);
        if (two) a[1] = map(a[1]);
        if (READS.includes(key)) try { adopt(a[0]); } catch (e) { console.warn('Pocket Arcade: ' + message(e)); }
        return value.apply(native, a);
      };
    },
  });
  return { local: () => wrap(fm), iCloud: () => wrap(fm) };
}

// ---------------------------------------------------------------- Page parts

/** Replaces localStorage in pages loaded with loadHTML. The content is stored in Saves. */
const storageScript = saved => `<script>(function(){var d=${json(saved)},m={getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[String(k)]=String(v)},removeItem:function(k){delete d[String(k)]},clear:function(){d={}},key:function(i){var k=Object.keys(d)[i];return k===undefined?null:k}};
var s=new Proxy({},{get:function(_,k){return k==='length'?Object.keys(d).length:m[k]||(typeof k==='string'&&Object.prototype.hasOwnProperty.call(d,k)?d[k]:undefined)},set:function(_,k,v){d[k]=String(v);return true},deleteProperty:function(_,k){delete d[k];return true},ownKeys:function(){return Object.keys(d)},getOwnPropertyDescriptor:function(_,k){return Object.prototype.hasOwnProperty.call(d,k)?{value:d[k],writable:true,enumerable:true,configurable:true}:undefined},has:function(_,k){return k in d}});
try{Object.defineProperty(window,'localStorage',{value:s,configurable:true});window.__arcadeStorage=function(){return JSON.stringify(d)}}catch(e){}})()</script>`;
const withHead = (html, extra) => /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + extra) : /<html[^>]*>/i.test(html) ? html.replace(/<html[^>]*>/i, m => m + extra) : extra + html;
const READ_STORAGE = `(function(){try{return window.__arcadeStorage?window.__arcadeStorage():JSON.stringify(Object.assign({},localStorage))}catch(e){return null}})()`;

// Slim tab at the left edge: the first tap opens it, the second one returns to the library.
const BACK_TAB = `(function(){if(document.getElementById('arcade-back'))return 0;
var b=document.createElement('div'),open=false,timer=0;b.id='arcade-back';b.setAttribute('role','button');b.setAttribute('aria-label','Back to Pocket Arcade');
b.style.cssText='position:fixed;left:env(safe-area-inset-left,0px);top:50%;transform:translateY(-50%);z-index:2147483647;box-sizing:border-box;height:46px;display:flex;align-items:center;justify-content:center;font:800 12px -apple-system,system-ui,sans-serif;letter-spacing:1px;border:1px solid #536b6d;border-left:0;border-radius:0 9px 9px 0;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;white-space:nowrap';
function draw(){b.textContent=open?'\\u2039 ARCADE':'\\u2039';b.style.width=open?'104px':'15px';b.style.background=open?'#e8bd7b':'#25363c';b.style.color=open?'#18262c':'#e9bd7a';b.style.opacity=open?'1':'.6'}
['touchstart','touchend','touchmove','mousedown','mouseup','pointerup','click'].forEach(function(t){b.addEventListener(t,function(e){e.stopPropagation()})});
b.addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();clearTimeout(timer);if(open){b.textContent='SAVING\\u2026';window.__arcadeLeave=true;if(window.__arcadeExit)window.__arcadeExit();return}open=true;draw();timer=setTimeout(function(){open=false;draw()},3000)});
draw();document.documentElement.appendChild(b);return 1})()`;

// Scriptable handles calls to a page one after another. A call that is never answered blocks all
// later ones, even on the next page. So never run two calls at once, and never leave a page while
// a call is pending. The tab and localStorage changes therefore answer the call the game is waiting
// on. While leaving, there is also a time limit (limit). If the game reports something after that,
// the value is kept for its next call.
const EXIT = '__arcade_back__';
const shared = (code, limit) => `(function(done){var over=false,timers=[];
function end(v){if(over)return;over=true;window.__arcadeExit=null;timers.forEach(clearInterval);done(v)}
if(window.__arcadeLate){var v=window.__arcadeLate[0];window.__arcadeLate=null;end(v);return 1}
var completion=function(v){if(over){window.__arcadeLate=[v];return}end(v)};
window.__arcadeExit=function(){end('${EXIT}')};
if(${limit}){timers.push(setInterval(window.__arcadeExit,${limit}))}else if(window.__arcadeLeave){end('${EXIT}');return 1}
else if(window.__arcadeStorage){if(window.__arcadeSeen===undefined)window.__arcadeSeen=window.__arcadeStorage();timers.push(setInterval(function(){var t=window.__arcadeStorage();if(t!==window.__arcadeSeen){window.__arcadeSeen=t;end({__arcadeStorage:t})}},1000))}
${code}
;return 1})(completion)`;

// The games save when their page goes to the background. Trigger that before leaving.
const SUSPEND = `(function(){try{Object.defineProperty(document,'hidden',{get:function(){return true},configurable:true});Object.defineProperty(document,'visibilityState',{get:function(){return 'hidden'},configurable:true})}catch(e){}
document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'));return 1})()`;

const LIBRARY = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Pocket Arcade</title><style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}:root{color-scheme:dark}body{margin:0;background:#111b20;color:#ebebd9;font:14px -apple-system,BlinkMacSystemFont,system-ui,sans-serif;user-select:none;-webkit-user-select:none;overscroll-behavior:none}
.wrap{max-width:500px;margin:auto;padding:calc(7px + env(safe-area-inset-top)) 10px calc(14px + env(safe-area-inset-bottom))}
header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}h1{font-size:17px;letter-spacing:2px;color:#e9bd7a;margin:0}h2{margin:3px 0 0;font-size:27px;letter-spacing:-.8px;color:#f6dfa9;text-shadow:0 2px 0 #18262c}
button{font:inherit;font-weight:800;background:#25363c;border:1px solid #536b6d;color:#deeadf;border-radius:9px;padding:9px 12px;min-height:40px;cursor:pointer;touch-action:manipulation}button:active{background:#e8bd7b;color:#18262c}button:focus{outline:none}button:focus-visible{outline:2px solid #e9bd7a;outline-offset:1px}button:disabled{opacity:.45}
.sm{font-size:10px;letter-spacing:1px;font-weight:800}.muted{color:#9aafb0}
.hero{position:relative;aspect-ratio:1.8;overflow:hidden;border:1px solid #4c6867;border-radius:13px;margin:4px 0 9px;background:#102e43}.hero canvas{display:block;width:100%;height:100%;image-rendering:pixelated}.heroTitle{position:absolute;bottom:13px;left:15px;right:15px;color:#ebebd9;text-shadow:0 1px 3px #0b1418}
.primary{width:100%;background:#dfbd83;color:#18262c;border-color:#efd29d;font-size:16px;padding:13px;margin-bottom:9px}
.section{display:flex;justify-content:space-between;margin:9px 3px 7px}
#games{display:grid;gap:8px}.game{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#1b292f;border-color:#3b5054;padding:9px 12px 9px 9px;min-height:66px}.game.last{background:#34413a;border-color:#dfbd83}
.game canvas{width:48px;height:48px;flex:none;border-radius:7px;background:#102229;image-rendering:pixelated}.info{flex:1;min-width:0}.name{font-size:16px;overflow-wrap:anywhere}.genre{font-size:12px;font-weight:500;color:#a5b6b4;margin-top:2px}.game:active .genre,.game:active .tag{color:inherit}
.tag{color:#e9bd7a;white-space:nowrap}.tag.new{background:#e9bd7a;color:#18262c;border-radius:5px;padding:3px 6px}
.empty{border:1px dashed #536b6d;border-radius:11px;padding:20px 16px;line-height:1.5;color:#b4c4c1}.empty b{color:#ebebd9}
#saves{margin:12px 3px 0;line-height:1.4;overflow-wrap:anywhere}#status{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translate(-50%,8px);width:max-content;max-width:calc(100% - 28px);padding:12px 16px;border-radius:10px;background:#dfbd83;color:#18262c;box-shadow:0 4px 18px #0009;font-size:12px;line-height:1.4;text-align:center;overflow-wrap:anywhere;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .15s,transform .15s}#status.on{opacity:1;visibility:visible;transform:translate(-50%,0)}#status.error{background:#d77e76;letter-spacing:0;font-size:13px}
@media(min-width:700px){.wrap{max-width:860px}.hero{aspect-ratio:3.6}#games{grid-template-columns:1fr 1fr}}
@media(prefers-reduced-motion:no-preference){.game{transition:background .12s}}
</style></head><body><main class="wrap"><header><h1>POCKET ARCADE</h1><button id="rescan">RESCAN</button></header>
<div class="hero"><canvas id="hero" aria-hidden="true"></canvas><div class="heroTitle"><span class="sm" id="count"></span><h2>Pick a cartridge.</h2></div></div>
<button id="resume" class="primary" hidden></button><div class="section sm muted"><span>LIBRARY</span><span id="fresh"></span></div>
<section id="games"></section><div id="saves" class="sm muted"></div></main><div id="status" class="sm" role="status"></div><script>
'use strict';
const SPRITES=${json(SPRITES)},COLORS=${json(COLORS)},$=id=>document.getElementById(id);let M={games:[],last:null},busy=false,shown='';
function sprite(c,name,x,y,k){const rows=SPRITES[name]||SPRITES.game;rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(COLORS[ch]){c.fillStyle=COLORS[ch];c.fillRect(x+i*k,y+j*k,k,k)}}))}
let waiting=null,queue=[];const flush=()=>{if(waiting&&queue.length){const cb=waiting;waiting=null;cb(queue.shift())}};window.nextAction=cb=>{waiting=cb;flush()};
const go=(type,id)=>{if(type==='watch'&&queue.length)return;queue.push({type,id:id===undefined?null:id,info:innerWidth+'x'+innerHeight+' hidden='+document.hidden+' frames='+frames+' cards='+document.querySelectorAll('.game').length+(errors?' errors='+errors:'')});flush()};
let frames=0,errors='';window.onerror=m=>{errors+=String(m).slice(0,120)+';'};
let hide=0;function say(text,error,stay){const e=$('status');clearTimeout(hide);e.textContent=text;e.className='sm on'+(error?' error':'');if(!stay)hide=setTimeout(()=>e.classList.remove('on'),error?9000:3000)}
function play(g){if(busy)return;busy=true;say((g.cloud?'DOWNLOADING ':'LOADING ')+g.title.toUpperCase()+'\\u2026',false,true);document.querySelectorAll('button').forEach(b=>b.disabled=true);go('play',g.id)}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function render(){const list=$('games'),n=M.games.length,last=M.games.find(g=>g.id===M.last),fresh=M.games.filter(g=>g.isNew).length;
 $('count').textContent=n+(n===1?' GAME':' GAMES')+' INSTALLED';$('fresh').textContent=fresh?fresh+' NEW':'';$('saves').textContent='SAVES: '+M.folder.toUpperCase()+'/${SAVE_FOLDER.toUpperCase()}';$('resume').hidden=!last;if(last)$('resume').textContent='CONTINUE '+last.title.toUpperCase();
 list.replaceChildren();if(!n){const e=el('div','empty');e.append(el('b','','No games found.'),document.createElement('br'),'Put a game into the folder '+M.folder+'. It will show up here by itself.');list.append(e)}
 for(const g of M.games){const b=el('button','game'+(g===last?' last':'')),c=el('canvas');c.width=c.height=48;c.setAttribute('aria-hidden','true');sprite(c.getContext('2d'),g.sprite,6,6,3);
  const info=el('div','info');info.append(el('div','name',g.title),el('div','genre',g.genre));b.append(c,info);if(g.isNew)b.append(el('span','tag new sm','NEW'));else if(g.cloud)b.append(el('span','tag sm','ICLOUD'));else b.append(el('span','tag','\\u203a'));b.onclick=()=>play(g);list.append(b)}
}
window.receive=(model,text,error)=>{const same=JSON.stringify(model);M=model;if(same!==shown){shown=same;render()}if(text!==null)say(text,error)};
$('resume').onclick=()=>{const g=M.games.find(g=>g.id===M.last);if(g)play(g)};$('rescan').onclick=()=>{if(!busy){say('SCANNING\\u2026');go('rescan')}};
const quiet=()=>{if(!busy&&!document.hidden)go('watch')};document.addEventListener('visibilitychange',quiet);setInterval(quiet,15000);setTimeout(quiet,2500);setTimeout(quiet,5000);
document.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();const all=[...document.querySelectorAll('button')].filter(b=>!b.hidden),i=all.indexOf(document.activeElement);const b=all[Math.max(0,Math.min(all.length-1,i+(e.key==='ArrowDown'?1:-1)))];if(b)b.focus()});
const hero=$('hero'),h=hero.getContext('2d');let W=0,H=100;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(t){const w=Math.round(H*hero.clientWidth/Math.max(1,hero.clientHeight));if(w!==W){W=hero.width=w;hero.height=H}
 h.fillStyle='#12283a';h.fillRect(0,0,W,H);h.fillStyle='#17374a';h.fillRect(0,18,W,40);h.fillStyle='#1d4152';h.fillRect(0,32,W,26);
 for(let i=0;i<34;i++){const x=(i*47+13)%W,y=(i*29)%46;h.fillStyle=(Math.floor(t/600)+i)%5?'#5e8794':'#ebebd9';h.fillRect(x,y,1,1)}
 h.fillStyle='#152a30';h.fillRect(0,60,W,40);h.fillStyle='#20393d';for(let x=-20;x<W;x+=16)h.fillRect(x+((x/16)&1?0:4),60,8,1);h.fillRect(0,64,W,1);
 const names=M.games.length?M.games.map(g=>g.sprite):['game'],cabs=Math.ceil(W/38)+1,off=still?0:(t/120)%(38*names.length);
 for(let i=0;i<cabs+names.length;i++){const x=Math.round(i*38-off);if(x<-34||x>W)continue;const s=names[i%names.length],on=(Math.floor(t/500)+i)%2;
  h.fillStyle='#0e1a1f';h.fillRect(x,14,30,48);h.fillStyle='#2f474d';h.fillRect(x+1,15,28,46);h.fillStyle=on?'#e9bd7a':'#d38a55';h.fillRect(x+3,17,24,4);h.fillStyle='#0f1f27';h.fillRect(x+5,24,20,17);sprite(h,s,x+9,26,1);h.fillStyle='#48666b';h.fillRect(x+1,43,28,5);h.fillStyle='#d77e76';h.fillRect(x+6,44,2,2);h.fillStyle='#91bd8b';h.fillRect(x+20,44,2,2);h.fillStyle='#e9bd7a';h.fillRect(x+23,44,2,2);h.fillStyle='#1b2c32';h.fillRect(x+10,51,10,7)}
}
let drawn=0;function frame(t){frames++;if(hero.clientWidth>0&&t-drawn>70){drawn=t;scene(t)}requestAnimationFrame(frame)}requestAnimationFrame(frame);
</script></body></html>`;

// ---------------------------------------------------------------- Interface (one WebView for everything)

let view = null, presented = null, closed = false, session = null;
const events = [];
let wake = null;
const emit = e => { events.push(e); if (wake) { const w = wake; wake = null; w(); } };
async function nextEvent() {
  while (!events.length && !closed) await new Promise(done => { wake = done; });
  return events.length ? events.shift() : { type: 'close' };
}

function openView() {
  view = new WebView();
}
/** Waits for the next tap in the library, the same way the games report their saves. */
function listen() {
  const mine = view;
  mine.evaluateJavaScript('window.nextAction(completion)', true).then(
    a => { if (mine !== view) return; log('event ' + (a && a.type) + (a && a.id ? ' ' + a.id : '') + (a && a.info ? ' [' + a.info + ']' : '')); emit(a && a.type ? a : { type: 'watch' }); },
    e => { log('listen: ' + message(e)); });
}
// Scriptable needs a moment after starting. If the view is presented too early, it shrinks to 0x0
// shortly after it appears and stays black.
const PRESENT_AFTER = 1200;
let attempts = 0, shownAt = 0;
function show() {
  if (presented) return;
  const mine = view, again = attempts++;
  presented = (async () => {
    const wait = again ? 400 : PRESENT_AFTER - (Date.now() - started);
    if (wait > 0) await sleep(wait);
    shownAt = Date.now();
    log('present #' + (again + 1));
    try { await mine.present(again < 2); } catch (e) { log('present: ' + message(e)); }
    if (mine !== view) { log('old view closed'); return; }
    log('view closed');
    closed = true;
    if (session) session.leave();
    emit({ type: 'close' });
  })();
}
/** The view has collapsed: continue with a new one. */
function replaceView() {
  log('view collapsed, opening a new one');
  presented = null;
  shownAt = 0;
  openView();
}
const model = games => ({ games, last: lastGame(games) ? state.last : null, folder });
const libraryPage = (games, text, error) => LIBRARY.replace('</body>', () => '<script>window.receive(' + json(model(games)) + ',' + json(text) + ',' + json(error) + ')</script></body>');
const sendModel = (games, text = null, error = false) => view.evaluateJavaScript('window.receive(' + json(model(games)) + ',' + json(text) + ',' + json(error) + ');1', false);

// ---------------------------------------------------------------- Run a game

async function play(game) {
  log('play ' + game.id);
  const path = fm.joinPath(ROOT, game.id), base = norm(game.id.split('/').pop().replace(/\.\w+$/, ''));
  ensureDir(SAVES);
  if (!await fetchFile(path, 30000)) throw Error('The game is still in iCloud. Check your connection and try again.');
  // To the game, a save that is not downloaded yet would look like no save at all and be overwritten.
  // Files starting with "_" belong to the launcher and must not block a game.
  const saves = Array.from(new Set(fm.listContents(SAVES).map(realName))).filter(n => !/^[._]/.test(n) && !fm.isDirectory(fm.joinPath(SAVES, n)));
  const ready = await Promise.all(saves.map(n => fetchFile(fm.joinPath(SAVES, n))));
  log('saves ready: ' + ready.filter(Boolean).length + '/' + saves.length);
  for (const name of saves.filter((n, i) => !ready[i])) {
    throw Error('A saved game (' + name + ') is still in iCloud. Check your connection and try again.');
  }
  const source = fm.readString(path), html = !/\.js$/i.test(game.id);
  // Unique name from the path, so that several index.html files do not collide.
  const storageFile = fm.joinPath(SAVES, game.id.replace(/\.\w+$/, '').replace(/[^A-Za-z0-9]+/g, '-') + '.storage.json');
  const usesStorage = html || source.includes('localStorage');
  let stored = {};
  if (fm.fileExists(storageFile)) try { stored = JSON.parse(fm.readString(storageFile)) || {}; } catch (_) { throw Error('The saved data ' + SAVE_FOLDER + '/' + fm.fileName(storageFile, true) + ' is unreadable. It was left untouched.'); }
  let storedText = JSON.stringify(stored), storageReady = false;

  let finish, leaving = false;
  const ended = new Promise(done => { finish = done; });
  const me = session = { alive: true, leave };
  const keepStorage = text => { if (typeof text === 'string' && text !== storedText) { fm.writeString(storageFile, text); storedText = text; } };
  async function syncStorage() {
    if (!usesStorage || !storageReady || !me.alive) return;
    const text = await within(view.evaluateJavaScript(READ_STORAGE, false), 1500);
    if (me.alive) keepStorage(text);
  }
  function done() {
    if (!me.alive) return;
    me.alive = false;
    log('left');
    finish();
  }
  async function leave() {
    if (leaving) return;
    leaving = true;
    log('leave');
    try {
      await within(view.evaluateJavaScript(SUSPEND, false), 1000);
      await sleep(450); // give the game time to save
      await syncStorage();
    } catch (e) { console.warn(message(e)); }
    done();
  }
  // Only for games that make no calls of their own (such as plain HTML games): check for the tab and localStorage.
  let hooked = false;
  async function watchPage() {
    for (let n = 1; me.alive && !leaving && !hooked; n++) {
      await sleep(700);
      if (hooked || leaving || !me.alive) return;
      try {
        if (await view.evaluateJavaScript('!!window.__arcadeLeave', false)) return leave();
        if (n % 3 === 0 && !hooked) await syncStorage();
      } catch (e) { log('watch: ' + message(e)); }
    }
  }
  const opened = () => {
    state.last = game.id;
    state.played[game.id] = Date.now();
    if (state.index[game.id]) state.index[game.id].isNew = false;
    saveState();
  };

  try {
    if (html) {
      await view.loadFile(path);
      const now = await view.evaluateJavaScript(READ_STORAGE, false);
      if (now !== storedText) {
        await view.evaluateJavaScript('(function(d){try{localStorage.clear();for(var k in d)localStorage.setItem(k,d[k])}catch(e){}return 1})(' + json(stored) + ')', false);
        await view.loadFile(path);
      }
      storageReady = true;
      await view.evaluateJavaScript(BACK_TAB, false);
      opened(); show(); watchPage();
      await ended;
    } else {
      // The game gets the view that is already open instead of its own.
      let taken = false, draining = false;
      const alive = () => { if (!me.alive) throw Error('Game closed'); };
      class GameView {
        constructor() {
          if (taken) return new WebView(); // any further WebViews (e.g. in the background) are real ones
          taken = true;
          this.shouldAllowRequest = null;
        }
        async after() { alive(); storageReady = true; await view.evaluateJavaScript(BACK_TAB, false); }
        async loadHTML(text, baseURL) {
          alive();
          const page = usesStorage ? withHead(String(text), storageScript(stored)) : String(text);
          await step('game page', baseURL ? view.loadHTML(page, baseURL) : view.loadHTML(page), 20000);
          await this.after();
        }
        async loadFile(p) { alive(); await view.loadFile(p); await this.after(); }
        async loadURL(u) { alive(); await view.loadURL(u); await this.after(); }
        async loadRequest(r) { alive(); await view.loadRequest(r); await this.after(); }
        async evaluateJavaScript(code, callback) {
          alive();
          if (!callback) { const r = await view.evaluateJavaScript(code, false); alive(); return r; }
          hooked = true;
          for (;;) {
            const value = await view.evaluateJavaScript(shared(code, draining ? 400 : 0), true);
            alive();
            if (value && value.__arcadeStorage !== undefined) { keepStorage(value.__arcadeStorage); continue; }
            if (value !== EXIT) return value;
            if (draining) { // the game has nothing left to report, no call is pending
              await syncStorage();
              done();
              throw Error('Game closed');
            }
            draining = leaving = true;
            log('leave');
            sleep(4000).then(done); // in case the game does not ask again
            await view.evaluateJavaScript(SUSPEND, false);
          }
        }
        async getHTML() { alive(); return view.getHTML(); }
        async waitForLoad() { alive(); return view.waitForLoad(); }
        async present() { alive(); opened(); show(); watchPage(); await ended; }
        static async loadHTML(t, b) { const v = new GameView(); await v.loadHTML(t, b); return v.present(); }
        static async loadFile(p) { const v = new GameView(); await v.loadFile(p); return v.present(); }
        static async loadURL(u) { const v = new GameView(); await v.loadURL(u); return v.present(); }
      }
      const script = { name: () => fm.fileName(path, false), complete() {}, setWidget() {}, setShortcutOutput() {} };
      const load = name => { const own = fm.joinPath(path.slice(0, path.lastIndexOf('/')), String(name).replace(/(\.js)?$/, '.js')); return importModule(fm.fileExists(own) ? own : name); };
      const Async = Object.getPrototypeOf(async function () {}).constructor;
      const run = new Async('WebView', 'FileManager', 'Script', 'module', 'importModule', 'return (async()=>{\n' + source + '\n})()');
      const running = run(GameView, sandbox(base), script, { filename: path, exports: {} }, load);
      let failure = null;
      const settled = running.catch(e => { failure = e; });
      await Promise.race([settled, ended]);
      if (failure && !leaving) throw failure;
      if (leaving) { await ended; await within(settled, 1500); }
      log('game done');
    }
  } finally {
    me.alive = false;
    session = null;
  }
}

// ---------------------------------------------------------------- Widget

function icon(name, scale = 6) {
  const d = new DrawContext(), rows = SPRITES[name] || SPRITES.game;
  d.size = new Size(16 * scale, 16 * scale); d.opaque = false; d.respectScreenScale = false;
  rows.forEach((row, y) => Array.from(row).forEach((c, x) => { if (COLORS[c]) { d.setFillColor(new Color(COLORS[c])); d.fillRect(new Rect((x + 2) * scale, (y + 2) * scale, scale, scale)); } }));
  return d.getImage();
}
function widget(games) {
  const w = new ListWidget(), family = String(config.widgetFamily || 'medium'), home = URLScheme.forRunningScript();
  const link = g => home + (home.includes('?') ? '&' : '?') + 'game=' + encodeURIComponent(g.id);
  const label = (s, text, size, color, bold) => { const t = s.addText(String(text)); t.font = bold ? Font.boldSystemFont(size) : Font.mediumSystemFont(size); t.textColor = new Color(color); t.lineLimit = 1; t.minimumScaleFactor = .6; return t; };
  const recent = games.slice().sort((a, b) => b.played - a.played || a.title.localeCompare(b.title));
  w.backgroundColor = new Color('#111b20'); w.url = home;
  if (family.startsWith('accessory')) { label(w, 'ARCADE', 12, '#ffffff', true); label(w, games.length + ' games', 11, '#ffffff'); return w; }
  w.setPadding(13, 13, 13, 13);
  if (family === 'small') {
    const g = recent[0];
    w.addSpacer();
    const im = w.addImage(icon(g ? g.sprite : 'game')); im.imageSize = new Size(72, 72); im.centerAlignImage();
    w.addSpacer(4); label(w, 'POCKET ARCADE', 12, '#e9bd7a', true).centerAlignText();
    label(w, g && g.played ? g.title : games.length + ' games', 11, '#ebebd9').centerAlignText();
    if (g && g.played) w.url = link(g);
    w.addSpacer(); return w;
  }
  const head = w.addStack(); label(head, 'POCKET ARCADE', 14, '#e9bd7a', true); head.addSpacer(); label(head, games.length + ' GAMES', 11, '#9aafb0', true);
  w.addSpacer(9);
  if (!games.length) { label(w, 'No games found', 13, '#ebebd9', true); w.addSpacer(); return w; }
  const shown = recent.slice(0, family === 'medium' ? 4 : 12);
  for (let i = 0; i < shown.length; i += 2) {
    const row = w.addStack(); row.spacing = 7;
    for (const g of [shown[i], shown[i + 1]]) {
      if (!g) { row.addSpacer(); continue; }
      const c = row.addStack(); c.backgroundColor = new Color('#1b292f'); c.cornerRadius = 9; c.setPadding(5, 6, 5, 6); c.centerAlignContent(); c.url = link(g);
      const im = c.addImage(icon(g.sprite, 4)); im.imageSize = new Size(32, 32); c.addSpacer(5);
      label(c, g.title, 12, '#ebebd9', true); c.addSpacer();
    }
    w.addSpacer(7);
  }
  w.addSpacer(); return w;
}

// ---------------------------------------------------------------- Main

async function main() {
  log('start');
  await loadState();
  log('state loaded, safe=' + stateSafe);
  let games = await scan();
  log('scan: ' + games.length + ' games');
  if (config.runsInWidget) { Script.setWidget(widget(games)); return; }

  openView();
  const wanted = (args.queryParameters || {}).game;
  let next = wanted ? games.find(g => g.id === wanted) || null : null;
  let note = wanted && !next ? 'That game is no longer in the folder.' : '', bad = !!note;

  while (!closed) {
    if (next) {
      const game = next; next = null; note = ''; bad = false;
      try { await play(game); }
      catch (e) { console.error(e); log('ERROR ' + message(e) + ' ' + String(e && e.stack || '').slice(0, 400)); note = game.title + ': ' + message(e); bad = true; }
      if (closed) break;
      games = await scan();
    }
    events.length = 0;
    let listening = false;
    await step('library page', view.loadHTML(libraryPage(games, note || null, bad)));
    show();
    while (!closed && !next) {
      if (!listening) { listening = true; listen(); }
      const e = await nextEvent();
      listening = false;
      if (e.type === 'watch' && /^0x|^\d+x0 /.test(e.info || '') && shownAt && Date.now() - shownAt > 1000 && attempts < 3) { replaceView(); break; }
      if (e.type === 'play') {
        next = games.find(g => g.id === e.id) || null;
      } else if (e.type === 'rescan' || e.type === 'watch') {
        const before = games.map(g => g.id);
        games = await scan();
        const added = games.filter(g => !before.includes(g.id)).length;
        const text = added ? added + (added === 1 ? ' NEW GAME FOUND' : ' NEW GAMES FOUND') : e.type === 'rescan' ? 'LIBRARY IS UP TO DATE \u00b7 ' + games.length + (games.length === 1 ? ' GAME' : ' GAMES') : null;
        if (!closed) try { await step('update', sendModel(games, text), 5000); } catch (e) { log('update: ' + message(e)); }
      }
    }
  }
}

try { await main(); log('end'); } catch (e) { log('ERROR ' + message(e) + ' ' + String(e && e.stack || '').slice(0, 400)); throw e; }
Script.complete();
