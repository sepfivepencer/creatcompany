/* 创业兴衰录：界面 */
(function () {
'use strict';
const D = window.DATA, SIM = window.SIM;
const $ = s => document.querySelector(s);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CO = {}; D.companies.forEach(c => { CO[c.id] = c; });
const MX = {}; D.mistakes.forEach(m => { MX[m.id] = m; });
const FATE = { rise: '持续成长', revival: '濒死复活', fall: '被淘汰／倒闭', fraud: '造假崩塌' };
const FATEC = { rise: '#5e9e79', revival: '#e3b23c', fall: '#7ea8c2', fraud: '#8b2b3a' };
const TYPE = { start: '创立', win: '突破', crisis: '危机', mistake: '失误', pivot: '转型', end: '终局' };
const TYPEC = { start: '#7ea8c2', win: '#5e9e79', crisis: '#e3b23c', mistake: '#8b2b3a', pivot: '#f3c5c8', end: '#8b2b3a' };
const KEY = 'cyx-game-v1', KEY2 = 'cyx-setup-v1';
let S = null, setup = { name: '', ind: 'app', bg: 'tech', cof: 'duo' }, fate = 'all', query = '', stageI = 0;

const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 无痕模式等情况 */ } } };
function save() { store.set(KEY, S); store.set(KEY2, setup); }
const initial = c => c.name.replace(/[^A-Za-z0-9一-鿿]/g, '').charAt(0);
const mono = c => `<span class="mono ${c.fate}" aria-hidden="true">${esc(initial(c))}</span>`;
const coLink = id => CO[id] ? `<a href="#story-${id}">${esc(CO[id].name)}</a>` : '';
const mxLink = id => MX[id] ? `<a href="#mx-${id}">${esc(MX[id].n)}</a>` : '';
const when = q => `第 ${Math.floor(q / 4) + 1} 年第 ${q % 4 + 1} 季`;
const money = n => { const p = SIM.fmtP(n); return `${esc(p[0])}<u>${esc(p[1])}</u>`; };
const head = (cap, title, lead) => `<p class="rule cap">${cap}</p><h1 class="center">${title}</h1>${lead ? `<p class="lead center">${lead}</p>` : ''}`;

/* ---------------- 路由 ---------------- */
function route() {
  const h = location.hash.slice(1) || 'sim';
  let v = h, arg = null;
  if (h.startsWith('story-')) { v = 'story'; arg = h.slice(6); }
  else if (h.startsWith('mx-')) { v = 'mistakes'; arg = h.slice(3); }
  if (!['sim', 'stories', 'story', 'mistakes', 'journey'].includes(v)) v = 'sim';
  document.querySelectorAll('.view').forEach(x => { x.hidden = x.id !== 'v-' + v; });
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === (v === 'story' ? 'stories' : v)));
  if (v === 'sim') renderSim();
  else if (v === 'stories') renderStories();
  else if (v === 'story') renderStory(arg);
  else if (v === 'mistakes') renderMistakes(arg);
  else renderJourney();
  if (!arg) window.scrollTo(0, 0);
}

