/* 创业兴衰录：界面（Material 3 风格） */
(function () {
'use strict';
const D = window.DATA, SIM = window.SIM;
const $ = s => document.querySelector(s);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls) => `<span class="ms${cls ? ' ' + cls : ''}" aria-hidden="true">${n}</span>`;
const CO = {}; D.companies.forEach(c => { CO[c.id] = c; });
const MX = {}; D.mistakes.forEach(m => { MX[m.id] = m; });
const FATE = { rise: '持续成长', revival: '濒死复活', fall: '被淘汰／倒闭', fraud: '造假崩塌' };
const FATEI = { rise: 'trending_up', revival: 'u_turn_left', fall: 'trending_down', fraud: 'gavel' };
const TYPE = { start: '创立', win: '突破', crisis: '危机', mistake: '失误', pivot: '转型', end: '终局' };
const INDI = { app: 'smartphone', saas: 'cloud', shop: 'shopping_bag', hw: 'electric_car', fin: 'account_balance' };
const BGI = { tech: 'code', biz: 'handshake', vet: 'workspace_premium' };
const COFI = { solo: 'person', duo: 'group', trio: 'groups' };
const FOCI = { build: 'construction', talk: 'forum', grow: 'trending_up', raise: 'account_balance', hire: 'person_add', expand: 'public', cut: 'content_cut', rest: 'self_improvement' };
const MXI = { cash: 'local_fire_department', 'no-need': 'psychology', premature: 'insights', unit: 'savings', disrupt: 'history', fraud: 'gavel', governance: 'groups', cofounder: 'swords', leverage: 'account_balance', concentration: 'target', diversify: 'stairs', pricing: 'payments', hype: 'campaign', culture: 'sentiment_dissatisfied', missed: 'schedule', legal: 'gavel', burnout: 'bolt' };
const NOW = new Date().getFullYear();
const KEY = 'cyx-game-v1', KEY2 = 'cyx-setup-v1';
let S = null, setup = { name: '', ind: 'app', bg: 'tech', cof: 'duo' }, fate = 'all', query = '', stageI = 0;

const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 无痕模式等情况 */ } } };
function save() { store.set(KEY, S); store.set(KEY2, setup); }
const initial = c => c.name.replace(/[^A-Za-z0-9一-鿿]/g, '').charAt(0);
const avatar = (c, cls) => `<span class="avatar ${c.fate}${cls ? ' ' + cls : ''}" aria-hidden="true">${esc(initial(c))}</span>`;
const coLink = id => CO[id] ? `<a href="#story-${id}">${esc(CO[id].name)}</a>` : '';
const mini = id => CO[id] ? `<a class="mini" href="#story-${id}">${avatar(CO[id])}<span><b>${esc(CO[id].name)}</b><small>${FATE[CO[id].fate]} · ${CO[id].y}</small></span></a>` : '';
const when = q => `第 ${Math.floor(q / 4) + 1} 年第 ${q % 4 + 1} 季`;
const money = n => { const p = SIM.fmtP(n); return `${esc(p[0])}<u>${esc(p[1])}</u>`; };
const pageHead = (over, title, lead) => `<div class="page-h"><p class="overline">${over}</p><h1 class="headline-l">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`;
const endYear = c => (c.fate === 'fall' || c.fate === 'fraud') ? ((c.tl.find(x => x[1] === 'end') || [NOW])[0]) : NOW;

