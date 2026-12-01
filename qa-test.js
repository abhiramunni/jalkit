/* JalKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 1 Dec 2026):
   - Usage defaults: 2 people, bucket 20 L, 4 flushes x 8 L, 5 L drink/cook each
     -> per person 57 L; household: 4 loads x 50/7 = 28.6, utensils 20, cleaning 15,
     plants 10, car 40/7 = 5.7 -> 79.3; day = 114 + 79.3 = 193.3 -> 193 L (rounded).
     pp = 193.3/2 = 96.6 -> 97; month = 5.80 -> 5.8 KL; year uses unrounded day: 193.285*365/1000 = 70.55 -> 71 KL.
   - Shower: per person 60+32+5 = 97; day = 194 + 79.3 = 273.3 -> 273 L; pp 137; month 8.2 KL.
   - Long shower: per person 137; day = 274 + 79.3 = 353.3 -> 353 L; pp 177; month 10.6 KL.
   - Bill (water slabs 8.5/14/34/55, min 68; sanitary 14 flat to 8 KL else round(25%)):
     5.8 KL -> water 68, san 14, total 82.
     8 KL -> 68/14/82. 15 KL -> 166/42/208. 24 KL -> 292/73/365.
     25 KL -> 306/77/383. 26 KL -> 340/85/425. 50 KL -> 1156/289/1445.
   - Tanker (Sanchari 4k 660 / 5k 700 / 6k 740 / 12k 1290; private 850 per 6k):
     6000 -> Sanchari 740, private 850, save 110.
     12000 -> 1290 vs 1700, save 410. 7000 -> 1290 (one 12k). 13000 -> 1950 (12k+4k).
   - Filters (today 1 Dec 2026): sediment due 15 Dec 2026 (14d), carbon due 1 Jan 2027 (31d),
     membrane due 1 Dec 2026 (due today), UV due 15 Dec 2026 (14d).
   - Tanks: overhead last 12 Jun 2026 -> due 12 Dec 2026 (11d); sump last 3 Aug 2026 -> due 3 Feb 2027 (64d).
   - Diary seeds 25 Nov-1 Dec: 190,205,180,210,195,200,194 -> avg 196, streak 3 (194,200,195 then 210 breaks).
   - TDS seeds: 18 Nov 92 ppm (Good), 25 Nov 118 ppm (Good).
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => { const m = (e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message); if (m.indexOf('getContext') === -1) { errors.push('jsdomError: ' + m); } });
vc.on('error', e => errors.push('console.error: ' + e));

const dom = new JSDOM(html, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  virtualConsole: vc,
  beforeParse(window) {
    window.confirm = () => true;
    if (window.Element && window.Element.prototype) {
      window.Element.prototype.scrollIntoView = function () {};
    }
    window.document.execCommand = () => true;
  }
});
const { window } = dom;
const { document } = window;
const K = window.JalKit;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function txt(id) { const el = document.getElementById(id); return el ? el.textContent.trim() : null; }
function fire(el, type) { el.dispatchEvent(new window.Event(type, { bubbles: true })); }
function setRange(id, v) { const el = document.getElementById(id); el.value = String(v); fire(el, 'input'); }
function click(el) { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }
function dstr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function dparse(s) { const p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function daysLeft(from, to) { return Math.round((dparse(to) - dparse(from)) / 86400000); }
const TODAY = dstr(new Date());

// --- boot / no errors ---
t('no jsdom errors on load', errors.length === 0, errors.join(' | '));
t('JalKit exposed', !!K && !!K.state);
t('title present', document.title.indexOf('JalKit') === 0);
t('hero headline present', document.querySelector('.hero h1').textContent.indexOf('Every drop in your home') === 0);
t('news strip present', document.querySelector('.news').textContent.indexOf('J.P. Nagar') > -1);
t('no pictographic emoji in rendered text', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(document.body.textContent));
t('no "undefined" rendered in body text', document.body.textContent.indexOf('undefined') === -1);
t('intro present', !!document.getElementById('intro'));
click(document.getElementById('introSkip'));
t('intro hides on skip', document.getElementById('intro').classList.contains('hide'));
t('coach copy present', txt('coachTitle') === 'Count your water first' && txt('coachStep') === '1 of 3');
t('header date set', (txt('hdrDate') || '').length > 5, txt('hdrDate'));

// --- usage defaults ---
t('default day is 193 L', txt('oDay') === '193 L', txt('oDay'));
t('default pp is 97 L', txt('oPp') === '97 L', txt('oPp'));
t('default month is 5.8 KL', txt('oMonth') === '5.8 KL', txt('oMonth'));
t('default year is 71 KL', txt('oYear') === '71 KL', txt('oYear'));
t('verdict is Thrifty', txt('verdictBox').indexOf('Thrifty home.') === 0, txt('verdictBox').slice(0, 40));
t('verdict maths: 2,280 L saved', txt('verdictBox').indexOf('2,280') > -1);
t('tank pp is 97', txt('tankPp') === '97', txt('tankPp'));
t('stat day 193 L', txt('sDay') === '193 L', txt('sDay'));
t('stat month 5.8 KL', txt('sMonth') === '5.8 KL', txt('sMonth'));
t('stat bill is Rs 82', txt('sBill') === '₹82', txt('sBill'));
t('stat tanker Rs 740', txt('sTanker') === '₹740', txt('sTanker'));

// --- usage maths ---
click(document.querySelector('#bathSeg button[data-bath="shower"]'));
t('shower day is 273 L', txt('oDay') === '273 L', txt('oDay'));
t('shower pp is 137 L', txt('oPp') === '137 L', txt('oPp'));
t('shower month is 8.2 KL', txt('oMonth') === '8.2 KL', txt('oMonth'));
t('shower verdict is Typical', txt('verdictBox').indexOf('Typical home.') === 0);
t('shower bill is Rs 89', txt('sBill') === '₹89', txt('sBill'));
click(document.querySelector('#bathSeg button[data-bath="long"]'));
t('long shower day is 353 L', txt('oDay') === '353 L', txt('oDay'));
t('long shower pp is 177 L', txt('oPp') === '177 L', txt('oPp'));
t('long shower verdict is Thirsty', txt('verdictBox').indexOf('Thirsty home.') === 0);
click(document.querySelector('#bathSeg button[data-bath="bucket"]'));
setRange('inPeople', 4);
t('4 people day is 307 L', txt('oDay') === '307 L', txt('oDay'));
t('4 people pp drops to 77 L (shared household)', txt('oPp') === '77 L', txt('oPp'));
setRange('inPeople', 2);
t('back to 193 L', txt('oDay') === '193 L', txt('oDay'));
setRange('inFlush', 8);
t('8 flushes day is 257 L', txt('oDay') === '257 L', txt('oDay'));
setRange('inFlush', 4);

// --- bill maths (direct) ---
const B = K.billFor;
t('bill 5.8 KL = 68/14/82', JSON.stringify(B(5.8)) === JSON.stringify({ water: 68, san: 14, total: 82 }), JSON.stringify(B(5.8)));
t('bill 8 KL = 68/14/82', JSON.stringify(B(8)) === JSON.stringify({ water: 68, san: 14, total: 82 }), JSON.stringify(B(8)));
t('bill 15 KL = 166/42/208', JSON.stringify(B(15)) === JSON.stringify({ water: 166, san: 42, total: 208 }), JSON.stringify(B(15)));
t('bill 24 KL = 292/73/365', JSON.stringify(B(24)) === JSON.stringify({ water: 292, san: 73, total: 365 }), JSON.stringify(B(24)));
t('bill 25 KL = 306/77/383', JSON.stringify(B(25)) === JSON.stringify({ water: 306, san: 77, total: 383 }), JSON.stringify(B(25)));
t('bill 26 KL = 340/85/425', JSON.stringify(B(26)) === JSON.stringify({ water: 340, san: 85, total: 425 }), JSON.stringify(B(26)));
t('bill 50 KL = 1156/289/1445', JSON.stringify(B(50)) === JSON.stringify({ water: 1156, san: 289, total: 1445 }), JSON.stringify(B(50)));
// --- bill UI ---
setRange('inKl', 15);
t('bill UI 15 KL water Rs 166', txt('billWater') === '₹166', txt('billWater'));
t('bill UI 15 KL sanitary Rs 42', txt('billSan') === '₹42', txt('billSan'));
t('bill UI 15 KL total Rs 208', txt('billTotal') === '₹208', txt('billTotal'));
t('bill UI slab note 8–25', txt('billSlabNote').indexOf('8–25 slab') > -1, txt('billSlabNote'));
setRange('inKl', 5.8);
t('bill UI back to Rs 82', txt('billTotal') === '₹82', txt('billTotal'));

// --- tanker maths (direct) ---
const C = K.tankerCombo, P = K.privateCost;
t('tanker 6000 = 740', C(6000).cost === 740 && C(6000).litres === 6000, JSON.stringify(C(6000)));
t('tanker 12000 = 1290', C(12000).cost === 1290, JSON.stringify(C(12000)));
t('tanker 7000 = 1290 (one 12k)', C(7000).cost === 1290, JSON.stringify(C(7000)));
t('tanker 13000 = 1950 (12k+4k)', C(13000).cost === 1950, JSON.stringify(C(13000)));
t('private 6000 = 850', P(6000) === 850);
t('private 12000 = 1700', P(12000) === 1700);
// --- tanker UI ---
t('tanker cards: 4 sizes', document.querySelectorAll('#tankerCards .tcard').length === 4);
t('combo shows Rs 740 for 6000', document.getElementById('comboBox').textContent.indexOf('₹740') > -1);
t('combo shows save Rs 110', document.getElementById('comboBox').textContent.indexOf('₹110') > -1);
setRange('inNeed', 12000);
t('combo 12000 shows Rs 1,290', document.getElementById('comboBox').textContent.indexOf('₹1,290') > -1);
t('combo 12000 shows save Rs 410', document.getElementById('comboBox').textContent.indexOf('₹410') > -1);
setRange('inNeed', 6000);

// --- triage ---
t('triage default is fine', txt('triagePill').indexOf('Looks fine') === 0, txt('triagePill'));
click(document.querySelector('#symChips .chip[data-sym="smell"]'));
t('smell -> do not drink', txt('triagePill').indexOf('Do not drink it') === 0, txt('triagePill'));
t('triage steps: 5', document.querySelectorAll('#triageSteps li').length === 5);
t('triage steps mention 1916', document.getElementById('triageSteps').textContent.indexOf('1916') > -1);
click(document.querySelector('#symChips .chip[data-sym="smell"]'));
t('smell off again -> fine', txt('triagePill').indexOf('Looks fine') === 0, txt('triagePill'));
click(document.querySelector('#symChips .chip[data-sym="none"]'));
t('none chip -> fine', txt('triagePill').indexOf('Looks fine') === 0);
click(document.querySelector('#symChips .chip[data-sym="skin"]'));
t('skin alone -> worth checking', txt('triagePill').indexOf('Worth checking') === 0, txt('triagePill'));
click(document.querySelector('#symChips .chip[data-sym="skin"]'));

// --- filters (date-relative) ---
t('4 filter cards', document.querySelectorAll('#filterGrid .fcard').length === 4);
const ftext = document.getElementById('filterGrid').textContent;
const fstate = K.state.filters;
fstate.forEach(function (f) {
  if (!f.changed) { return; }
  const due = new Date(dparse(f.changed)); due.setMonth(due.getMonth() + f.months);
  const left = daysLeft(TODAY, dstr(due));
  const expect = left < 0 ? 'Overdue by ' + (-left) + ' days' : (left === 0 ? 'Due today' : (left <= 14 ? 'Due in ' + left + ' days' : left + ' days left'));
  t('filter ' + f.name + ' pill: ' + expect, ftext.indexOf(expect) > -1, ftext.slice(0, 200));
});
// mark membrane replaced -> pill changes to months away
const memBtn = document.querySelector('[data-filter="2"]');
click(memBtn);
t('membrane marked replaced today', K.state.filters[2].changed === TODAY, K.state.filters[2].changed);
{ const due2 = new Date(dparse(TODAY)); due2.setMonth(due2.getMonth() + 18);
  const left2 = daysLeft(TODAY, dstr(due2));
  t('membrane pill now ' + left2 + ' days left', document.getElementById('filterGrid').textContent.indexOf(left2 + ' days left') > -1); }

// --- TDS ---
t('tds rows: 2 seeded', document.querySelectorAll('#tdsBody tr').length === 2);
document.getElementById('tdsIn').value = '200';
click(document.getElementById('tdsAdd'));
t('tds rows: 3 after add', document.querySelectorAll('#tdsBody tr').length === 3);
t('200 ppm reads Acceptable', document.getElementById('tdsBody').textContent.indexOf('Acceptable') > -1);

// --- tanks (date-relative) ---
t('2 tank rows', document.querySelectorAll('#cleanRows .cleanrow').length === 2);
const tstate = K.state.tanks;
tstate.forEach(function (tk) {
  if (!tk.last) { return; }
  const due = new Date(dparse(tk.last)); due.setMonth(due.getMonth() + tk.months);
  const left = daysLeft(TODAY, dstr(due));
  const expect = left < 0 ? 'Overdue by ' + (-left) + ' days' : (left <= 14 ? 'Due in ' + left + ' days' : left + ' days');
  t('tank ' + tk.name + ': ' + expect, document.getElementById('cleanRows').textContent.indexOf(expect) > -1, document.getElementById('cleanRows').textContent.slice(0, 200));
});
click(document.querySelector('[data-tank="0"]'));
t('overhead marked cleaned today', K.state.tanks[0].last === TODAY);

// --- diary ---
t('week grid: 7 days', document.querySelectorAll('#weekGrid .day').length === 7);
const dst = K.state.diary;
const last7 = []; { const d = new Date(); for (let i = 6; i >= 0; i--) { const t2 = new Date(d); t2.setDate(d.getDate() - i); last7.push(dstr(t2)); } }
const vals = last7.map(d => dst[d]).filter(v => typeof v === 'number');
const expAvg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
let expStreak = 0; for (let i = last7.length - 1; i >= 0; i--) { const v = dst[last7[i]]; if (typeof v === 'number' && v <= 200) { expStreak++; } else { break; } }
t('diary avg matches seeds (' + expAvg + ')', txt('diaryAvg').indexOf(String(expAvg)) > -1, txt('diaryAvg'));
t('diary streak matches seeds (' + expStreak + ')', txt('diaryStreak').indexOf(String(expStreak) + '-day') > -1, txt('diaryStreak'));
t('chart canvas present', !!document.getElementById('diaryChart'));

// --- guides / settings ---
t('6 guides', document.querySelectorAll('#guides .guide').length === 6);
t('guide mentions meter', document.getElementById('guides').textContent.indexOf('Read your meter') > -1);
t('footer mentions 1916', document.querySelector('footer.site').textContent.indexOf('1916') > -1);
t('localStorage saved', (() => { try { return !!window.localStorage.getItem('jalkit-v1'); } catch (e) { return false; } })());
click(document.getElementById('removeSamples'));
t('remove samples empties diary', Object.keys(K.state.diary).length === 0);
t('remove samples empties tds', K.state.tds.length === 0);
t('remove samples clears filter dates', K.state.filters.every(f => f.changed === ''));
t('no jsdom errors at end', errors.length === 0, errors.join(' | '));

console.log('\nJalKit QA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