/* ---------------- 模拟器：开局 ---------------- */
const CURVE = `<svg class="curve" viewBox="0 0 640 360" role="img" aria-label="初创公司现金曲线：创业初期现金一路下滑，跌入死亡之谷；找到产品市场匹配后才开始回升，许多公司在谷底就烧光现金">
<defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c5c8" stop-opacity=".2"/><stop offset="1" stop-color="#f3c5c8" stop-opacity="1"/></linearGradient></defs>
<rect x="0" y="0" width="640" height="140" fill="#dcebf3"/>
<line x1="20" y1="140" x2="620" y2="140" stroke="#8b2b3a" stroke-width="2" stroke-dasharray="6 7" opacity=".55"/>
<text x="612" y="130" fill="#77586a" font-size="14" text-anchor="end">现金 = 0</text>
<path d="M40 140 C120 150,150 260,230 280 C300 296,330 250,370 200 L410 140 Z" fill="url(#vg)"/>
<text x="250" y="210" fill="#8b2b3a" font-size="26" font-weight="900" text-anchor="middle" font-family="Noto Serif SC,serif">死亡之谷</text>
<path d="M205 271 C192 300,180 322,168 352" fill="none" stroke="#a3263a" stroke-width="3" stroke-dasharray="7 7"/>
<text x="20" y="302" fill="#a3263a" font-size="14">多数公司在谷底烧光现金</text>
<path d="M40 140 C120 150,150 260,230 280 C300 296,330 250,370 200 C420 130,470 70,620 30" fill="none" stroke="#8b2b3a" stroke-width="5" stroke-linecap="round"/>
<g fill="#e3b23c" stroke="#3a2230" stroke-width="2.5"><circle cx="40" cy="140" r="8"/><circle cx="150" cy="217" r="8"/><circle cx="262" cy="289" r="8"/><circle cx="395" cy="166" r="8"/><circle cx="525" cy="62" r="8"/></g>
<g fill="#3a2230" font-size="15" font-weight="600"><text x="48" y="168">构想</text><text x="138" y="242" text-anchor="end">打造 MVP</text><text x="274" y="318">寻找 PMF</text><text x="410" y="194">增长</text><text x="538" y="94">规模化</text></g>
<text x="620" y="352" fill="#77586a" font-size="13" text-anchor="end">时间 →</text>
</svg>`;
function setupHTML() {
  const card = (k, id, o) => `<button class="card pick${setup[k] === id ? ' on' : ''}" data-act="pick" data-k="${k}" data-v="${id}" aria-pressed="${setup[k] === id}"><b>${esc(o.n)}</b><span>${esc(o.d)}</span></button>`;
  return `<div class="band hero-band"><div class="wrap">
    ${head('第一章 · 一家公司的一生', '从零创立一家公司，<br>看你能走多远', '每一季做一个决定：做产品、找客户、融资、招人、扩张，或停下来喘口气。每个选择背后，都是一家真实公司走过的路——有的因此成为传奇，有的因此倒闭。')}
    <figure class="postcard frame">${CURVE}<figcaption>THE VALLEY OF DEATH · 大约九成的初创公司撑不过最初几年</figcaption></figure>
  </div></div>
  <div class="band setup-band"><div class="setup">
    <div><h3>公司名称</h3><input id="co-name" class="name-in" maxlength="24" placeholder="例如：星火实验室" value="${esc(setup.name)}" aria-label="公司名称"></div>
    <div><h3>你要进入哪个行业？</h3><div class="opts">${Object.keys(SIM.IND).map(k => card('ind', k, SIM.IND[k])).join('')}</div></div>
    <div><h3>你是什么背景的创始人？</h3><div class="opts">${Object.keys(SIM.BG).map(k => card('bg', k, SIM.BG[k])).join('')}</div></div>
    <div><h3>创始团队</h3><div class="opts">${Object.keys(SIM.COF).map(k => card('cof', k, SIM.COF[k])).join('')}</div></div>
    <div class="center"><button class="btn pri" data-act="start">创立公司，开始第一季</button><p class="mute small" style="margin-top:10px">每一季约需 1 分钟，最多 10 年（40 季）。进度会自动保存在这个浏览器。</p></div>
  </div></div>`;
}