/* ---------------- 路由 ---------------- */
function route() {
  const h = location.hash.slice(1) || 'sim';
  let v = h, arg = null;
  if (h.startsWith('story-')) { v = 'story'; arg = h.slice(6); }
  else if (h.startsWith('mx-')) { v = 'mistakes'; arg = h.slice(3); }
  if (!['sim', 'stories', 'story', 'mistakes', 'journey'].includes(v)) v = 'sim';
  document.querySelectorAll('.view').forEach(x => { x.hidden = x.id !== 'v-' + v; });
  document.querySelectorAll('[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === (v === 'story' ? 'stories' : v)));
  if (v === 'sim') renderSim();
  else if (v === 'stories') renderStories();
  else if (v === 'story') renderStory(arg);
  else if (v === 'mistakes') renderMistakes(arg);
  else renderJourney();
  if (!arg) window.scrollTo(0, 0);
}

/* ---------------- 首页插图与图表 ---------------- */
function blob(n, a) {
  const R = 50 / (1 + a); let d = '';
  for (let i = 0; i <= 360; i += 2) {
    const t = i * Math.PI / 180, r = R * (1 + a * Math.cos(n * t));
    d += (i ? 'L' : 'M') + (50 + r * Math.cos(t)).toFixed(2) + ',' + (50 + r * Math.sin(t)).toFixed(2);
  }
  return d + 'Z';
}
const shape = (cls, n, a, color, icon) => `<div class="shape ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${blob(n, a)}" fill="${color}"/></svg>${ic(icon, 'fill')}</div>`;
const ART = `<div class="hero-art" aria-hidden="true">${shape('s1', 9, .06, '#4285f4', 'rocket_launch')}${shape('s2', 8, .1, '#fbbc04', 'lightbulb')}${shape('s3', 4, .2, '#34a853', 'trending_up')}<div class="shape s4">${ic('warning', 'fill')}</div><i class="dot d1"></i><i class="dot d2"></i><i class="dot d3"></i></div>`;
function valley(compact) {
  const W = compact ? 420 : 720, H = 320, X = x => 30 + (x - 40) / 630 * (W - 60);
  const P = (x, y) => X(x).toFixed(1) + ',' + y;
  const curve = `M${P(40, 120)} C${P(110, 128)} ${P(140, 182)} ${P(190, 192)} C${P(250, 204)} ${P(285, 236)} ${P(330, 234)} C${P(380, 232)} ${P(430, 190)} ${P(480, 152)} C${P(540, 108)} ${P(600, 64)} ${P(670, 48)}`;
  const area = curve + ` L${P(670, 120)} L${P(40, 120)} Z`;
  const pts = [[40, 120, '构想期', 'start'], [190, 192, '打造 MVP', 'middle'], [330, 234, '寻找 PMF', 'middle'], [480, 152, '成长期', 'middle'], [670, 48, '规模化', 'end']];
  const fx = X(292), fy = 270;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="创业现金曲线：构想期、打造 MVP、寻找 PMF 时现金持续减少，跌到谷底；进入成长期后回升到零以上，规模化后大幅成长。不少公司在谷底就耗尽现金倒闭。" font-family="Nunito,'Noto Sans SC','PingFang SC',sans-serif">
  <defs><clipPath id="cb"><rect x="0" y="120" width="${W}" height="${H - 120}"/></clipPath><clipPath id="ca"><rect x="0" y="0" width="${W}" height="120"/></clipPath></defs>
  <path d="${area}" fill="#f9dedc" clip-path="url(#cb)"/><path d="${area}" fill="#d3e3fd" clip-path="url(#ca)"/>
  <line x1="${X(40)}" x2="${W - 8}" y1="120" y2="120" stroke="#747775" stroke-width="1.5" stroke-dasharray="4 5"/>
  <text x="${W - 8}" y="110" text-anchor="end" font-size="13" fill="#444746">现金 = 0</text>
  <text x="${X(40)}" y="22" font-size="13" fill="#444746">累计现金</text>
  <line x1="${X(40)}" x2="${W - 8}" y1="292" y2="292" stroke="#c4c7c5" stroke-width="1"/>
  <text x="${X(255)}" y="170" text-anchor="middle" font-size="${compact ? 19 : 22}" font-weight="800" fill="#8c1d18">死亡之谷</text>
  <path d="M${P(266, 218)} L${fx.toFixed(1)},${fy - 10}" stroke="#b3261e" stroke-width="2.5" stroke-dasharray="6 5" fill="none"/>
  <circle cx="${fx}" cy="${fy}" r="10" fill="#b3261e"/><path d="M${fx - 4},${fy - 4} l8,8 m0,-8 l-8,8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
  <text x="${fx + 18}" y="${fy + 5}" font-size="13" fill="#b3261e">现金烧光，公司倒闭</text>
  <path d="${curve}" fill="none" stroke="#0b57d0" stroke-width="4" stroke-linecap="round"/>
  ${pts.map(([x, y, t, an]) => `<circle cx="${X(x)}" cy="${y}" r="7" fill="#fff" stroke="#0b57d0" stroke-width="3"/><line x1="${X(x)}" x2="${X(x)}" y1="288" y2="296" stroke="#747775" stroke-width="1.5"/><text x="${X(x)}" y="314" text-anchor="${an}" font-size="14" font-weight="700" fill="#1f1f1f">${t}</text>`).join('')}
</svg>`;
}
function drawValley() { const v = $('#valley'); if (v) v.innerHTML = valley(v.clientWidth < 600); }
let lastW = 0;
window.addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; drawValley(); } });

/* ---------------- 模拟器：开局 ---------------- */
function setupHTML() {
  const card = (k, id, o, icon) => `<button class="sel-card${setup[k] === id ? ' on' : ''}" data-act="pick" data-k="${k}" data-v="${id}" aria-pressed="${setup[k] === id}"><span class="ic">${ic(icon)}</span><b>${esc(o.n)}</b><span class="d">${esc(o.d)}</span>${ic('check_circle', 'fill ck')}</button>`;
  const radio = (k, id, o, icon) => `<button class="radio-row${setup[k] === id ? ' on' : ''}" role="radio" aria-checked="${setup[k] === id}" data-act="pick" data-k="${k}" data-v="${id}"><span class="radio"></span><span class="ri">${ic(icon)}</span><span><b>${esc(o.n)}</b><small>${esc(o.d)}</small></span></button>`;
  return `<div class="hero">
    <div class="hero-txt">
      <span class="assist">${ic('school')}互动模拟 · 一家公司的一生</span>
      <h1 class="display">从零创立一家公司，<br>看你能走多远</h1>
      <p class="lead">每一季做一个决定：做产品、找客户、融资、招人、扩张，或停下来喘口气。每个选择背后，都是一家真实公司走过的路——有的因此成为传奇，有的因此倒闭。</p>
      <div class="actions"><a class="btn filled lg" href="#create">${ic('play_arrow', 'fill')}开始创业</a><a class="btn outlined lg" href="#stories">先看公司故事</a></div>
      <dl class="stats"><div><dt>${D.companies.length}</dt><dd>家真实公司</dd></div><div><dt>${D.events.length}</dt><dd>种突发事件</dd></div><div><dt>${D.mistakes.length}</dt><dd>种致命错误</dd></div></dl>
    </div>${ART}
  </div>
  <div class="sec"><article class="card outlined valley">
    <header class="card-h"><div><h2 class="title-l">创业的“死亡之谷”</h2><p class="sub">现金先往下掉，熬过谷底、找到产品市场匹配，曲线才会往上走。大约九成的初创公司撑不过最初几年。</p></div><span class="tag red">${ic('warning', 'fill')}约九成倒在这里</span></header>
    <div id="valley"></div>
    <div class="legend"><span><i></i>累计现金</span><span><i class="sq"></i>亏钱的阶段</span><span><i class="dash"></i>撑不过去的公司</span></div>
  </article></div>
  <div class="sec" id="create"><article class="card setup">
    <header class="setup-h"><span class="ico-lg">${ic('rocket_launch', 'fill')}</span><div><h2 class="headline-s">创立你的公司</h2><p class="sub">四个选择决定开局：起始资金、股权和每季的节奏都会不同。</p></div></header>
    <div class="step"><span class="num">1</span><h3>公司名称</h3></div>
    <label class="tf"><input id="co-name" maxlength="24" placeholder="例如：星火实验室" value="${esc(setup.name)}"><span>公司名称</span></label>
    <p class="help">最多 24 个字。不填的话会自动取名。</p>
    <div class="step"><span class="num">2</span><h3>你要进入哪个行业？</h3></div>
    <div class="opts">${Object.keys(SIM.IND).map(k => card('ind', k, SIM.IND[k], INDI[k] || 'storefront')).join('')}</div>
    <div class="step"><span class="num">3</span><h3>你是什么背景的创始人？</h3></div>
    <div class="radios" role="radiogroup" aria-label="创始人背景">${Object.keys(SIM.BG).map(k => radio('bg', k, SIM.BG[k], BGI[k] || 'person')).join('')}</div>
    <div class="step"><span class="num">4</span><h3>创始团队</h3></div>
    <div class="radios" role="radiogroup" aria-label="创始团队">${Object.keys(SIM.COF).map(k => radio('cof', k, SIM.COF[k], COFI[k] || 'group')).join('')}</div>
    <div class="cta"><button class="btn filled xl" data-act="start">${ic('rocket_launch', 'fill')}创立公司，开始第一季</button><p class="help">每一季约需 1 分钟，最多 10 年（40 季）。进度会自动保存在这个浏览器。</p></div>
  </article></div>`;
}

/* ---------------- 模拟器：游戏中 ---------------- */
function kpi(icon, label, val, sub, cls) {
  const arrow = cls === 'up' ? ic('trending_up') : cls === 'down' ? ic('trending_down') : '';
  return `<div class="kpi"><div class="k">${ic(icon)}${label}</div><strong>${val}</strong><em class="${cls || ''}">${arrow}${sub}</em></div>`;
}
function meter(icon, label, v, risk) {
  const c = risk ? (v > 50 ? 'risk' : 'calm') : (v >= 65 ? 'hi' : v < 30 ? 'lo' : '');
  const w = Math.max(2, Math.min(100, v));
  return `<div class="meter ${c}" style="--v:${w}%"><div class="row"><span>${ic(icon)}${label}</span><b>${Math.round(v)}</b></div><div class="prog"><b></b><i></i></div></div>`;
}
function spark(arr, key, label) {
  if (arr.length < 2) return '<p class="sub" style="margin-top:8px">累积两季以上的数据后显示。</p>';
  const vals = arr.map(h => h[key]), mn = Math.min(0, ...vals), mx = Math.max(...vals, 1), W = 300, H = 100;
  const x = i => (i / (vals.length - 1) * W).toFixed(1), y = v => (H - 6 - (v - mn) / (mx - mn) * (H - 14)).toFixed(1);
  const line = vals.map((v, i) => (i ? 'L' : 'M') + x(i) + ',' + y(v)).join('');
  const zero = mn < 0 ? `<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="#b3261e" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>` : '';
  const gid = 'g' + key;
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(label)}走势"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b57d0" stop-opacity=".22"/><stop offset="1" stop-color="#0b57d0" stop-opacity="0"/></linearGradient></defs>${zero}<path d="${line} L${W},${H} L0,${H} Z" fill="url(#${gid})"/><path d="${line}" fill="none" stroke="#0b57d0" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>
  <div class="spark-ax"><span>${when(arr[0].q != null ? arr[0].q : 0)}</span><span>现在</span></div>`;
}
function warnings() {
  const w = [], rw = SIM.runway(S);
  if (S.cash < 0) w.push('账上现金已经是负数！');
  else if (rw < 2) w.push(`现金只够再撑约 ${Math.max(1, Math.round(rw * 3))} 个月。`);
  if (S.energy < 25) w.push('你的精力快耗尽了，考虑休整一季。');
  if (S.nf > 1 && S.tension > 60) w.push('创始人之间关系紧张。');
  if (S.risk > 45) w.push('合规风险偏高，随时可能爆雷。');
  if (S.morale < 30) w.push('团队士气低落，有人在偷偷面试。');
  return w.length ? `<div class="banner" role="alert">${ic('warning', 'fill')}<div><b>危险信号</b><ul>${w.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>` : '';
}
function deltas(b, a) {
  const rows = [['现金', a.cash - b.cash, 'm'], ['月营收', a.mrr - b.mrr, 'm'], [SIM.IND[S.ind].unit, a.users - b.users, 'n'], ['估值', a.val - b.val, 'm'], ['产品市场匹配', a.pmf - b.pmf], ['产品质量', a.product - b.product], ['品牌', a.brand - b.brand], ['士气', a.morale - b.morale], ['精力', a.energy - b.energy], ['持股', a.eq - b.eq, 'p'], ['合规风险', a.risk - b.risk, 'r'], ['技术债', a.debt - b.debt, 'r']];
  return `<div class="deltas">${rows.filter(r => Math.abs(r[1]) >= (r[2] === 'm' ? 1 : r[2] === 'p' ? .05 : .5)).map(([l, d, k]) => {
    const good = k === 'r' ? d < 0 : d > 0;
    const v = k === 'm' ? SIM.fmt(Math.abs(d)) : k === 'n' ? SIM.num(Math.abs(d)) : k === 'p' ? Math.abs(d).toFixed(1) + '%' : Math.round(Math.abs(d));
    return `<span class="${good ? 'up' : 'down'}">${l} ${d > 0 ? '+' : '−'}${v}</span>`;
  }).join('')}</div>`;
}
function phaseHTML() {
  const t = S.turn;
  if (t.phase === 'focus') {
    const R0 = SIM.ROUNDS[S.round];
    return `<article class="event"><div class="ev-top"><span class="tag blue">${ic('flag')}本季重点</span><span class="ev-q">${esc(when(S.q))}</span></div>
    <h2 class="headline-s">这一季，你要专注在什么？</h2><p class="sub">一季只能专注一件事。选完之后，会发生一件需要你决定的事。</p>
    <div class="focus">${SIM.FOCUS.map(f => {
      const off = f.id === 'expand' && !S.flags.launched;
      const name = f.id === 'raise' ? (R0 ? `融资：${R0.n}` : '融资') : f.n;
      return `<button class="sel-card" data-act="focus" data-v="${f.id}"${off ? ' disabled aria-disabled="true"' : ''}><span class="ic">${ic(FOCI[f.id] || 'star')}</span><b>${esc(name)}</b><span class="d">${esc(off ? '产品上线后才能扩张。' : f.d)}</span></button>`;
    }).join('')}</div></article>`;
  }
  const E = SIM.getEv(S, t.ev);
  if (t.phase === 'event') {
    return `<article class="event"><div class="ev-top"><span class="tag ${t.focus ? 'blue' : 'red'}">${ic(t.focus ? 'bolt' : 'warning')}${esc(E.tag || '事件')}${t.focus ? '' : ' · 紧急'}</span><span class="ev-q">${esc(when(S.q))}</span></div>
    <h2 class="headline-s">${esc(SIM.txt(S, E.title))}</h2>${t.note ? `<p class="sub">${esc(t.note)}</p>` : ''}${t.focus ? '' : '<p class="sub">紧急事件：这一季没有时间选择重点。</p>'}<p>${esc(SIM.txt(S, E.text))}</p>
    <div class="choices">${E.opts.map((o, i) => `<button class="choice" data-act="opt" data-i="${i}"><span class="letter">${String.fromCharCode(65 + i)}</span><span><b>${esc(o.t)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}</span>${ic('chevron_right')}</button>`).join('')}</div></article>`;
  }
  const news = S.log.filter(l => l.q === S.q - 1 && l.k !== 'start' && !l.t.startsWith(t.title + '：')).reverse();
  const net = S.lastGross - S.lastBurn;
  return `<article class="event"><div class="ev-top"><span class="tag neutral">${ic('fact_check')}本季结算</span><span class="ev-q">${esc(when(S.q - 1))}</span></div>
    <h2 class="headline-s">${esc(t.title)}</h2>
    <p class="outcome">${esc(t.out)}</p>
    ${t.mx && MX[t.mx] ? `<div class="row"><span class="tag red">${ic('error')}经典错误：${esc(MX[t.mx].n)}</span><a href="#mx-${t.mx}">了解这种错误</a></div>` : ''}
    ${t.learn ? `<div class="lesson">${ic('lightbulb', 'fill')}<div><b>真实世界：</b>${esc(t.learn)}${t.ref && t.ref.length ? `<br><span class="sub">相关公司故事：${t.ref.map(coLink).join('、')}</span>` : ''}</div></div>` : ''}
    ${news.length ? `<ul class="news">${news.map(n => `<li class="${n.k === 'bad' ? 'down' : n.k === 'good' ? 'up' : ''}">${esc(n.t)}</li>`).join('')}</ul>` : ''}
    <p class="sub">本季毛利 ${SIM.fmt(S.lastGross)}，总支出 ${SIM.fmt(S.lastBurn)}，净现金流 <b class="${net >= 0 ? 'up' : 'down'}">${SIM.fmt(net)}</b></p>
    ${deltas(t.before, t.after)}
    <div class="row" style="justify-content:flex-end"><button class="btn filled lg" data-act="next">进入${esc(when(S.q))}${ic('arrow_forward', 'end')}</button></div></article>`;
}
function gameHTML() {
  const I = SIM.IND[S.ind], st = SIM.stage(S), rw = SIM.runway(S), mrr = SIM.mrr(S);
  const prev = S.hist.length > 1 ? S.hist[S.hist.length - 2] : null;
  const du = prev ? S.users - prev.users : 0;
  const R1 = S.round ? '已完成' + SIM.ROUNDS[S.round - 1].n : '尚未对外融资';
  const cl = S.climate === 'winter' ? 'red' : S.climate === 'hot' ? 'yellow' : 'neutral';
  return `<div class="g-head"><div>
      <p class="overline">${esc(I.n)} · ${when(S.q)}</p><h1 class="headline-l">${esc(S.name)}</h1>
      <div class="chips" style="margin-top:8px"><span class="tag blue">${ic('flag')}阶段：${esc(SIM.STAGES[st])}</span><span class="tag ${cl}">${ic(S.climate === 'winter' ? 'ac_unit' : 'monitoring')}资本市场：${esc(SIM.CLIMATE[S.climate].n)}</span><span class="tag neutral">${ic('account_balance')}${esc(R1)}</span></div>
    </div><button class="btn outlined" data-act="restart">${ic('refresh')}重新开始</button></div>
    <ol class="stepper" aria-label="公司阶段：${esc(SIM.STAGES[st])}">${SIM.STAGES.map((n, i) => `<li class="${i < st ? 'done' : i === st ? 'now' : ''}"><i>${i < st ? ic('check') : i + 1}</i><span>${esc(n)}</span></li>`).join('')}</ol>
    ${warnings()}
    <div class="kpis">
      ${kpi('payments', '现金', money(S.cash), isFinite(rw) ? `跑道约 ${Math.max(0, Math.round(rw * 3))} 个月` : '本季现金流为正', isFinite(rw) && rw < 3 ? 'down' : '')}
      ${kpi('monitoring', '月营收', money(mrr), `年化 ${SIM.fmt(mrr * 12)}`)}
      ${kpi('group', esc(I.unit), S.flags.launched ? esc(SIM.num(S.users)) : '未上线', S.flags.launched ? `上季 ${du >= 0 ? '+' : '−'}${SIM.num(Math.abs(du))}` : `MVP 进度 ${Math.round(S.mvp)}%`, S.flags.launched ? (du < 0 ? 'down' : du > 0 ? 'up' : '') : '')}
      ${kpi('account_balance', '公司估值', money(S.val), esc(R1))}
      ${kpi('pie_chart', '你的持股', S.eq.toFixed(1) + '<u>%</u>', `账面价值 ${SIM.fmt(S.eq / 100 * S.val)}`)}
      ${kpi('badge', '团队', S.team + '<u>人</u>', `上季支出 ${SIM.fmt(S.lastBurn || 0)}`)}
    </div>
    <div class="g-grid"><div class="g-main">
      ${phaseHTML()}
      <article class="card outlined"><header class="card-h"><div><h2 class="title-l">公司体检</h2><p class="sub">绿色＝健康，红色＝需要注意。风险类指标越低越好。</p></div></header>
        <div class="meters">${meter('target', '产品市场匹配（PMF）', S.pmf)}${meter('construction', '产品质量', S.product)}${meter('campaign', '品牌声誉', S.brand)}${meter('sentiment_satisfied', '团队士气', S.morale)}${meter('bolt', '你的精力', S.energy)}
        ${meter('gavel', '合规风险', S.risk, 1)}${meter('bug_report', '技术债', S.debt, 1)}${S.nf > 1 ? meter('swords', '创始人之间的张力', S.tension, 1) : ''}</div></article>
    </div>
    <aside class="g-side">
      <article class="card outlined"><h2 class="title-m">现金走势</h2>${spark(S.hist, 'cash', '现金')}</article>
      <article class="card outlined"><h2 class="title-m">${esc(I.unit)}走势</h2>${spark(S.hist, 'users', I.unit)}</article>
      <article class="card outlined"><h2 class="title-m">市场与控制权</h2><div class="kv">
        <div><span>资本市场</span><b class="${S.climate === 'winter' ? 'down' : S.climate === 'hot' ? 'alert' : ''}">${esc(SIM.CLIMATE[S.climate].n)}</b></div>
        <div><span>董事会</span>${SIM.control(S) ? '<b class="up">创始人掌握</b>' : `<b class="down">投资人掌握（${S.seats} 席）</b>`}</div>
        <div><span>创始团队合计持股</span><b>${S.fp.toFixed(1)}%</b></div><div><span>投资人清算优先权</span><b>${SIM.fmt(S.pref)}</b></div></div></article>
      <article class="card outlined"><h2 class="title-m">决策记录</h2><ul class="log">${S.log.slice(0, 40).map(l => `<li class="${l.k}"><span><small>${when(l.q)}</small>${esc(l.t)}</span></li>`).join('')}</ul></article>
    </aside></div>`;
}

/* ---------------- 模拟器：结局 ---------------- */
function endHTML() {
  const E = S.end, maxV = Math.max(...S.hist.map(h => h.val));
  const groups = {};
  S.mx.forEach(m => { (groups[m.id] = groups[m.id] || []).push(m); });
  const ids = Object.keys(groups).filter(id => MX[id]);
  const refs = S.refs.filter(id => CO[id]).slice(0, 8);
  return `<section class="end-hero ${E.good ? 'green' : 'red'}">
      ${ic(E.good ? 'celebration' : 'sentiment_dissatisfied', 'fill big')}
      <p class="overline" style="color:inherit">剧终 · ${esc(S.name)} · ${esc(SIM.IND[S.ind].n)} · 经营 ${(E.q / 4).toFixed(1)} 年</p>
      <h1 class="verdict">${esc(E.t)}</h1><p class="lead">${esc(E.d)}</p>
      <div class="kpis">${kpi('emoji_events', '评级', esc(E.grade), E.good ? '成功出场或存续' : '失败收场', E.good ? 'up' : 'down')}${kpi('payments', '你的最终身价', money(E.wealth), E.wealth > 0 ? '扣除清算优先权后' : '创始人一无所获')}${kpi('monitoring', '最高估值', money(maxV), `持股剩 ${S.eq.toFixed(1)}%`)}${kpi('error', '犯下的错误', ids.length + '<u>种</u>', `${S.good.length} 个正确决定`)}</div>
      <div class="actions" style="justify-content:center"><button class="btn filled lg" data-act="newgame">${ic('refresh')}再创一次业</button><a class="btn outlined lg" href="#mistakes">看致命错误百科</a></div>
    </section>
    <div class="g-grid"><div class="g-main report">
      <h2 class="headline-s" style="margin-top:8px">公司解剖报告</h2>
      ${ids.length ? ids.map(id => `<article class="card outlined"><h3>${ic(MXI[id] || 'error')}<a href="#mx-${id}">${esc(MX[id].n)}</a><span class="tag red">${groups[id].length} 次</span></h3><ul class="sub" style="margin-top:8px">${groups[id].map(m => `<li>${when(m.q)}：${esc(m.why)}</li>`).join('')}</ul><p class="sub" style="margin-top:8px">${esc(MX[id].d)}</p>${MX[id].cases.length ? `<p class="sub" style="margin-top:6px">犯过同样错误的公司：${MX[id].cases.map(coLink).join('、')}</p>` : ''}</article>`).join('') : '<article class="card outlined"><p>你几乎没有犯下经典错误。结果仍然取决于时机与运气——这也是创业的真相。</p></article>'}
      ${S.good.length ? `<article class="card tonal"><h3 class="up">${ic('task_alt')}你做对的事</h3><ul class="sub" style="margin-top:8px">${S.good.map(g => `<li>${when(g.q)}：${esc(g.t)}</li>`).join('')}</ul></article>` : ''}
    </div>
    <aside class="g-side">
      <article class="card outlined"><h2 class="title-m">现金走势</h2>${spark(S.hist, 'cash', '现金')}</article>
      <article class="card outlined"><h2 class="title-m">估值走势</h2>${spark(S.hist, 'val', '估值')}</article>
      ${refs.length ? `<article class="card outlined"><h2 class="title-m">与你经历相似的公司</h2><div class="minis" style="margin-top:10px">${refs.map(mini).join('')}</div></article>` : ''}
      <article class="card outlined"><h2 class="title-m">完整决策记录</h2><ul class="log">${S.log.map(l => `<li class="${l.k}"><span><small>${when(l.q)}</small>${esc(l.t)}</span></li>`).join('')}</ul></article>
    </aside></div>`;
}
function renderSim() {
  $('#v-sim').innerHTML = !S ? setupHTML() : S.end ? endHTML() : gameHTML();
  if (!S) drawValley();
}

/* ---------------- 公司故事 ---------------- */
function storyCards() {
  const q = query.trim().toLowerCase();
  const list = D.companies.filter(c => (fate === 'all' || c.fate === fate) && (!q || (c.name + c.zh + c.ind + c.sum + c.founders + c.y).toLowerCase().includes(q)));
  const A = 1850, span = NOW - A;
  return list.map(c => {
    const e = endYear(c), alive = e >= NOW;
    return `<a class="co-card ${c.fate}" href="#story-${c.id}">
      <div class="co-top">${avatar(c)}<div><h3>${esc(c.name)}${c.zh && c.zh !== c.name ? `<span>${esc(c.zh)}</span>` : ''}</h3><p>${c.y} · ${esc(c.hq)} · ${esc(c.ind)}</p></div></div>
      <p class="co-sum">${esc(c.sum)}</p>
      <div class="life"><div class="lb"><span>${c.y} — ${alive ? '至今' : e}</span><span>${e - c.y} 年</span></div><div class="lbar"><b style="left:${Math.max(0, (c.y - A) / span * 100).toFixed(1)}%;width:${((e - Math.max(c.y, A)) / span * 100).toFixed(1)}%"></b></div></div>
      <div class="co-foot"><span class="tag">${ic(FATEI[c.fate])}${FATE[c.fate]}</span><span class="go">读故事${ic('arrow_forward')}</span></div></a>`;
  }).join('') || '<p class="empty">没有符合的公司，换个关键词试试。</p>';
}
function renderStories() {
  const n = k => k === 'all' ? D.companies.length : D.companies.filter(c => c.fate === k).length;
  $('#v-stories').innerHTML = `${pageHead('公司故事', `${D.companies.length} 家公司，从创立到今天`, '它们怎么起步、在哪里差点死掉、做对了什么、又因为什么倒下。点进任何一家，看完整时间轴与教训。')}
    <label class="searchbar">${ic('search')}<input id="q" type="search" placeholder="搜索公司、行业、创始人或年份" value="${esc(query)}" aria-label="搜索公司"></label>
    <div class="filters" role="group" aria-label="按命运筛选">${[['all', '全部'], ['rise', FATE.rise], ['revival', FATE.revival], ['fall', FATE.fall], ['fraud', FATE.fraud]].map(([k, t]) => `<button class="chip ${k}${fate === k ? ' sel' : ''}" data-act="fate" data-v="${k}" aria-pressed="${fate === k}">${fate === k ? ic('check') : k === 'all' ? '' : '<i class="fd"></i>'}${t} ${n(k)}</button>`).join('')}</div>
    <div class="co-grid" id="cos">${storyCards()}</div>
    <p class="help" style="margin-top:14px">卡片下方的长条是公司的寿命，横轴从 1850 年到今天。倒下的公司算到破产或失去主业的那一年。</p>`;
}
function renderStory(id) {
  const c = CO[id];
  if (!c) { location.hash = 'stories'; return; }
  const i = D.companies.indexOf(c), prev = D.companies[(i - 1 + D.companies.length) % D.companies.length], next = D.companies[(i + 1) % D.companies.length];
  const same = D.companies.filter(x => x.fate === c.fate && x.id !== c.id).slice(0, 4);
  $('#v-story').innerHTML = `<a class="btn text back" href="#stories">${ic('arrow_back')}所有公司</a>
    <article class="card outlined st-hero ${c.fate}">${avatar(c, 'xl')}<div>
      <p class="overline">${c.y} 年创立 · ${esc(c.hq)} · ${esc(c.ind)}</p>
      <h1 class="headline-l">${esc(c.name)}${c.zh && c.zh !== c.name ? `<span>${esc(c.zh)}</span>` : ''}</h1>
      <div class="chips"><span class="tag">${ic(FATEI[c.fate])}${FATE[c.fate]}</span><span class="tag neutral">${ic('group')}${esc(c.founders)}</span></div>
      <p class="lead">${esc(c.sum)}</p></div></article>
    <div class="facts">${c.facts.map(f => `<div class="fact"><small>${esc(f[0])}</small><b>${esc(f[1])}</b></div>`).join('')}</div>
    <div class="st-grid">
      <article class="card outlined"><h2 class="title-l">从创立到今天</h2>
        <ol class="tl">${c.tl.map(e => `<li class="${e[1]}"><span class="yr">${e[0]}</span><span class="dt"></span><div><h3>${esc(e[2])} <span class="tag">${TYPE[e[1]] || ''}</span></h3><p>${esc(e[3])}</p></div></li>`).join('')}</ol></article>
      <aside class="st-side">
        <article class="card tonal lessons"><h2 class="title-m">${ic('lightbulb', 'fill')}给创业者的教训</h2><ul>${c.lessons.map(l => `<li>${esc(l)}</li>`).join('')}</ul></article>
        ${c.mx.length ? `<article class="card outlined"><h2 class="title-m">它犯过的经典错误</h2><div class="chips" style="margin-top:10px">${c.mx.map(m => `<a class="chip" href="#mx-${m}">${ic(MXI[m] || 'error')}${esc(MX[m] ? MX[m].n : m)}</a>`).join('')}</div></article>` : ''}
        <article class="card outlined"><h2 class="title-m">同样${FATE[c.fate]}的公司</h2><div class="minis" style="margin-top:10px">${same.map(x => mini(x.id)).join('')}</div></article>
        <article class="card tonal"><h2 class="title-m">亲自试试</h2><p class="sub" style="margin:6px 0 12px">在模拟器里，你会遇到许多和 ${esc(c.name)} 一样的抉择。</p><a class="btn filled" href="#sim">${ic('rocket_launch', 'fill')}开始模拟创业</a></article>
      </aside></div>
    <div class="pager"><a class="btn outlined" href="#story-${prev.id}">${ic('chevron_left')}${esc(prev.name)}</a><a class="btn outlined" href="#story-${next.id}">${esc(next.name)}${ic('chevron_right', 'end')}</a></div>`;
}

/* ---------------- 致命错误 ---------------- */
function renderMistakes(open) {
  const top = D.failStats[0][1];
  const dots = n => '<i class="on"></i>'.repeat(n) + '<i></i>'.repeat(5 - n);
  $('#v-mistakes').innerHTML = `${pageHead('致命错误', `会毁掉一家公司的 ${D.mistakes.length} 种错误`, '初创公司很少死于单一原因，通常是几个错误叠在一起，最后以“没钱了”的形式出现。每一种都附上危险信号、怎么预防，以及真的因此倒下的公司。')}
    <div class="mx-grid">
      <article class="card outlined"><header class="card-h"><div><h2 class="title-l">失败初创公司自述的主因</h2><p class="sub">CB Insights 2021 年整理 111 份失败初创公司复盘报告，可多选。</p></div></header>
        <div class="bars">${D.failStats.map(([l, v], i) => `<div class="bar-row" style="${i < 2 ? '--c:var(--red)' : ''}"><span>${esc(l)}</span><span class="tr"><b style="width:${v / top * 100}%"></b></span><em>${v}%</em></div>`).join('')}</div></article>
      <article class="card outlined"><header class="card-h"><div><h2 class="title-l">新设企业还活着的比例</h2><p class="sub">美国劳工统计局（BLS）企业存活率，约数。</p></div></header>
        <div class="bars">${D.survival.map(([l, v]) => `<div class="bar-row" style="--c:var(--green-dot)"><span>${esc(l)}</span><span class="tr"><b style="width:${v}%"></b></span><em>约 ${v}%</em></div>`).join('')}</div></article>
    </div>
    <div class="panels">${D.mistakes.map(m => `<details class="panel" id="mx-${m.id}"${open === m.id ? ' open' : ''}>
      <summary><span class="pi">${ic(MXI[m.id] || 'error', 'fill')}</span><span><b>${esc(m.n)}</b><small>${esc(m.en)}</small></span><span class="sev" title="致命程度 ${m.sev}／5" aria-label="致命程度 ${m.sev}／5">${dots(m.sev)}</span>${ic('expand_more', 'chev')}</summary>
      <div class="in"><p>${esc(m.d)}</p>
        <div class="two"><div><h4>${ic('warning')}危险信号：你可能正在犯这个错</h4><ul>${m.signs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div><h4>${ic('task_alt')}怎么预防</h4><ul>${m.fix.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
        ${m.cases.filter(id => CO[id]).length ? `<div><p class="help" style="margin-bottom:8px">真实案例</p><div class="minis">${m.cases.filter(id => CO[id]).map(mini).join('')}</div></div>` : '<p class="sub">这个错误很少被写进公司史，但几乎每位创始人都经历过。</p>'}
      </div></details>`).join('')}</div>`;
  if (open) { const d = document.getElementById('mx-' + open); if (d) setTimeout(() => d.scrollIntoView({ block: 'start' }), 0); }
}

/* ---------------- 创业全流程 ---------------- */
function renderJourney() {
  const j = D.journey[stageI], L = D.journey.length;
  $('#v-journey').innerHTML = `${pageHead('创业全流程', '创立一家公司，会经历什么？', `从一个念头到上市或被收购，大致会经过 ${L} 个阶段。每个阶段有不同的目标、该看的数字，以及最常让公司死掉的陷阱。`)}
    <div class="steps" role="tablist" aria-label="创业阶段">${D.journey.map((s, i) => `<button role="tab" aria-selected="${i === stageI}" class="${i === stageI ? 'on' : ''}" data-act="stage" data-i="${i}"><i>${i + 1}</i>${esc(s.n)}</button>`).join('')}</div>
    <article class="card outlined jr-card">
      <header class="card-h" style="margin:0"><div><p class="overline">第 ${stageI + 1} 阶段，共 ${L} 个</p><h2 class="headline-s">${esc(j.n)}</h2></div><span class="tag neutral">${ic('schedule')}${esc(j.t)}</span></header>
      <div class="jr-goal">${ic('flag', 'fill')}<span><b>目标：</b>${esc(j.goal)}</span></div>
      <div class="jr-cols">
        <div><h3>${ic('task_alt')}要做的事</h3><ul>${j.do.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div style="display:grid;gap:16px;align-content:start">
          <div><h3>${ic('monitoring')}该看的数字</h3><ul>${j.metrics.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div><h3 class="down">${ic('warning')}最常见的陷阱</h3><ul>${j.traps.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${j.mx.length ? `<div class="chips" style="margin-top:10px">${j.mx.filter(m => MX[m]).map(m => `<a class="chip" href="#mx-${m}">${ic(MXI[m] || 'error')}${esc(MX[m].n)}</a>`).join('')}</div>` : ''}</div>
        </div></div>
      ${j.cases.filter(id => CO[id]).length ? `<div><p class="help" style="margin-bottom:8px">看看别人怎么走</p><div class="minis">${j.cases.filter(id => CO[id]).map(mini).join('')}</div></div>` : ''}
      <div class="pager" style="margin-top:4px">${stageI > 0 ? `<button class="btn outlined" data-act="stage" data-i="${stageI - 1}">${ic('chevron_left')}${esc(D.journey[stageI - 1].n)}</button>` : '<span></span>'}${stageI < L - 1 ? `<button class="btn filled" data-act="stage" data-i="${stageI + 1}">下一阶段：${esc(D.journey[stageI + 1].n)}${ic('chevron_right', 'end')}</button>` : `<a class="btn filled" href="#sim">${ic('rocket_launch', 'fill')}亲自模拟一次</a>`}</div>
    </article>
    <div class="mx-grid">
      <article class="card outlined"><h2 class="title-l">融资阶梯</h2><p class="sub">美国 2020 年代常见范围，约数；因行业、地区与景气差异极大。</p>
        <div class="ladder">${D.ladder.map(([n, a, w, d]) => `<div class="rung"><b>${esc(n)}</b><div class="tr"><b style="width:${w}%">${esc(a)}</b></div><p>${esc(d)}</p></div>`).join('')}</div></article>
      <article class="card outlined"><h2 class="title-l">你的持股会怎么被稀释</h2><p class="sub">一位一开始持有 100% 的创始人，经过典型的几轮融资后（示意）。</p>
        <div class="bars" style="margin-top:14px">${D.dilution.map(([l, v]) => `<div class="bar-row"><span>${esc(l)}</span><span class="tr"><b style="width:${v}%"></b></span><em>${v}%</em></div>`).join('')}</div>
        <p class="sub" style="margin-top:12px">持股变少不一定是坏事：公司价值变大，你那一份通常更值钱。真正要小心的是董事会控制权与清算优先权。</p></article>
    </div>
    <h2 class="headline-s" style="margin-top:32px">创业者必懂的 ${D.glossary.length} 个名词</h2>
    <div class="gloss">${D.glossary.map(([k, v]) => `<div><b>${esc(k)}</b><p>${esc(v)}</p></div>`).join('')}</div>`;
}

/* ---------------- 对话框 ---------------- */
function modal(html) { $('#sheet').innerHTML = html; $('#modal').hidden = false; const b = $('#sheet button'); if (b) b.focus(); }
function closeModal() { $('#modal').hidden = true; }

/* ---------------- 事件 ---------------- */
document.addEventListener('click', e => {
  const link = e.target.closest('a[href="#create"]');
  if (link) { e.preventDefault(); const c = $('#create'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const a = b.dataset.act;
  if (a === 'pick') { const n = $('#co-name'); if (n) setup.name = n.value; setup[b.dataset.k] = b.dataset.v; store.set(KEY2, setup); const y = scrollY; renderSim(); window.scrollTo(0, y); }
  else if (a === 'start') { const n = $('#co-name'); setup.name = n ? n.value : ''; S = SIM.newGame(setup); save(); renderSim(); window.scrollTo(0, 0); }
  else if (a === 'focus') { SIM.chooseFocus(S, b.dataset.v); save(); renderSim(); toEvent(); }
  else if (a === 'opt') { SIM.choose(S, +b.dataset.i); save(); renderSim(); if (S.end) window.scrollTo(0, 0); else toEvent(); }
  else if (a === 'next') { SIM.nextTurn(S); save(); renderSim(); toEvent(); }
  else if (a === 'restart') modal(`<h3>放弃“${esc(S.name)}”？</h3><p class="sub">目前的进度会被删除，无法恢复。</p><div class="row"><button class="btn text" data-act="close">继续经营</button><button class="btn danger" data-act="restart-yes">放弃并重新开始</button></div>`);
  else if (a === 'restart-yes' || a === 'newgame') { closeModal(); S = null; save(); renderSim(); window.scrollTo(0, 0); }
  else if (a === 'close') closeModal();
  else if (a === 'fate') { fate = b.dataset.v; renderStories(); }
  else if (a === 'stage') { stageI = +b.dataset.i; renderJourney(); const t = $('.steps'); if (t) { t.scrollIntoView({ block: 'nearest' }); const on = t.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); } }
  else if (a === 'search' && location.hash === '#stories') { const q = $('#q'); if (q) q.focus(); }
});
/* 选完后把决策卡片带到眼前（只在它不在画面里时） */
function toEvent() { const ev = $('.event'); if (!ev) return; const r = ev.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight * .6) ev.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
document.addEventListener('input', e => {
  if (e.target.id === 'q') { query = e.target.value; const box = $('#cos'); if (box) box.innerHTML = storyCards(); }
  if (e.target.id === 'co-name') { setup.name = e.target.value; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
window.addEventListener('hashchange', route);

/* 水波纹与顶栏阴影 */
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('.btn,.chip,.choice,.sel-card,.radio-row,.nav a,.navbar a,.co-card,.icon-btn,.steps button,.logo,.mini');
  if (!el || el.disabled) return;
  const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, sp = document.createElement('span');
  sp.className = 'rip';
  sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  el.appendChild(sp); setTimeout(() => sp.remove(), 650);
});
const bar = $('#appbar');
window.addEventListener('scroll', () => { if (bar) bar.classList.toggle('scrolled', scrollY > 8); }, { passive: true });

function start(data) {
  data = data || {};
  S = data.S !== undefined ? data.S : store.get(KEY);
  if (S && (!S.turn || S.v !== 1)) S = null;
  setup = Object.assign(setup, data.setup || store.get(KEY2) || {});
  lastW = innerWidth;
  route();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ S, setup }));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
