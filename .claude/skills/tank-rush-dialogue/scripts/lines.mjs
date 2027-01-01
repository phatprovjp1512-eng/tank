#!/usr/bin/env node
// Every word anybody says in the game, out of the code, with who says it.
//   node lines.mjs                     all of it, file by file
//   node lines.mjs tales flight        only those files (dist/<name>.js)
//   node lines.mjs --who=man           one person's lines, from every file: read them in a row, aloud
//   node lines.mjs --check [--quiet]   the signs of cringe (SKILL.md, part 3); exit 1 if a hard one is left
//   node lines.mjs --voices            a row for each speaker: length, shouting, trailing off
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const FILES = ['quests', 'camp', 'camp-ui', 'tale-ui', 'tale', 'tales-light', 'tales', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates', 'saga', 'journey', 'prep', 'bosses', 'dungeon', 'trek', 'hunt', 'squads', 'app', 'network'];
const VN = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

// The string literals of one file, comments and regular expressions left out.
export function literals(src) {
  const out = []; let i = 0, line = 1, prev = '';
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; continue; }
    if (c === '/' && /[=(,:;!&|?{}[\n]/.test(prev || '(')) { i++; let cls = false; while (i < n && (src[i] !== '/' || cls)) { if (src[i] === '\\') i++; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; i++; } i++; prev = '/'; continue; }
    if (c === "'" || c === '"' || c === '`') {
      const at = i, ln = line; let s = ''; i++;
      while (i < n && src[i] !== c) {
        if (src[i] === '\\') { const e = src[i + 1]; s += e === 'n' ? '\n' : e === 'u' ? String.fromCharCode(parseInt(src.slice(i + 2, i + 6), 16)) : e; i += e === 'u' ? 6 : 2; continue; }
        if (src[i] === '\n') line++;
        s += src[i++];
      }
      i++; out.push({s, at, end: i, line: ln}); prev = c; continue;
    }
    if (!/\s/.test(c)) prev = c;
    i++;
  }
  return out;
}

// Everybody with a name: the WHO tables of the scripts, and the people of the inn (camp.js).
const PEOPLE = new Set(['chu', 'bep', 'tho', 'thu', 'khach', 'rua', 'red', 'green', 'hunter', 'engineer', 'blade', 'puppeteer', 'knight', 'chakram']);
for (const f of ['tale', 'tales', 'tales-light', 'hunts', 'flight', 'explore', 'hotel', 'landing', 'bus', 'ward', 'wharf', 'childhood', 'duo', 'school', 'gates']) { const p = path.join(ROOT, 'dist', f + '.js'); if (fs.existsSync(p)) for (const [, id] of fs.readFileSync(p, 'utf8').matchAll(/(\w+): \{name: '/g)) PEOPLE.add(id); }

// Who is talking: the call the words stand in, the first word of the list they are in, or the name of the field.
function owner(src, l, all, k, file) {
  const o = seat(src, l);
  if (!o.who) {
    if (PEOPLE.has(o.how)) return {who: o.how, how: ''};
    const row = src.slice(src.lastIndexOf('\n', l.at) + 1, l.at), first = /\[\s*'(\w+)',\s*(?:'(?:[^'\\]|\\.)*',\s*)*$/.exec(row)?.[1];
    if (first && PEOPLE.has(first)) return {who: first, how: ''};
    if (file === 'quests' && (o.how === 'say' || src.lastIndexOf('const BACK', l.at) > src.lastIndexOf('const THREADS', l.at) && src.lastIndexOf('const BACK', l.at) > 0)) return {who: 'man', how: ''};
    if (file === 'app' && o.how === 'innSay') return {who: 'man', how: ''};
  }
  return o;
}
function seat(src, l) {
  const back = src.slice(Math.max(0, l.at - 1600), l.at), row = back.slice(back.lastIndexOf('\n') + 1);
  const field = /([A-Za-z_]\w*)\s*:\s*(?:\[[^\]]*)?$/.exec(row)?.[1];
  let depth = 0;
  for (let i = back.length - 1; i > 0; i--) {   // out to the open bracket this literal sits in
    const c = back[i];
    if (c === ')' || c === ']' || c === '}') depth++;
    else if (c === '(' || c === '[' || c === '{') {
      if (depth) { depth--; continue; }
      if (c === '(') { const call = /([\w.]+)$/.exec(back.slice(0, i))?.[1] || ''; if (/\.(say|bark|ask)$|^(say|bark|ask)$/.test(call)) { const who = /^\s*['"]([\w-]+)['"]/.exec(src.slice(l.at - (back.length - i) + 1)); return {who: who?.[1] || '?', how: call.split('.').pop()}; } return {who: '', how: call.split('.').pop() || field || ''}; }
      if (field) return {who: '', how: field};
    }
  }
  return {who: '', how: field || ''};
}

export function lines(names = FILES) {
  const out = [];
  for (const f of names) {
    const p = path.join(ROOT, 'dist', f + '.js'); if (!fs.existsSync(p)) continue;
    const src = fs.readFileSync(p, 'utf8'), all = literals(src);
    all.forEach((l, k) => { if (!VN.test(l.s) || l.s.length < 3) return; out.push({file: f, line: l.line, text: l.s, ...owner(src, l, all, k, f)}); });
  }
  return out;
}

// ---- The signs (SKILL.md, part 3) -------------------------------------------------------------------
const word = l => new RegExp('(?<![\\p{L}])(?:' + l + ')(?![\\p{L}])', 'iu'), TALK = new Set(['say', 'bark', 'ask', 'look', 'purple', '']);
const HARD = [
  ['tiểu từ làm nũng', word('nha|nghen|nè|ghê|lận|hen|nhen')],
  ['giả giọng con nít', word('hổng|(?<!bên )hông|hem|hum|bự|chút xíu|nhỏ xíu|dễ thương')],
  ['giật mình cho vui', /^(?:Khoan…|Ủa|Á[,! ]|Ơ[,…! ]|Hú hồn|Suỵt|Trời ơi)|Hu hu…? Ngh/u],
  ['hét chồng dấu', /[!?]{2,}/],
  ['cười, khóc viết ra chữ', /(?:ha|hi|hu|hề) (?:ha|hi|hu|hề) (?:ha|hi|hu|hề)/iu],
  ['mốt trên mạng', word('y chang|xỉu|cực ngon|đỉnh|chill|xu cà na|quê luôn|bá đạo')]
];
const HERS = ['Cô Mận xưng em hoặc nói nhõng nhẽo', word('em|hả|nhé|ơi')];   // man, manx: the desk speaks plainly
const SOFT = [
  ['nhiều dấu lửng', l => (l.text.match(/…/g) || []).length > 1],
  ['dấu lửng giữa câu', l => /\p{L}… \p{Ll}/u.test(l.text)],
  ['chốt đối lập', l => /(?:không phải|chẳng phải)[^.]*\. ?(?:Là|Chỉ là|Mà là)/iu.test(l.text)],
  ['quá 125 chữ', l => ['say', 'ask', 'look', 'bark'].includes(l.how) && l.text.length > 125]
];
// What the owner of the game has written with their own hand stays as it is, whatever sign it carries.
const HIS = new Set(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../cau-chu-du-an.txt'), 'utf8').split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#'));
export function check(all) {
  const hard = [], soft = [];
  for (const l of all) {
    if (HIS.has(l.text)) continue;
    const text = l.text.replace(/<[^>]*>/g, '').replace(/“[^”]*”/g, '“”'), talk = l.who || TALK.has(l.how);   // quoted: somebody else's words, a ticket, a sign
    for (const [name, re] of HARD) if (re.test(text)) (talk || name !== 'giật mình cho vui' ? hard : soft).push([name, l]);
    if ((l.who === 'man' || l.who === 'manx') && HERS[1].test(text)) hard.push([HERS[0], l]);
    if (l.who) for (const [name, f] of SOFT) if (f(l)) soft.push([name, l]);
  }
  return {hard, soft};
}
// One row for each speaker: how often they shout, trail off, and how long they go on. Rows that look alike are voices that sound alike.
export function voices(all) {
  const by = {}; for (const l of all) if (l.who && l.text.length > 8) (by[l.who] ??= []).push(l.text);
  const share = (l, re) => Math.round(100 * l.filter(s => re.test(s)).length / l.length);
  return Object.entries(by).filter(([, l]) => l.length > 4).sort((a, b) => b[1].length - a[1].length).map(([who, l]) => ({who, lines: l.length, letters: Math.round(l.reduce((n, s) => n + s.length, 0) / l.length), shout: share(l, /!/), trail: share(l, /…/), ask: share(l, /\?/)}));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), who = args.find(a => a.startsWith('--who='))?.slice(6), names = args.filter(a => !a.startsWith('--'));
  const all = lines(names.length ? names : FILES).filter(l => !who || l.who === who);
  let last = '';
  if (args.includes('--check')) {
    const {hard, soft} = check(all), show = ([name, l]) => console.log('  ' + name + ' · dist/' + l.file + '.js:' + l.line + ' ' + (l.who || '·') + ' ' + l.text);
    if (hard.length) { console.log('PHẢI SỬA'); hard.forEach(show); }
    if (soft.length && !args.includes('--quiet')) { console.log('ĐỌC LẠI'); soft.forEach(show); }
    console.log(all.length + ' chuỗi, ' + all.filter(l => l.who).length + ' câu có người nói · phải sửa ' + hard.length + ' · đọc lại ' + soft.length);
    process.exit(hard.length ? 1 : 0);
  }
  if (args.includes('--voices')) { console.table(voices(all)); process.exit(0); }
  for (const l of all) { if (l.file !== last) console.log('\n== ' + (last = l.file)); console.log(l.line + ' ' + (l.who || '·') + (l.how && !['say'].includes(l.how) ? '/' + l.how : '') + ' ' + l.text.replace(/\n/g, '⏎')); }
}
