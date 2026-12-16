/* 创业兴衰录：模拟引擎（不碰 DOM，可在 Node 测试） */
(function (G) {
'use strict';
const D = G.DATA || (G.DATA = {});
const R = { rnd: Math.random };
const r = (a, b) => a + (b - a) * R.rnd();
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

const IND = {
  app:  { n: '消费性 App', d: '社区、内容或工具型 App。用户增长可以很快，但留存难、变现晚。', arpu: 0.6, cac: 3, gm: .85, org: .45, churn: .18, mult: 10, rd: 0, seed: 400, tam: 2e8, unit: '用户', ref: ['meta', 'myspace'] },
  saas: { n: 'B2B SaaS 软件', d: '卖给企业的云端软件。成长慢、销售周期长，但客户黏、营收稳。', arpu: 350, cac: 2600, gm: .8, org: .13, churn: .06, mult: 10, rd: 0, seed: 4, tam: 2e5, unit: '企业客户', ref: ['microsoft'] },
  shop: { n: '电商平台', d: '在线卖货或媒合买卖。营收大、毛利薄，物流和库存会吃掉现金。', arpu: 45, cac: 30, gm: .22, org: .22, churn: .2, mult: 2.5, rd: 0, seed: 250, tam: 5e7, unit: '活跃买家', ref: ['amazon', 'webvan', 'petscom'] },
  hw:   { n: '硬件／电动车', d: '实体产品。研发与量产要大笔资金，出货延误一次就可能致命。', arpu: 90, cac: 150, gm: .16, org: .14, churn: .03, mult: 5, rd: 30000, seed: 60, tam: 3e6, unit: '车主／用户', ref: ['tesla', 'juicero'] },
  fin:  { n: '金融科技', d: '支付、借贷或加密资产。可以爆发成长，但法规与信任是生命线。', arpu: 9, cac: 45, gm: .55, org: .25, churn: .08, mult: 9, rd: 0, seed: 200, tam: 8e7, unit: '用户', ref: ['ftx', 'wirecard', 'svb'] }
};
const BG = {
  tech: { n: '工程师出身', d: '产品做得快又好，但不擅长销售、谈判与融资。', product: 10, pmf: 0, build: 1.3, sell: .85, raise: .92, energy: 0 },
  biz:  { n: '商业／业务出身', d: '会卖、会讲故事、会融资；产品要靠团队。', product: 0, pmf: 0, build: .8, sell: 1.25, raise: 1.15, energy: 0 },
  vet:  { n: '行业老兵', d: '在这个行业待了 10 年，懂客户痛点也有人脉，但体力和包袱都在。', product: 3, pmf: 12, build: 1, sell: 1.1, raise: 1.05, energy: -10 }
};
const COF = {
  solo: { n: '一人创业', d: '决策快、股权全拿；工作量与孤独感最高，投资人也比较迟疑。', nf: 1, eq: 100, cash: 80000, tension: 0, drain: 1.35 },
  duo:  { n: '找一位互补的联合创始人', d: '技术＋商业互补，是最常见的成功组合。股权 55／45。', nf: 2, eq: 55, cash: 120000, tension: 5, drain: 1 },
  trio: { n: '三位好友平分股权', d: '人多好办事；但平分股权、没有最终决策者，是经典地雷。', nf: 3, eq: 33.4, cash: 150000, tension: 22, drain: .9 }
};
const FOCUS = [
  { id: 'build',  n: '打磨产品',     d: '工程全力开发：推进 MVP、提升质量、偿还技术债。' },
  { id: 'talk',   n: '深度用户访谈', d: '走出办公室跟客户聊。提升产品市场匹配度最有效的方法。' },
  { id: 'grow',   n: '冲刺增长',     d: '砸营销、跑业务。没有产品市场匹配时，钱多半会烧掉。' },
  { id: 'raise',  n: '融资',         d: '整季见投资人。成败看数据、时机与市场气氛。' },
  { id: 'hire',   n: '招募团队',     d: '扩编加速运行，烧钱率也跟着上升。' },
  { id: 'expand', n: '扩张新市场',   d: '进军新城市或国家。匹配度不稳时就是“过早扩张”。' },
  { id: 'cut',    n: '精简成本',     d: '裁员、砍开支，延长现金跑道。' },
  { id: 'rest',   n: '休整与文化',   d: '让团队和自己喘口气，修补关系与士气。' }
];
const STAGES = ['构想期', '打造 MVP', '寻找 PMF', '成长期', '规模化', '成熟期'];
const ROUNDS = [
  { n: '天使轮', amt: 350000,   need: s => s.mvp >= 30 || s.flags.launched, hint: '天使投资人想看到你已经动手做，而不只是一份 PPT。' },
  { n: '种子轮', amt: 2500000,  need: s => s.flags.launched && s.pmf >= 35, hint: '种子轮要看到真实用户在使用，并有早期留存信号。' },
  { n: 'A 轮',   amt: 12000000, need: s => arr(s) >= 1e6 && s.pmf >= 55, hint: 'A 轮通常要求年经常性营收（ARR）约 100 万美元以上，并证明产品市场匹配。' },
  { n: 'B 轮',   amt: 35000000, need: s => arr(s) >= 5e6 && s.pmf >= 60, hint: 'B 轮看的是可拷贝的增长引擎：每花 1 美元营销能稳定换回多少营收。' },
  { n: 'C 轮',   amt: 80000000, need: s => arr(s) >= 2e7 && s.pmf >= 60, hint: 'C 轮之后投资人在意市场领导地位与通往盈利的路径。' },
  { n: 'D 轮／Pre-IPO', amt: 2e8, need: s => arr(s) >= 6e7, hint: '上市前最后一轮：规模、毛利和公司治理是否已经像一家上市公司。' }
];
const CLIMATE = {
  normal: { n: '正常', raise: 1, mult: 1, demand: 1 },
  hot:    { n: '资本狂热', raise: 1.35, mult: 1.5, demand: 1.05 },
  winter: { n: '资本寒冬', raise: .45, mult: .55, demand: .92 }
};
const ENDS = {
  ipo:       { t: '敲钟上市', good: true, d: '你带着公司走到公开市场。这是极少数初创公司能抵达的终点——但也是另一场马拉松的起点。', ref: ['apple', 'amazon', 'airbnb'] },
  acq:       { t: '被收购出场', good: true, d: '你把公司卖给了更大的玩家。能拿到多少钱，取决于售价、你的持股，以及投资人的清算优先权。', ref: ['meta', 'myspace'] },
  firesale:  { t: '贱价出售', good: false, d: '在现金烧光前把公司卖掉。团队或许保住了工作，但扣掉投资人的优先清算后，创始人通常所剩无几。', ref: ['myspace', 'yahoo'], mx: 'cash' },
  evergreen: { t: '十年长青企业', good: true, d: '你撑过了十年，公司还在、还在成长。大多数初创公司活不过五年。', ref: ['nintendo', 'lego'] },
  bankrupt:  { t: '现金烧光，公司倒闭', good: false, d: '账上没钱、募不到钱，薪水发不出来。这是初创公司最常见的死法。', ref: ['webvan', 'quibi', 'petscom'], mx: 'cash' },
  fraud:     { t: '造假爆雷，公司崩塌', good: false, d: '纸包不住火。监管、媒体与检察官接连上门，投资人血本无归，你面临刑事追诉。', ref: ['theranos', 'ftx', 'enron', 'wirecard'], mx: 'fraud' },
  burnout:   { t: '创始人倦怠退场', good: false, d: '你的身体和心理先撑不住了。公司还在，但你已经没办法再带它走下去。', ref: [], mx: 'burnout' },
  ousted:    { t: '被董事会赶出公司', good: false, d: '你失去了董事会的控制权，投资人投票换掉了你。你亲手创立的公司，从此不再属于你。', ref: ['apple'], mx: 'governance' },
  breakup:   { t: '创始人分裂，公司解体', good: false, d: '联合创始人反目，团队选边站，公司在内耗中停摆。', ref: ['meta'], mx: 'cofounder' },
  zombie:    { t: '僵尸公司', good: false, d: '十年过去，公司没死也没长大：不赚钱、募不到钱、也没人想收购。', ref: ['yahoo'], mx: 'no-need' },
  shutdown:  { t: '有尊严地收掉公司', good: false, d: '你承认这个方向行不通，把剩下的钱还给投资人，好好安顿团队。这比拖到最后一刻更难，也更值得尊敬。', ref: ['quibi'], mx: 'no-need' }
};

const mrr = s => s.users * s.arpu;
const arr = s => mrr(s) * 12;
const trim = x => x.replace(/\.0+$|(\.\d*?)0+$/, '$1');
const cn = (a, money) => {
  if (a >= 1e8) return [trim((a / 1e8).toFixed(a >= 1e9 ? 1 : 2)), money ? '亿美元' : '亿'];
  if (a >= 1e4) return [a >= 1e5 ? Math.round(a / 1e4).toLocaleString('en-US') : trim((a / 1e4).toFixed(1)), money ? '万美元' : '万'];
  return [Math.round(a).toLocaleString('en-US'), money ? '美元' : ''];
};
const fmtP = n => { const p = cn(Math.abs(n), true); return [(n < 0 ? '−' : '') + p[0], p[1]]; };
const fmt = n => fmtP(n).join(' ');
const num = n => { const p = cn(n, false); return p[1] ? p.join(' ') : p[0]; };
const stage = s => !s.flags.launched ? (s.mvp < 30 ? 0 : 1) : (s.pmf < 55 || arr(s) < 1e6) ? 2 : arr(s) < 1e7 ? 3 : arr(s) < 1e8 ? 4 : 5;
const control = s => s.flags.dual || s.fp >= 50 || s.seats <= 1;
const runway = s => { const net = (s.lastBurn || 0) - (s.lastGross || 0); return net <= 0 ? Infinity : s.cash / net; };

function valuation(s) {
  const C = CLIMATE[s.climate], I = IND[s.ind];
  const h = s.hist, old = h.length >= 4 ? h[h.length - 4].users : (h[0] ? h[0].users : 0);
  const g = old > 0 ? s.users / old : 1.5;
  const m = I.mult * C.mult * (.4 + s.pmf / 100) * clamp(.6 + (g - 1) * .3, .5, 2.4);
  const story = (250000 + s.product * 12000 + s.pmf * 25000 + s.team * 60000) * (s.flags.launched ? 1.4 : 1) * C.mult;
  const model = Math.max(arr(s) * m, story) * (.85 + s.brand / 300) * (s.risk > 60 ? .8 : 1);
  return Math.max(model, (s.flags.lastPost || 0) * (s.climate === 'winter' ? .55 : .9));
}
function payout(s, price) { return Math.max(0, price - s.pref) * s.eq / 100; }

function newGame(o) {
  const I = IND[o.ind], B = BG[o.bg], C = COF[o.cof];
  const s = {
    v: 1, name: (o.name || '').trim() || '无名初创公司', ind: o.ind, bg: o.bg, cof: o.cof, q: 0,
    cash: C.cash, users: 0, arpu: I.arpu, pmf: 8 + B.pmf, product: 5 + B.product, mvp: 0,
    brand: 5, morale: 75, energy: 92 + B.energy, team: C.nf, nf: C.nf, eq: C.eq, fp: 100, seats: 0, pref: 0,
    risk: 0, debt: 0, tension: C.tension, mktBase: 0, mktQ: 0, extra: 0, cacMul: 1, churnMul: 1, gmAdj: 0,
    markets: 1, round: 0, climate: 'normal', val: 0, lastBurn: 0, lastGross: 0, lowQ: 0,
    flags: {}, used: [], log: [], mx: [], good: [], refs: [], hist: [], end: null, turn: null
  };
  s.val = valuation(s);
  s.hist.push(snap(s));
  log(s, `${s.name} 成立。行业：${I.n}；创始人：${B.n}；${C.n}。账上现金 ${fmt(s.cash)}。`, 'start');
  startTurn(s);
  return s;
}
function snap(s) { return { q: s.q, cash: Math.round(s.cash), users: Math.round(s.users), mrr: Math.round(mrr(s)), val: Math.round(s.val) }; }
function log(s, t, k) { s.log.unshift({ q: s.q, t, k: k || '' }); if (s.log.length > 120) s.log.pop(); }
function addRefs(s, refs) { (refs || []).forEach(x => { if (!s.refs.includes(x)) s.refs.push(x); }); }
function view(s) {
  return { cash: s.cash, users: s.users, mrr: mrr(s), val: s.val, pmf: s.pmf, product: s.product, brand: s.brand, morale: s.morale, energy: s.energy, eq: s.eq, risk: s.risk, team: s.team, debt: s.debt, tension: s.tension };
}

function applyFx(s, fx) {
  if (!fx) return;
  for (const k in fx) {
    const v = fx[k];
    if (k === 'usersPct') s.users *= 1 + v / 100;
    else if (k === 'teamPct') s.team = Math.max(s.nf, Math.round(s.team * (1 + v / 100)));
    else if (k === 'arpuMul' || k === 'cacMul' || k === 'churnMul') s[k === 'arpuMul' ? 'arpu' : k] *= v;
    else if (k === 'eqMul') { s.eq *= v; s.fp *= v; }
    else if (k === 'flag') s.flags[v] = s.q + 1;
    else if (k === 'unflag') delete s.flags[v];
    else if (typeof v === 'number' && k in s) s[k] += v;
  }
  for (const k of ['pmf', 'product', 'brand', 'morale', 'energy', 'risk', 'debt', 'tension', 'mvp']) s[k] = clamp(s[k], 0, 100);
  s.users = Math.max(0, s.users); s.team = Math.max(s.nf, Math.round(s.team)); s.arpu = Math.max(.05, s.arpu);
}

/* ---------- 每季流程 ---------- */
function startTurn(s) {
  if (s.end) return;
  const f = forced(s);
  s.turn = { phase: f ? 'event' : 'focus', before: view(s), ev: f || null, focus: null };
}
function forced(s) {
  if (s.flags.scandal) return scandalEv(s);
  if (s.cash < 0) return deathEv(s);
  if (s.cof !== 'solo' && s.nf > 1 && s.tension >= 80) return breakupEv(s);
  if (s.morale < 18) return { id: 'exodus' };
  if (!control(s) && s.round >= 2 && (runway(s) < 2 || s.brand < 12 || (s.hist.length > 3 && s.hist[s.hist.length - 1].users < s.hist[s.hist.length - 3].users * .85)) && R.rnd() < .45) return boardEv(s);
  return null;
}
function chooseFocus(s, id) {
  const t = s.turn, B = BG[s.bg], I = IND[s.ind];
  t.focus = id;
  const tf = Math.min(2.2, .6 + .17 * Math.min(s.team, 12));
  const fx = {};
  let note = '';
  if (id === 'build') {
    if (!s.flags.launched) { fx.mvp = 40 * B.build * tf; note = 'MVP 开发进度推进。'; }
    else { fx.product = 9 * B.build * tf * (1 - s.product / 115); note = '产品质量提升。'; }
    fx.debt = -10; fx.energy = -7;
  } else if (id === 'talk') {
    fx.pmf = (s.flags.launched ? 10 : 7) * (1 - s.pmf / 105) * (s.bg === 'vet' ? 1.25 : 1); fx.product = 2; fx.energy = -6;
    s.flags.talked = (s.flags.talked || 0) + 1; note = '你更理解客户真正的痛点。';
  } else if (id === 'grow') {
    const spend = clamp(s.cash * .3, 25000, 8e7);
    s.mktQ += spend * B.sell; fx.cash = -0; fx.brand = 3; fx.energy = -8; fx.debt = 4;
    s.extra += spend; note = `本季额外投入 ${fmt(spend)} 营销与业务。`;
    if (!s.flags.launched) { s.mx.push({ q: s.q, id: 'premature', why: '产品还没上线就砸钱做营销。' }); note += '但产品还没上线，大部分预算等于白烧。'; s.mktQ = 0; }
    else if (s.pmf < 40) s.mx.push({ q: s.q, id: 'premature', why: `PMF 只有 ${Math.round(s.pmf)} 时冲刺增长，留不住的用户等于烧钱。` });
  } else if (id === 'hire') {
    const n = Math.max(2, Math.round(s.team * .4));
    fx.team = n; fx.morale = 3; fx.energy = -7; s.extra += 6000 * n; s.mktBase += n * 2500;
    note = `招募了 ${n} 位新同事。`;
    if (s.flags.launched && s.pmf < 40 && s.team > 6) s.mx.push({ q: s.q, id: 'premature', why: '还没找到 PMF 就大量招人，烧钱率先上去了。' });
  } else if (id === 'expand') {
    s.markets += 1; fx.brand = 4; fx.energy = -10; fx.debt = 6; s.extra += Math.max(60000, (s.lastBurn || 0) * .35);
    note = `进军第 ${s.markets} 个市场。`;
    if (s.pmf < 55) { s.mx.push({ q: s.q, id: 'premature', why: `PMF ${Math.round(s.pmf)} 就扩张新市场——Webvan 式的过早扩张。` }); fx.churnMul = 1.06; }
  } else if (id === 'cut') {
    const n = Math.max(0, Math.round((s.team - s.nf) * .3));
    fx.team = -n; fx.morale = n ? -15 : -3; fx.energy = -6; s.mktBase *= .6; fx.tension = 4; fx.brand = n > 10 ? -3 : 0;
    note = n ? `裁掉 ${n} 人、砍掉非必要开支。` : '砍掉非必要开支。';
  } else if (id === 'rest') {
    fx.energy = 28; fx.morale = 10; fx.tension = -15; note = '你休了假，团队办了一场内部活动。';
  } else if (id === 'raise') {
    fx.energy = -9;
  }
  applyFx(s, fx);
  t.note = note;
  t.phase = 'event';
  t.ev = id === 'raise' ? raiseEv(s) : (special(s) || pickEvent(s));
  return t;
}
function special(s) {
  const st = stage(s);
  if (s.flags.launched && s.q - (s.flags.launchedQ || 0) >= 4 && s.pmf < 30 && (!s.flags.pivotQ || s.q - s.flags.pivotQ > 6) && R.rnd() < .7) return pivotEv(s);
  if (st >= 4 && s.round >= 3 && arr(s) >= 8e7 && s.pmf >= 60 && s.risk < 50 && (!s.flags.ipoAskQ || s.q - s.flags.ipoAskQ >= 3)) return ipoEv(s);
  if (s.flags.launched && s.val > 4e6 && (!s.flags.offerQ || s.q - s.flags.offerQ >= 5) && R.rnd() < .14) return acqEv(s);
  return null;
}
function pickEvent(s) {
  const st = stage(s);
  const pool = (D.events || []).filter(e => (!e.stage || (st >= e.stage[0] && st <= e.stage[1])) && (!e.ind || e.ind.includes(s.ind)) && !(e.once !== false && s.used.includes(e.id)) && (!e.cond || e.cond(s)));
  if (!pool.length) return { id: 'quiet' };
  let tot = pool.reduce((a, e) => a + (e.w || 1), 0), x = R.rnd() * tot;
  for (const e of pool) { x -= (e.w || 1); if (x <= 0) return { id: e.id }; }
  return { id: pool[0].id };
}
function getEv(s, ev) {
  if (!ev) return null;
  if (ev.dyn) return ev;
  if (ev.id === 'quiet') return QUIET;
  if (ev.id === 'exodus') return EXODUS;
  return (D.events || []).find(e => e.id === ev.id) || QUIET;
}
function txt(s, v) { return typeof v === 'function' ? v(s) : (v || ''); }

function choose(s, i) {
  const t = s.turn, E = getEv(s, t.ev), o = E.opts[i];
  if (!o || t.phase !== 'event') return;
  if (!E.dyn && E.id && E.once !== false && !s.used.includes(E.id)) s.used.push(E.id);
  let fx = typeof o.fx === 'function' ? o.fx(s) : o.fx;
  let out = txt(s, o.out), learn = txt(s, o.learn);
  if (fx && fx.roll !== undefined) {           // 几率性结果
    const ok = R.rnd() < fx.roll;
    const pick = ok ? fx.ok : fx.no;
    if (!ok && o.noAct) act(s, o.noAct, o);
    out = (ok ? txt(s, o.okOut) : txt(s, o.noOut)) || out;
    fx = pick;
  }
  if (o.act) act(s, o.act, o);
  applyFx(s, fx);
  if (o.mx) s.mx.push({ q: s.q, id: o.mx, why: o.why || o.t });
  if (o.good) s.good.push({ q: s.q, t: o.t });
  addRefs(s, o.ref);
  t.choice = i; t.out = out; t.learn = learn; t.ref = o.ref || []; t.mx = o.mx || null; t.title = txt(s, E.title);
  log(s, `${t.title}：${o.t}`, o.mx ? 'bad' : o.good ? 'good' : '');
  if (s.end) { t.phase = 'over'; return; }
  quarter(s);
  t.after = view(s);
  t.phase = s.end ? 'over' : 'result';
}
function nextTurn(s) { if (!s.end) startTurn(s); }

function act(s, a, o) {
  if (a.k === 'raise') {
    const dil = a.amt / (a.pre + a.amt);
    const down = s.flags.lastPost && a.pre < s.flags.lastPost;
    s.cash += a.amt; s.eq *= 1 - dil; s.fp *= 1 - dil; s.seats += a.seats || 0; s.pref += a.amt * (a.pm || 1);
    if (a.next !== false) s.round += 1;
    if (down) { s.morale = clamp(s.morale - 10, 0, 100); log(s, `这是一轮“降价融资”(down round)，估值低于上一轮 ${fmt(s.flags.lastPost)}。`, 'bad'); if (s.flags.ratchet) { s.eq *= .9; s.fp *= .9; log(s, '先前签下的反稀释条款启动，创始人再被稀释约 10%。', 'bad'); } }
    if (a.ratchet) s.flags.ratchet = s.q + 1;
    s.flags.lastPost = a.pre + a.amt;
    s.val = a.pre + a.amt;
    log(s, `完成融资 ${fmt(a.amt)}（投前估值 ${fmt(a.pre)}，稀释 ${(dil * 100).toFixed(1)}%）。你的持股剩 ${s.eq.toFixed(1)}%。`, 'good');
  } else if (a.k === 'end') finish(s, a.end, a);
  else if (a.k === 'pivot') {
    s.flags.pivotQ = s.q + 1; s.flags.pivots = (s.flags.pivots || 0) + 1; s.flags.launchedQ = s.q;
    s.pmf = 22; s.product = Math.round(s.product * .55); s.users *= .15; s.brand = clamp(s.brand - 5, 0, 100);
  } else if (a.k === 'cofLeave') {
    const share = s.cof === 'duo' ? 45 : 33.3;
    if (s.flags.vesting) { s.fp -= share * (1 - Math.min(1, (s.q) / 16)) * (s.fp / 100); log(s, '因为有 4 年 vesting，公司收回了离开者尚未成熟的股份。', 'good'); }
    else { s.mx.push({ q: s.q, id: 'cofounder', why: '没有设 vesting，离开的联合创始人带走了全部股份（死股）。' }); log(s, '没有 vesting：离开的联合创始人带走全部股份，成了不做事的大股东。', 'bad'); s.brand = clamp(s.brand - 3, 0, 100); }
    s.nf -= 1; s.team = Math.max(s.nf, s.team - 1); s.tension = 10; s.morale = clamp(s.morale - 15, 0, 100); s.product = clamp(s.product - 12, 0, 100);
  } else if (a.k === 'scandalClear') { delete s.flags.scandal; }
  else if (a.k === 'ipoWait') { s.flags.ipoAskQ = s.q; }
  else if (a.k === 'offerNo') { s.flags.offerQ = s.q; }
}

function quarter(s) {
  const I = IND[s.ind], C = CLIMATE[s.climate];
  if (!s.flags.launched && s.mvp >= 100) {
    s.flags.launched = s.q + 1; s.flags.launchedQ = s.q; s.users = I.seed * (.6 + s.pmf / 50); s.product = Math.max(s.product, 28);
    log(s, `产品正式上线！第一批 ${num(s.users)} 位${I.unit}开始使用。`, 'good');
  }
  const gm = clamp(I.gm + (s.ind === 'hw' ? Math.min(.17, s.users / 300000 * .17) : 0) + s.gmAdj, .03, .95);
  const gross = mrr(s) * 3 * gm;
  const fsal = s.round >= 2 ? 30000 : s.round >= 1 ? 15000 : 4500;
  const payroll = Math.min(s.team, s.nf) * fsal + Math.max(0, s.team - s.nf) * 27000;
  const ops = 6000 + s.team * 3000 + (s.ind === 'hw' && !s.flags.launched ? I.rd : 0) + (s.markets - 1) * 45000 + (s.ind === 'fin' && s.flags.launched ? 15000 + s.users * .15 : 0);
  const mkt = s.mktBase;
  const burn = payroll + ops + mkt + s.extra;
  s.cash += gross - burn;
  s.lastBurn = burn; s.lastGross = gross;
  if (s.flags.launched) {
    const pf = Math.pow(clamp(s.pmf, 3, 100) / 60, 1.6), qf = .55 + s.product / 180, bf = .8 + s.brand / 250;
    const ex = 1 + (s.markets - 1) * .2 * (s.pmf >= 55 ? 1 : .3);
    const sat = Math.max(0, 1 - s.users / (I.tam * Math.min(1.9, .4 + .3 * s.markets)));
    const organic = s.users * I.org * pf * qf * bf * C.demand * r(.8, 1.2) * ex * sat;
    const paid = (mkt + s.mktQ) / (I.cac * s.cacMul) * (.3 + s.pmf / 110) * (.25 + .75 * sat);
    const churn = s.users * I.churn * s.churnMul * (1.7 - s.pmf / 100) * (1.25 - s.product / 200) * (s.markets > 1 && s.pmf < 55 ? 1.15 : 1);
    s.users = Math.max(0, s.users + organic + paid - churn);
    s.pmf = clamp(s.pmf + 1.2 + (s.flags.talked ? .3 : 0), 0, 100);
    if (s.debt > 55) s.product = clamp(s.product - (s.debt - 55) / 10, 0, 100);
  }
  s.energy = clamp(s.energy - 5 * COF[s.cof].drain * (s.nf < COF[s.cof].nf ? 1.2 : 1) * (s.round >= 3 ? .75 : 1), 0, 100);
  s.morale = clamp(s.morale + (s.morale < 60 ? 2 : -1) + (s.cash < s.lastBurn ? -4 : 0), 0, 100);
  if (s.nf > 1) s.tension = clamp(s.tension + (s.flags.vesting ? 1.5 : 3) + (s.cash < s.lastBurn ? 4 : 0) + (s.cof === 'trio' && !s.flags.ceo ? 2 : 0), 0, 100);
  s.debt = clamp(s.debt + (s.flags.launched ? 2 : 0), 0, 100);
  s.mktQ = 0; s.extra = 0;
  // 市场气氛
  const x = R.rnd(), old = s.climate;
  if (s.climate === 'normal') s.climate = x < .08 ? 'winter' : x < .17 ? 'hot' : 'normal';
  else if (s.climate === 'hot') s.climate = x < .2 ? 'winter' : x < .35 ? 'normal' : 'hot';
  else s.climate = x < .22 ? 'normal' : 'winter';
  if (old !== s.climate) log(s, s.climate === 'winter' ? '资本寒冬来了：利率上升、估值腰斩，投资人开始要求“看到盈利路径”。' : s.climate === 'hot' ? '资本市场进入狂热：估值飙涨，人人都在抢热门初创公司。' : '资本市场回归正常。', s.climate === 'winter' ? 'bad' : '');
  // 合规风险爆雷
  if (s.risk > 20 && !s.flags.scandal && R.rnd() < Math.pow((s.risk - 20) / 80, 2) * .45) { s.flags.scandal = s.q + 1; log(s, '一位记者开始打电话给你的前员工……', 'bad'); }
  s.val = valuation(s);
  s.q += 1;
  s.hist.push(snap(s));
  if (s.flags.launched && s.pmf < 25) s.lowQ++; else s.lowQ = 0;
  // 结局判定
  if (s.end) return;
  if (s.cash >= 0) delete s.flags.lastStand;
  else if (s.flags.lastStand !== undefined && s.q - s.flags.lastStand >= 1) return finish(s, 'bankrupt');
  if (s.energy <= 0) {
    if (s.flags.collapse) return finish(s, 'burnout');
    s.flags.collapse = s.q; s.energy = 35; s.morale = clamp(s.morale - 12, 0, 100); s.product = clamp(s.product - 5, 0, 100);
    s.mx.push({ q: s.q, id: 'burnout', why: '过劳倒下，被送进急诊。' });
    log(s, '你在办公室昏倒，被送进急诊室。医生说：下一次就不只是昏倒了。（再次耗尽精力将直接结束游戏）', 'bad');
  }
  if (s.q >= 40) return finish(s, arr(s) > 2e6 && s.lastGross >= s.lastBurn * .9 ? 'evergreen' : arr(s) > 5e6 ? 'evergreen' : 'zombie');
  if (s.q >= 24 && arr(s) < 2e5 && s.lowQ >= 8) return finish(s, 'zombie');
}

function finish(s, type, a) {
  a = a || {};
  const E = ENDS[type];
  let wealth = 0;
  if (type === 'ipo') wealth = s.eq / 100 * a.price;
  else if (type === 'acq' || type === 'firesale') wealth = payout(s, a.price);
  else if (type === 'evergreen') wealth = s.eq / 100 * s.val;
  const yrs = s.q / 4;
  let g = 'F';
  if (type === 'ipo') g = wealth >= 1e8 ? 'S' : 'A';
  else if (type === 'acq') g = wealth >= 2e7 ? 'A' : wealth >= 2e6 ? 'B' : 'C';
  else if (type === 'evergreen') g = s.val > 1e8 ? 'A' : 'B';
  else if (type === 'shutdown' || type === 'firesale') g = 'D';
  else g = yrs >= 4 ? 'D' : 'F';
  s.end = { type, t: E.t, d: E.d, good: E.good, wealth, grade: g, q: s.q, price: a.price || 0 };
  if (E.mx && !s.mx.some(m => m.id === E.mx)) s.mx.push({ q: s.q, id: E.mx, why: E.t });
  addRefs(s, E.ref);
  log(s, `结局：${E.t}`, E.good ? 'good' : 'bad');
}

/* ---------- 动态事件 ---------- */
const QUIET = { id: 'quiet', tag: '日常', title: '平静的一季', text: '没有大事发生。你专心运行这一季的重点。', opts: [{ t: '继续前进', fx: {}, out: '团队照计划推进。', learn: '初创公司大部分日子不是戏剧性的转折，而是日复一日的运行。' }] };
const EXODUS = { id: 'exodus', tag: '团队危机', title: '内核成员集体请辞', text: '士气跌到谷底。三位资深工程师同一周递出辞呈，其中一位说：“我看不到这家公司的未来。”', opts: [
  { t: '大幅加薪挽留', fx: s => ({ cash: -(s.team * 9000), morale: 18 }), out: '人留下来了，但薪资成本上升，而且他们知道“威胁离职”有用。', learn: '用钱留人只能治标。人才离开的真正原因，通常是方向不清、主管不好或看不到成长。' },
  { t: '发放股票期权并开诚布公说明困境', fx: { eqMul: .97, morale: 26, tension: -5 }, out: '你摊开财务数字，坦白说明计划。多数人选择留下。', learn: '透明是最便宜的留才工具。Airbnb 在 2020 年疫情裁员时，Brian Chesky 的公开信反而让外界敬重。', ref: ['airbnb'], good: true },
  { t: '让他们走，再招新人', fx: { teamPct: -30, product: -12, debt: 12, morale: 4 }, out: '内核知识随着他们离开，新人花了好几个月才上手。', learn: '关键人才流失的代价远超过招募费：系统知识、客户关系和团队信任都会一起流走。', mx: 'culture', why: '放任内核成员流失。' }
] };
function scandalEv(s) {
  const fatal = s.risk >= 70;
  return { dyn: 1, id: 'scandal', tag: '丑闻爆发', title: fatal ? '调查报道刊出：你们的数字是假的' : '媒体揭露公司的违规行为',
    text: fatal ? '一篇调查报道引述多位前员工与内部文档，指控公司长期误导投资人与客户。监管机构随即约谈，主要客户暂停合作，投资人要求冻结资金。' : '一篇报道揭露公司在法规边缘游走的做法。舆论沸腾，监管机构要求说明。',
    opts: fatal ? [{ t: '面对后果', act: { k: 'end', end: 'fraud' }, out: '公司在几个月内崩溃。', learn: '造假不是“先撑过去再说”的策略。Theranos、Enron、FTX 都证明：谎言撑得越久，倒塌越彻底。', ref: ['theranos', 'ftx', 'enron'] }]
    : [{ t: '公开道歉、全面整改、配合调查', act: { k: 'scandalClear' }, fx: s2 => ({ brand: -12, risk: -45, cash: -Math.max(50000, s2.cash * .08), usersPct: -10 }), out: '短期重创，但你止住了失血，信任开始慢慢回来。', learn: '危机处理的黄金原则：快、诚实、负全责。掩盖往往比错误本身更致命。', good: true },
       { t: '否认一切、请律师施压记者', act: { k: 'scandalClear' }, fx: { risk: 25, brand: -5 }, out: '新闻暂时压下来了，但更多前员工开始联系记者。', learn: 'Theranos 曾派律师威胁爆料员工与《华尔街日报》，结果只让报道更有力。', ref: ['theranos'], mx: 'fraud', why: '丑闻爆发时选择掩盖。' }] };
}
function deathEv(s) {
  const opts = [];
  if (s.round >= 1) opts.push({ t: '向现有投资人募“过桥融资”', fx: { roll: clamp(.25 + s.pmf / 150 + (s.climate === 'winter' ? -.15 : 0), .1, .85), ok: { cash: Math.max(300000, s.lastBurn * 2.2), eqMul: .85, morale: -5 }, no: { morale: -10, energy: -8 } }, okOut: '投资人勉强跟进，但条件很苛刻：你又被稀释了 15%。', noOut: '投资人拒绝了：“我们不想把好钱丢进坏钱里。”', learn: '过桥融资的成败，取决于投资人是否还相信你的成长故事。没有进展的公司很难融到救命钱。' });
  opts.push({ t: '赌上个人身家，并裁掉一半人', fx: { cash: 150000 + s.round * 120000, teamPct: -50, morale: -25, energy: -15, brand: -4 }, out: '你抵押了房子。公司活下来了，但留下来的人都在担心自己是下一个。', learn: 'Elon Musk 在 2008 年把最后的钱投入 Tesla 与 SpaceX，Tesla 在圣诞夜前完成救命融资。这种豪赌成功了会成为传奇，失败了则会失去一切。', ref: ['tesla'] });
  if (s.flags.launched) opts.push({ t: '趁还有人要，把公司卖掉', act: { k: 'end', end: 'firesale', price: Math.max(100000, s.val * .3) }, out: '公司被低价收购。', learn: '贱价出售时，投资人的清算优先权会先拿回本金，创始人常常一毛不剩。' });
  opts.push({ t: '声明结束营业', act: { k: 'end', end: s.cash > -50000 && s.flags.launched ? 'shutdown' : 'bankrupt' }, out: '你召集全体员工，宣布公司结束。', learn: '能及早承认失败、把伤害降到最低，也是一种创业能力。' });
  s.flags.lastStand = s.q;
  return { dyn: 1, id: 'death', tag: '生死关头', title: '账上的钱只够再发一次薪水', text: `现金已经是 ${fmt(s.cash)}，上季净烧 ${fmt(s.lastBurn - s.lastGross)}。若下一季结束时仍是负数，公司就会倒闭。`, opts };
}
function breakupEv(s) {
  return { dyn: 1, id: 'breakup', tag: '创始人冲突', title: '联合创始人在会议上摔门离开',
    text: s.flags.vesting ? '你们对公司方向的分歧已经公开化。好在当初签了 vesting，至少股权问题有规则可循。' : '你们对公司方向的分歧已经公开化。最糟的是：当初没有签 vesting，他手上的股份一股都收不回来。',
    opts: [
      { t: '请外部教练调解，重新分工', fx: { roll: .6, ok: { tension: -45, energy: -8, morale: 3 }, no: { tension: 10, energy: -10 } }, okOut: '谈了三次，你们重新划清权责：一个管产品、一个管运营。', noOut: '调解失败，关系更僵了。', learn: '联合创始人冲突是初创公司前三大死因之一。早期就该讲清楚：谁是 CEO、谁有最终决策权。' },
      { t: '让他离开', act: { k: 'cofLeave' }, out: '他离开了。团队有人跟着走，公司元气大伤。', learn: s.flags.vesting ? '标准 4 年 vesting、1 年 cliff 的设计，就是为了这一天。' : 'Facebook 早期联合创始人 Eduardo Saverin 的股权纠纷最后闹上法院。没有 vesting 的股权，是一颗不定时炸弹。', ref: ['meta'] },
      { t: '假装没事，继续各做各的', fx: { tension: 15, morale: -12, product: -5 }, out: '办公室里的气氛冷到结冰，员工开始选边站。', learn: '逃避冲突只会让它在最糟的时刻爆发。', mx: 'cofounder', why: '逃避创始人冲突。' }
    ] };
}
function boardEv(s) {
  return { dyn: 1, id: 'board', tag: '董事会', title: '董事会要求你交出 CEO 位置',
    text: `你的创始人团队只持有 ${s.fp.toFixed(0)}% 股份，投资人占了 ${s.seats} 席董事。最近的数字不好看，他们认为公司需要“更有经验的 CEO”。`,
    opts: [
      { t: '动员员工与股东，正面迎战', fx: { roll: clamp(.25 + s.morale / 250 + s.brand / 300, .15, .7), ok: { morale: 10, energy: -15, brand: 3 }, no: {} }, okOut: '员工联名支持你，部分投资人倒戈。你保住了位子——这次。', noOut: '你输了表决。', noAct: { k: 'end', end: 'ousted' }, learn: '2023 年 OpenAI 董事会开除 Sam Altman，五天后在员工集体连署下他回任。但多数创始人没这么幸运。' },
      { t: '接受决定，交出经营权', act: { k: 'end', end: 'ousted' }, out: '你离开了自己创立的公司。', learn: 'Steve Jobs 在 1985 年被自己找来的 CEO 和董事会赶出 Apple，12 年后才回来。', ref: ['apple'] }
    ], fail: 'ousted' };
}
function pivotEv(s) {
  return { dyn: 1, id: 'pivot', tag: '转型抉择', title: '产品上线一年了，用户还是留不住',
    text: `上线至今，产品市场匹配度只有 ${Math.round(s.pmf)}。用户来了又走，团队开始怀疑方向。你发现少数用户其实只在用某个边缘功能。`,
    opts: [
      { t: '转型（Pivot）：专注在那个被喜爱的功能', act: { k: 'pivot' }, fx: { energy: -8, morale: 5 }, out: '你砍掉了大部分功能，重新出发。', learn: 'Slack 原本是一款叫 Glitch 的在线游戏，Instagram 原本是打卡 App Burbn，YouTube 一开始想做视频交友。伟大的公司常常是转型出来的。', good: true },
      { t: '坚持原本的愿景，再给它一年', fx: { pmf: 4, energy: -6 }, out: '你决定再撑一年。', learn: '坚持与固执只有一线之隔。判断标准不是你多相信，而是数据有没有在变好。' },
      { t: '承认失败，把剩下的钱还给投资人', act: { k: 'end', end: 'shutdown' }, out: '你寄出了那封最难写的信。', learn: 'Quibi 在 2020 年烧掉 17.5 亿美元、上线 6 个月后关闭，并把剩余资金还给投资人。及早止损也是负责任的选择。', ref: ['quibi'] }
    ] };
}
function ipoEv(s) {
  const C = CLIMATE[s.climate], price = s.val * r(.95, 1.3) * (s.climate === 'winter' ? .8 : 1);
  return { dyn: 1, id: 'ipo', tag: '资本市场', title: '投资银行敲门：是时候上市了吗？',
    text: `年营收已达 ${fmt(arr(s))}。承销商评估上市市值约 ${fmt(price)}，目前市场气氛：${C.n}。上市后你的持股 ${s.eq.toFixed(1)}% 价值约 ${fmt(price * s.eq / 100)}。`,
    opts: [
      { t: '启动 IPO', act: { k: 'end', end: 'ipo', price }, out: '你站在交易所的钟前。', learn: '上市让早期员工与投资人可以变现，但从此每一季都要面对公开市场的审视。' },
      { t: '再等等，等更好的时机', act: { k: 'ipoWait' }, fx: { morale: -2 }, out: '你决定再当一阵子私人公司。', learn: s.climate === 'winter' ? '寒冬中上市估值会被打折；但等待也有代价：员工的期权迟迟无法变现。' : '时机很重要：2021 年狂热期上市的公司，许多在 2022 年股价腰斩。' }
    ] };
}
function acqEv(s) {
  const price = s.val * r(.9, 1.7);
  s.flags.offerQ = s.q;
  return { dyn: 1, id: 'offer', tag: '收购提议', title: `一家科技巨头想用 ${fmt(price)} 收购你`,
    text: `对方给了 30 天考虑。投资人的清算优先权合计 ${fmt(s.pref)}，扣除后依你 ${s.eq.toFixed(1)}% 的持股，你个人可拿到约 ${fmt(payout(s, price))}。`,
    opts: [
      { t: '接受，出场', act: { k: 'end', end: 'acq', price }, out: '交易完成。', learn: '2012 年 Instagram 以 10 亿美元卖给 Facebook 时只有 13 名员工——对的时机出场，本身就是一种成功。', ref: ['meta'] },
      { t: '拒绝，我们要做得更大', act: { k: 'offerNo' }, fx: { morale: 4, brand: 2 }, out: '你婉拒了。消息传开，团队士气大振。', learn: '2006 年 Zuckerberg 拒绝 Yahoo 的 10 亿美元收购；2008 年 Yahoo 拒绝 Microsoft 的 446 亿美元报价，9 年后以约 45 亿美元卖给 Verizon。拒绝可能成就传奇，也可能是一生最大的错误。', ref: ['meta', 'yahoo'] }
    ] };
}
function raiseEv(s) {
  const k = s.round;
  if (k >= ROUNDS.length) return { dyn: 1, id: 'noround', tag: '融资', title: '你已经不需要私融资金了', text: '公司的规模已经超过私募市场能提供的资金量，下一步是公开市场。', opts: [{ t: '专心经营', fx: { energy: 6 }, out: '你取消了投资人会议。', learn: '融资是手段不是目的；能不募就不募，往往代表公司最健康。' }] };
  const R0 = ROUNDS[k], C = CLIMATE[s.climate], B = BG[s.bg];
  const met = R0.need(s);
  const p = clamp((met ? .8 : .16) * C.raise * B.raise * (.85 + s.brand / 400) * (s.cof === 'solo' && k < 2 ? .85 : 1) - (s.risk > 50 ? .2 : 0), .03, .95);
  if (R.rnd() > p) {
    const opts = [{ t: '接受现实，回去把数据做好', fx: { morale: -4 }, out: '你带着投资人的反馈回到公司。', learn: `${R0.hint}被拒绝时最有价值的是“为什么”。` }];
    if (k <= 1) opts.push({ t: '向亲友借钱撑下去', fx: { cash: 60000 + k * 60000, tension: 6, energy: -4 }, out: '家人和朋友凑了一笔钱给你。', learn: '亲友资金是很多公司的第一桶金，但要写清楚条件，并只拿对方赔得起的钱。' });
    opts.push({ t: '接受一家“掠夺型”投资人的苛刻条件', act: { k: 'raise', amt: R0.amt * .5, pre: Math.max(200000, s.val * .45), seats: 2, pm: 2 }, mx: 'governance', why: '接受了 2 倍清算优先权与 2 席董事的苛刻条款。', out: '钱进来了，但对方拿走了两席董事与 2 倍清算优先权。', learn: '条款比估值更重要：清算优先权、董事席位、反稀释条款，都可能在之后要了创始人的命。' });
    return { dyn: 1, id: 'raiseFail', tag: '融资', title: `${R0.n}融资失败`, text: `你这一季见了 ${Math.round(r(18, 45))} 位投资人，全部说“我们再观察看看”。${s.climate === 'winter' ? '市场正处于资本寒冬，投资人比平常保守得多。' : ''}`, opts };
  }
  const pre = Math.max(s.val * r(.9, 1.15), k === 0 ? 900000 : 0);
  const amt = Math.max(R0.amt * r(.85, 1.2), pre * (k === 0 ? .15 : .22));
  const tier = k === 0 ? [
    { t: '天使投资人：一位成功创业家', d: `投前估值 ${fmt(pre)}，投资 ${fmt(amt)}`, act: { k: 'raise', amt, pre, seats: 0 }, fx: { brand: 3 }, out: '他不只给钱，也给了你他踩过的坑。', learn: '好的天使投资人带来的是经验与人脉，不只是支票。', good: true },
    { t: '顶尖加速器：约 7% 股权换资金与人脉网络', d: '三个月密集辅导，最后在 Demo Day 面对上百位投资人', act: { k: 'raise', amt: 500000, pre: 500000 / .07 - 500000, seats: 0 }, fx: { brand: 10, pmf: 6, energy: -6 }, out: '你进了加速器，每周被逼着回答：“你这周跟几个用户聊过？”', learn: 'Airbnb 在 2009 年进入 Y Combinator 时几乎快放弃了，那三个月改变了一切。', ref: ['airbnb'], good: true },
    { t: '先不要，靠自己（Bootstrap）', act: null, fx: { energy: 4 }, out: '你决定再靠自己撑一阵子。', learn: '不拿外部资金能保有控制权，但增长速度会受限。' }
  ] : [
    { t: '顶级风投：估值普通、条款干净', d: `投前 ${fmt(pre)}，投资 ${fmt(amt)}，1 席董事，1 倍清算优先权`, act: { k: 'raise', amt, pre, seats: 1, pm: 1 }, fx: { brand: 6 }, out: '顶级风投的背书让你招人、谈客户都顺利很多。', learn: '选投资人就像选婚姻对象：一起度过低谷的能力，比估值多 20% 重要得多。', good: true },
    { t: '高估值，但条款苛刻', d: `投前 ${fmt(pre * 1.6)}，投资 ${fmt(amt * 1.3)}，2 席董事，2 倍清算优先权＋反稀释条款`, act: { k: 'raise', amt: amt * 1.3, pre: pre * 1.6, seats: 2, pm: 2, ratchet: true }, fx: { brand: 4, morale: 4 }, mx: 'governance', why: '为了高估值接受 2 倍清算优先权与反稀释条款。', out: '新闻标题很漂亮，但下一轮你必须用更高的估值融资，否则会被反稀释条款重伤。', learn: 'WeWork 在 2019 年私募估值 470 亿美元，IPO 失败后估值暴跌到不到 100 亿。估值越高，未来的跳板就越高。', ref: ['wework'] },
    { t: '策略投资人：行业巨头', d: `投前 ${fmt(pre * .9)}，投资 ${fmt(amt * .8)}，带来渠道与客户`, act: { k: 'raise', amt: amt * .8, pre: pre * .9, seats: 1, pm: 1 }, fx: { brand: 8, cacMul: .85 }, out: '大企业的渠道让你的获客成本降低了。但其他潜在收购者开始对你敬而远之。', learn: '策略投资人能带来资源，但也可能让你被绑在单一生态。' },
    { t: '只募一半，少稀释一点', d: `投前 ${fmt(pre)}，投资 ${fmt(amt * .5)}`, act: { k: 'raise', amt: amt * .5, pre, seats: 0, pm: 1 }, fx: {}, out: '你保住了更多股权，但现金跑道也短了一半。', learn: '募太少和募太多都危险：太少会在下一轮前烧光，太多会让你养成挥霍的习惯。' }
  ];
  return { dyn: 1, id: 'raiseOk', tag: '融资', title: `${R0.n}：投资条款清单（Term Sheet）来了`, text: `经过 ${Math.round(r(25, 60))} 场会议，你拿到了几份条款清单。市场气氛：${C.n}。目前估值约 ${fmt(s.val)}，你的持股 ${s.eq.toFixed(1)}%。`, opts: tier };
}

const SIM = { R, IND, BG, COF, FOCUS, STAGES, ROUNDS, CLIMATE, ENDS, newGame, chooseFocus, choose, nextTurn, startTurn, getEv, txt, fmt, fmtP, num, mrr, arr, stage, runway, control, payout, view };
G.SIM = SIM;
if (typeof module !== 'undefined') module.exports = SIM;
})(typeof window !== 'undefined' ? window : globalThis);