/* ---------------- 模拟器：游戏中 ---------------- */
function kpi(label, val, sub, cls) { return `<div class="kpi"><small>${label}</small><strong>${val}</strong><em class="${cls || 'mute'}">${sub}</em></div>`; }
function meter(label, v, kind) {
  const c = kind === 'risk' ? (v > 50 ? 'risk' : '') : (v >= 65 ? 'hi' : v < 30 ? 'lo' : '');
  return `<div class="meter ${c}"><div><span>${label}</span><span>${Math.round(v)}</span></div><div class="tr"><b style="width:${Math.max(2, Math.min(100, v))}%"></b></div></div>`;
}
function spark(arr, key, color) {
  if (arr.length < 2) return '<p class="mute small">累积两季以上的数据后显示。</p>';
  const vals = arr.map(h => h[key]), mn = Math.min(0, ...vals), mx = Math.max(...vals, 1), W = 300, H = 90;
  const y = v => (H - (v - mn) / (mx - mn) * H).toFixed(1);
  const pts = vals.map((v, i) => `${(i / (vals.length - 1) * W).toFixed(1)},${y(v)}`).join(' ');
  const zero = mn < 0 ? `<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="#dcc0bb" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>` : '';
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:90px;display:block" aria-hidden="true">${zero}<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
}
function warnings() {
  const w = [], rw = SIM.runway(S);
  if (S.cash < 0) w.push('账上现金已经是负数！');
  else if (rw < 2) w.push(`现金只够再撑约 ${Math.max(1, Math.round(rw * 3))} 个月。`);
  if (S.energy < 25) w.push('你的精力快耗尽了，考虑休整一季。');
  if (S.nf > 1 && S.tension > 60) w.push('创始人之间关系紧张。');
  if (S.risk > 45) w.push('合规风险偏高，随时可能爆雷。');
  if (S.morale < 30) w.push('团队士气低落，有人在偷偷面试。');
  return w.length ? `<div class="warnbox"><b>危险信号</b><ul>${w.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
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
    return `<div class="event"><div class="tag"><span>${esc(when(S.q))}</span></div><h3>这一季，你要专注在什么？</h3><p class="mute small center">一季只能专注一件事。选完之后，会发生一件需要你决定的事。</p>
    <div class="focus">${SIM.FOCUS.map(f => {
      const off = f.id === 'expand' && !S.flags.launched;
      const name = f.id === 'raise' ? (R0 ? `融资：${R0.n}` : '融资') : f.n;
      return `<button class="card pick" data-act="focus" data-v="${f.id}"${off ? ' disabled aria-disabled="true" style="opacity:.45;cursor:not-allowed"' : ''}><b>${esc(name)}</b><span>${esc(off ? '产品上线后才能扩张。' : f.d)}</span></button>`;
    }).join('')}</div></div>`;
  }
  const E = SIM.getEv(S, t.ev);
  if (t.phase === 'event') {
    return `<div class="event"><div class="tag"><span>${esc(E.tag || '事件')}${t.focus ? '' : ' · 紧急'}</span></div>
    <h3>${esc(SIM.txt(S, E.title))}</h3>${t.note ? `<p class="mute small center">${esc(t.note)}</p>` : ''}${t.focus ? '' : '<p class="mute small center">紧急事件：这一季没有时间选择重点。</p>'}<p>${esc(SIM.txt(S, E.text))}</p>
    <div class="choices">${E.opts.map((o, i) => `<button class="card pick" data-act="opt" data-i="${i}"><b>${esc(o.t)}</b>${o.d ? `<span>${esc(o.d)}</span>` : ''}</button>`).join('')}</div></div>`;
  }
  const news = S.log.filter(l => l.q === S.q - 1 && l.k !== 'start' && !l.t.startsWith(t.title + '：')).reverse();
  const net = S.lastGross - S.lastBurn;
  return `<div class="event"><div class="tag"><span>${esc(when(S.q - 1))} · 结算</span></div><h3>${esc(t.title)}</h3>
    <p class="outcome">${esc(t.out)}</p>
    ${t.mx && MX[t.mx] ? `<p><span class="chip fraud">经典错误：${esc(MX[t.mx].n)}</span> <a href="#mx-${t.mx}">了解这种错误</a></p>` : ''}
    ${t.learn ? `<div class="lesson"><b>真实世界：</b>${esc(t.learn)}${t.ref && t.ref.length ? `<br><span class="small">相关公司故事：${t.ref.map(coLink).join('、')}</span>` : ''}</div>` : ''}
    ${news.length ? `<ul class="news">${news.map(n => `<li class="${n.k === 'bad' ? 'down' : n.k === 'good' ? 'up' : ''}">${esc(n.t)}</li>`).join('')}</ul>` : ''}
    <p class="small mute">本季毛利 ${SIM.fmt(S.lastGross)}，总支出 ${SIM.fmt(S.lastBurn)}，净现金流 <span class="${net >= 0 ? 'up' : 'down'}">${SIM.fmt(net)}</span></p>
    ${deltas(t.before, t.after)}
    <div class="center" style="margin-top:16px"><button class="btn pri" data-act="next">进入${esc(when(S.q))}</button></div></div>`;
}
function gameHTML() {
  const I = SIM.IND[S.ind], st = SIM.stage(S), rw = SIM.runway(S), mrr = SIM.mrr(S);
  const prev = S.hist.length > 1 ? S.hist[S.hist.length - 2] : null;
  const du = prev ? S.users - prev.users : 0;
  const R1 = S.round ? '已完成' + SIM.ROUNDS[S.round - 1].n : '尚未对外融资';
  return `<div class="band"><div class="wrap"><div class="dash"><div>
    <div class="co-head"><p class="cap" style="margin:0">${esc(I.n)} · ${when(S.q)}</p><h2>${esc(S.name)}</h2></div>
    <div class="stage-bar" aria-label="公司阶段：${esc(SIM.STAGES[st])}">${SIM.STAGES.map((n, i) => `<i class="${i < st ? 'done' : i === st ? 'now' : ''}">${esc(n)}</i>`).join('')}</div>
    ${warnings()}
    <div class="kpis">
      ${kpi('现金', money(S.cash), isFinite(rw) ? `跑道约 ${Math.max(0, Math.round(rw * 3))} 个月` : '本季现金流为正', isFinite(rw) && rw < 3 ? 'down' : 'mute')}
      ${kpi('月营收', money(mrr), `年化 ${SIM.fmt(mrr * 12)}`)}
      ${kpi(esc(I.unit), S.flags.launched ? esc(SIM.num(S.users)) : '未上线', S.flags.launched ? `上季 ${du >= 0 ? '+' : '−'}${SIM.num(Math.abs(du))}` : `MVP 进度 ${Math.round(S.mvp)}%`, du < 0 ? 'down' : 'mute')}
      ${kpi('公司估值', money(S.val), esc(R1))}
      ${kpi('你的持股', S.eq.toFixed(1) + '<u>%</u>', `账面价值 ${SIM.fmt(S.eq / 100 * S.val)}`)}
      ${kpi('团队', S.team + '<u>人</u>', `上季支出 ${SIM.fmt(S.lastBurn || 0)}`)}
    </div>
    ${phaseHTML()}
    <div class="meters" style="margin-top:22px">
      ${meter('产品市场匹配（PMF）', S.pmf)}${meter('产品质量', S.product)}${meter('品牌声誉', S.brand)}${meter('团队士气', S.morale)}${meter('你的精力', S.energy)}
      ${meter('合规风险', S.risk, 'risk')}${meter('技术债', S.debt, 'risk')}${S.nf > 1 ? meter('创始人之间的张力', S.tension, 'risk') : ''}
    </div>
  </div>
  <aside class="side">
    <div class="card"><h3>市场与控制权</h3><p>资本市场：<b class="${S.climate === 'winter' ? 'down' : S.climate === 'hot' ? 'alert' : ''}">${esc(SIM.CLIMATE[S.climate].n)}</b></p>
      <p>董事会：${SIM.control(S) ? '<b class="up">创始人掌握</b>' : `<b class="down">投资人掌握（${S.seats} 席）</b>`}</p>
      <p class="mute small" style="margin:0">创始团队合计持股 ${S.fp.toFixed(1)}%；投资人的清算优先权合计 ${SIM.fmt(S.pref)}。</p></div>
    <div class="card"><h3>现金走势</h3>${spark(S.hist, 'cash', '#8b2b3a')}<h3 style="margin-top:12px">${esc(I.unit)}走势</h3>${spark(S.hist, 'users', '#2f7a55')}</div>
    <div class="card"><h3>决策记录</h3><div class="log">${S.log.slice(0, 40).map(l => `<div class="${l.k}"><small>${when(l.q)}</small>${esc(l.t)}</div>`).join('')}</div></div>
    <button class="btn ghost" data-act="restart">放弃这家公司，重新开始</button>
  </aside></div></div></div>`;
}

/* ---------------- 模拟器：结局 ---------------- */
function endHTML() {
  const E = S.end, maxV = Math.max(...S.hist.map(h => h.val));
  const groups = {};
  S.mx.forEach(m => { (groups[m.id] = groups[m.id] || []).push(m); });
  const ids = Object.keys(groups).filter(id => MX[id]);
  const refs = S.refs.filter(id => CO[id]).slice(0, 8);
  return `<div class="band end-band"><div class="wrap fin">
    <p class="rule cap">剧终 · FIN</p>
    <p class="mute" style="margin:0">${esc(S.name)} · ${esc(SIM.IND[S.ind].n)} · 经营 ${(E.q / 4).toFixed(1)} 年</p>
    <div class="verdict">${esc(E.t)}</div><p class="lead">${esc(E.d)}</p>
    <div class="kpis">${kpi('评级', esc(E.grade), E.good ? '成功出场或存续' : '失败收场', E.good ? 'up' : 'down')}${kpi('你的最终身价', money(E.wealth), E.wealth > 0 ? '扣除清算优先权后' : '创始人一无所获')}${kpi('最高估值', money(maxV), `持股剩 ${S.eq.toFixed(1)}%`)}${kpi('犯下的错误', ids.length + '<u>种</u>', `${S.good.length} 个正确决定`)}</div>
    <div class="row c" style="margin-top:20px"><button class="btn pri" data-act="newgame">再创一次业</button><a class="btn" href="#mistakes">看致命错误百科</a></div>
  </div></div>
  <div class="band"><div class="wrap"><div class="dash"><div class="pm">
      <h2>公司解剖报告</h2>
      ${ids.length ? ids.map(id => `<div class="card"><h3>${mxLink(id)}<span class="mute small">（${groups[id].length} 次）</span></h3><ul style="margin:0;padding-left:20px">${groups[id].map(m => `<li>${when(m.q)}：${esc(m.why)}</li>`).join('')}</ul><p class="small mute" style="margin:8px 0 0">${esc(MX[id].d)}</p>${MX[id].cases.length ? `<p class="small" style="margin:6px 0 0">犯过同样错误的公司：${MX[id].cases.map(coLink).join('、')}</p>` : ''}</div>`).join('') : '<div class="card"><p style="margin:0">你几乎没有犯下经典错误。结果仍然取决于时机与运气——这也是创业的真相。</p></div>'}
      ${S.good.length ? `<div class="card"><h3 class="up">你做对的事</h3><ul style="margin:0;padding-left:20px">${S.good.map(g => `<li>${when(g.q)}：${esc(g.t)}</li>`).join('')}</ul></div>` : ''}
    </div>
    <aside class="side">
      <div class="card"><h3>现金走势</h3>${spark(S.hist, 'cash', '#8b2b3a')}<h3 style="margin-top:12px">估值走势</h3>${spark(S.hist, 'val', '#2f7a55')}</div>
      ${refs.length ? `<div class="card"><h3>延伸阅读：与你经历相似的公司</h3><div class="grid">${refs.map(id => `<a class="co" href="#story-${id}">${mono(CO[id])}<div><h3>${esc(CO[id].name)}</h3><p>${esc(FATE[CO[id].fate])}</p></div></a>`).join('')}</div></div>` : ''}
      <div class="card"><h3>完整决策记录</h3><div class="log">${S.log.map(l => `<div class="${l.k}"><small>${when(l.q)}</small>${esc(l.t)}</div>`).join('')}</div></div>
    </aside></div></div></div>`;
}
function renderSim() { $('#v-sim').innerHTML = !S ? setupHTML() : S.end ? endHTML() : gameHTML(); }

/* ---------------- 公司故事 ---------------- */
function renderStories() {
  const q = query.trim().toLowerCase();
  const list = D.companies.filter(c => (fate === 'all' || c.fate === fate) && (!q || (c.name + c.zh + c.ind + c.sum + c.founders).toLowerCase().includes(q)));
  const span = c => { const e = (c.fate === 'fall' || c.fate === 'fraud') ? (c.tl.find(x => x[1] === 'end') || [2025])[0] : 2025; return [e, e - c.y]; };
  const life = D.companies.map(c => [c, ...span(c)]).sort((a, b) => b[2] - a[2]);
  const maxL = life[0][2];
  $('#v-stories').innerHTML = `<div class="band hero-band"><div class="wrap">
    ${head('第二章 · 兴与衰', `${D.companies.length} 家公司的兴衰故事`, '从创立那一天到今天：它们怎么起步、在哪里差点死掉、做对了什么、又因为什么倒下。点进任何一家，看完整时间轴与教训。')}
    <input class="search" id="q" type="search" placeholder="搜索公司、行业或创始人" value="${esc(query)}" aria-label="搜索公司" style="margin-top:18px">
    <div class="filters" role="group" aria-label="按命运筛选">${[['all', '全部'], ['rise', FATE.rise], ['revival', FATE.revival], ['fall', FATE.fall], ['fraud', FATE.fraud]].map(([k, n]) => `<button data-act="fate" data-v="${k}" class="${fate === k ? 'on' : ''}" aria-pressed="${fate === k}">${n}（${k === 'all' ? D.companies.length : D.companies.filter(c => c.fate === k).length}）</button>`).join('')}</div>
  </div></div>
  <div class="band"><div class="wrap">
    <div class="cos">${list.map(c => `<a class="card co" href="#story-${c.id}">${mono(c)}<div><h3>${esc(c.name)}</h3><div class="row small" style="gap:6px"><span class="chip ${c.fate}">${FATE[c.fate]}</span><span class="mute">${c.y} · ${esc(c.ind)}</span></div><p>${esc(c.sum)}</p></div></a>`).join('') || '<p class="mute center">没有符合的公司。</p>'}</div>
  </div></div>
  <div class="band life-band"><div class="wrap">
    <h2 class="center">它们撑了多久？</h2><p class="mute center">从创立到今天，或到倒下的那一年。最长寿的活了一百多年，最短命的只有两年。</p>
    <div class="bars" style="margin-top:18px">${life.map(([c, e, n]) => `<a class="bar" href="#story-${c.id}" style="color:var(--plum);text-decoration:none"><span>${esc(c.name)}</span><span class="tr"><b style="width:${Math.max(1.5, n / maxL * 100)}%;background:${FATEC[c.fate]}"></b></span><span>${n} 年</span></a>`).join('')}</div>
    <p class="small mute center" style="margin-top:14px">${Object.keys(FATE).map(k => `<span style="white-space:nowrap"><span style="color:${FATEC[k]}">■</span> ${FATE[k]}</span>`).join('　')}　（倒下的公司算到破产或失去主业的那年）</p>
  </div></div>`;
}
function renderStory(id) {
  const c = CO[id];
  if (!c) { location.hash = 'stories'; return; }
  const i = D.companies.indexOf(c), prev = D.companies[(i - 1 + D.companies.length) % D.companies.length], next = D.companies[(i + 1) % D.companies.length];
  const same = D.companies.filter(x => x.fate === c.fate && x.id !== c.id).slice(0, 5);
  $('#v-story').innerHTML = `<div class="band hero-band"><div class="wrap">
    <p><a href="#stories">← 所有公司</a></p>
    <div class="st-head">${mono(c)}<p class="cap" style="margin:0">${esc(c.hq)} · 创立于 ${c.y} 年</p><h1>${esc(c.name)}${c.zh && c.zh !== c.name ? `<span class="mute" style="font-size:.5em">　${esc(c.zh)}</span>` : ''}</h1>
      <div class="row"><span class="chip ${c.fate}">${FATE[c.fate]}</span><span class="chip">${esc(c.ind)}</span></div></div>
    <p class="st-sum">${esc(c.sum)}</p>
    <p class="mute small center">创始人：${esc(c.founders)}</p>
    <div class="facts">${c.facts.map(f => `<div><small>${esc(f[0])}</small><b>${esc(f[1])}</b></div>`).join('')}</div>
  </div></div>
  <div class="band"><div class="wrap"><div class="st-body"><div>
      <h2>从创立到今天</h2>
      <div class="keys">${Object.keys(TYPE).map(k => `<span><i style="background:${TYPEC[k]}"></i>${TYPE[k]}</span>`).join('')}</div>
      <ol class="tl">${c.tl.map(e => `<li class="${e[1]}"><span class="yr">${e[0]}</span><h4>${esc(e[2])} <span class="chip">${TYPE[e[1]]}</span></h4><p>${esc(e[3])}</p></li>`).join('')}</ol>
    </div>
    <aside class="aside">
      <div class="frame"><h3>给创业者的教训</h3><ul>${c.lessons.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>
      ${c.mx.length ? `<div class="card"><h3>它犯过的经典错误</h3><p class="links" style="margin:0">${c.mx.map(m => `<a class="chip" href="#mx-${m}">${esc(MX[m] ? MX[m].n : m)}</a>`).join('')}</p></div>` : ''}
      <div class="card"><h3>同样${FATE[c.fate]}的公司</h3><p class="links" style="margin:0">${same.map(x => `<a href="#story-${x.id}">${esc(x.name)}</a>`).join('')}</p></div>
      <div class="card center"><h3>亲自试试</h3><p class="small mute">在模拟器里，你会遇到许多和 ${esc(c.name)} 一样的抉择。</p><a class="btn pri" href="#sim">开始模拟创业</a></div>
    </aside></div>
    <div class="row" style="justify-content:space-between;margin-top:28px"><a class="btn" href="#story-${prev.id}">← ${esc(prev.name)}</a><a class="btn" href="#story-${next.id}">${esc(next.name)} →</a></div>
  </div></div>`;
}

/* ---------------- 致命错误 ---------------- */
function renderMistakes(open) {
  const top = D.failStats[0][1];
  const dots = n => '<i></i>'.repeat(n) + '<i class="o"></i>'.repeat(5 - n);
  $('#v-mistakes').innerHTML = `<div class="band mx-band"><div class="wrap">
    ${head('第三章 · 死因', `会毁掉一家公司的 ${D.mistakes.length} 种错误`, '初创公司很少死于单一原因，通常是几个错误叠在一起，最后以“没钱了”的形式出现。')}
    <div class="mx-top" style="margin-top:26px">
      <div class="frame"><h3>失败初创公司自述的主因</h3><div class="bars">${D.failStats.map(([l, v]) => `<div class="bar"><span>${l}</span><span class="tr" style="background:var(--pink2)"><b style="width:${v / top * 100}%"></b></span><span>${v}%</span></div>`).join('')}</div>
        <p class="small mute" style="margin:10px 0 0">数据来源：CB Insights 2021 年整理 111 份失败初创公司复盘报告，可多选。</p></div>
      <div class="frame"><h3>新设企业还活着的比例</h3><div class="bars">${D.survival.map(([l, v]) => `<div class="bar"><span>${l}</span><span class="tr" style="background:var(--pink2)"><b style="width:${v}%;background:#7ea8c2"></b></span><span>约 ${v}%</span></div>`).join('')}</div>
        <p class="small mute" style="margin:10px 0 0">数据来源：美国劳工统计局（BLS）企业存活率，约数。</p></div>
    </div>
  </div></div>
  <div class="band"><div class="wrap"><div class="mx">${D.mistakes.map(m => `<details id="mx-${m.id}"${open === m.id ? ' open' : ''}>
    <summary><div><h3>${esc(m.n)} <span class="mute small" style="font-family:var(--cap)">${esc(m.en)}</span></h3><p>${esc(m.d)}</p></div><span class="sev" title="致命程度 ${m.sev}／5">致命度 ${dots(m.sev)}</span></summary>
    <div class="in"><div><h4>危险信号：你可能正在犯这个错</h4><ul>${m.signs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><h4>怎么预防</h4><ul>${m.fix.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><h4>真实案例</h4>${m.cases.length ? `<div class="grid">${m.cases.filter(id => CO[id]).map(id => `<a class="co" href="#story-${id}">${mono(CO[id])}<div><h3 style="font-size:16px">${esc(CO[id].name)}</h3><p>${esc(FATE[CO[id].fate])}</p></div></a>`).join('')}</div>` : '<p class="mute small">这个错误很少被写进公司史，但几乎每位创始人都经历过。</p>'}</div></div>
  </details>`).join('')}</div></div></div>`;
  if (open) { const d = document.getElementById('mx-' + open); if (d) setTimeout(() => d.scrollIntoView({ block: 'start' }), 0); }
}

/* ---------------- 创业全流程 ---------------- */
function renderJourney() {
  const j = D.journey[stageI];
  $('#v-journey').innerHTML = `<div class="band jr-band"><div class="wrap">
    ${head('第四章 · 一段旅程', '创立一家公司，会经历什么？', `从一个念头到上市或被收购，大致会经过 ${D.journey.length} 个阶段。每个阶段有不同的目标、该看的数字，以及最常让公司死掉的陷阱。`)}
    <div class="steps" role="tablist" aria-label="创业阶段">${D.journey.map((s, i) => `<button role="tab" aria-selected="${i === stageI}" class="${i === stageI ? 'on' : ''}" data-act="stage" data-i="${i}"><small>阶段 ${i + 1} · ${esc(s.t)}</small>${esc(s.n)}</button>`).join('')}</div>
    <div class="jx">
      <div class="frame wide"><p class="cap" style="margin:0">阶段 ${stageI + 1} / ${D.journey.length}</p><h2 style="margin:4px 0 6px">${esc(j.n)}</h2><p style="font-size:18px;margin:0;font-family:var(--serif)">${esc(j.goal)}</p><p class="mute small" style="margin:6px 0 0">时间：${esc(j.t)}</p></div>
      <div class="card"><h3>要做的事</h3><ul>${j.do.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="card"><h3>该看的数字</h3><ul>${j.metrics.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="card"><h3 class="down">最常见的陷阱</h3><ul>${j.traps.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${j.mx.length ? `<p class="links small" style="margin:10px 0 0">相关错误：${j.mx.map(m => `<a class="chip" href="#mx-${m}">${esc(MX[m].n)}</a>`).join('')}</p>` : ''}</div>
      <div class="card"><h3>看看别人怎么走</h3><div class="grid">${j.cases.filter(id => CO[id]).map(id => `<a class="co" href="#story-${id}">${mono(CO[id])}<div><h3 style="font-size:16px">${esc(CO[id].name)}</h3><p>${esc(CO[id].sum.slice(0, 46))}…</p></div></a>`).join('')}</div></div>
    </div>
    <div class="row" style="justify-content:space-between;margin-top:20px">${stageI > 0 ? `<button class="btn" data-act="stage" data-i="${stageI - 1}">← ${esc(D.journey[stageI - 1].n)}</button>` : '<span></span>'}${stageI < D.journey.length - 1 ? `<button class="btn pri" data-act="stage" data-i="${stageI + 1}">下一阶段：${esc(D.journey[stageI + 1].n)} →</button>` : '<a class="btn pri" href="#sim">亲自模拟一次 →</a>'}</div>
  </div></div>
  <div class="band" style="background:var(--pink2)"><div class="wrap"><div class="jx">
    <div><h2>融资阶梯</h2><p class="mute small">美国 2020 年代常见范围，约数；因行业、地区与景气差异极大。</p>
      <div class="ladder">${D.ladder.map(([n, a, w, d]) => `<div class="rung"><b>${esc(n)}</b><div class="tr"><b style="width:${w}%">${esc(a)}</b></div><p>${esc(d)}</p></div>`).join('')}</div></div>
    <div class="dil"><h2>你的持股会怎么被稀释</h2><p class="mute small">一位一开始持有 100% 的创始人，经过典型的几轮融资后（示意）。</p>
      <div class="bars">${D.dilution.map(([l, v]) => `<div class="bar"><span>${esc(l)}</span><span class="tr"><b style="width:${v}%"></b></span><span>${v}%</span></div>`).join('')}</div>
      <p class="small mute" style="margin-top:10px">持股变少不一定是坏事：公司价值变大，你那一份通常更值钱。真正要小心的是董事会控制权与清算优先权。</p></div>
  </div></div></div>
  <div class="band"><div class="wrap"><h2 class="center">创业者必懂的 ${D.glossary.length} 个名词</h2>
    <div class="gloss">${D.glossary.map(([k, v]) => `<div class="card"><h3>${esc(k)}</h3><p class="mute" style="margin:0">${esc(v)}</p></div>`).join('')}</div></div></div>`;
}

/* ---------------- 对话框 ---------------- */
function modal(html) { $('#sheet').innerHTML = html; $('#modal').hidden = false; const b = $('#sheet button'); if (b) b.focus(); }
function closeModal() { $('#modal').hidden = true; }

/* ---------------- 事件 ---------------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const a = b.dataset.act;
  if (a === 'pick') { const n = $('#co-name'); if (n) setup.name = n.value; setup[b.dataset.k] = b.dataset.v; store.set(KEY2, setup); renderSim(); }
  else if (a === 'start') { const n = $('#co-name'); setup.name = n ? n.value : ''; S = SIM.newGame(setup); save(); renderSim(); window.scrollTo(0, 0); }
  else if (a === 'focus') { SIM.chooseFocus(S, b.dataset.v); save(); renderSim(); }
  else if (a === 'opt') { SIM.choose(S, +b.dataset.i); save(); renderSim(); if (S.end) window.scrollTo(0, 0); }
  else if (a === 'next') { SIM.nextTurn(S); save(); renderSim(); }
  else if (a === 'restart') modal(`<h3>确定要放弃“${esc(S.name)}”吗？</h3><p class="mute">目前的进度会被删除，无法恢复。</p><div class="row c"><button class="btn pri" data-act="restart-yes">放弃并重新开始</button><button class="btn" data-act="close">继续经营</button></div>`);
  else if (a === 'restart-yes' || a === 'newgame') { closeModal(); S = null; save(); renderSim(); window.scrollTo(0, 0); }
  else if (a === 'close') closeModal();
  else if (a === 'fate') { fate = b.dataset.v; renderStories(); }
  else if (a === 'stage') { stageI = +b.dataset.i; renderJourney(); const t = $('.steps'); if (t) t.scrollIntoView({ block: 'nearest' }); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { query = e.target.value; const pos = e.target.selectionStart; renderStories(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); }
  if (e.target.id === 'co-name') { setup.name = e.target.value; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
window.addEventListener('hashchange', route);

function start(data) {
  data = data || {};
  S = data.S !== undefined ? data.S : store.get(KEY);
  if (S && (!S.turn || S.v !== 1)) S = null;
  setup = Object.assign(setup, data.setup || store.get(KEY2) || {});
  route();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ S, setup }));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
