/* 模拟器事件（二）：成长期与规模化 */
(function (D) {
const big = (s, k, min) => -Math.max(min || 15000, (s.lastBurn || 30000) * k);
D.events = (D.events || []).concat([
{ id: 'price', stage: [2, 4], w: 3, tag: '定价', title: '要不要涨价？',
  text: '成本上升，CFO 建议全面涨价 40%，而且“直接通知用户就好”。',
  opts: [
    { t: '一次涨 40%，下个月生效', fx: { arpuMul: 1.4, churnMul: 1.25, brand: -10, usersPct: -12 }, out: '社区炸锅了，取消订阅的人比预期多三倍。', learn: '2011 年 Netflix 把 DVD 与流媒体拆成两个方案，等于涨价约 60%，还宣布把 DVD 业务改名 Qwikster。一季内流失约 80 万订户，股价跌掉约四分之三。', ref: ['netflix'], mx: 'pricing', why: '粗暴的一次性大涨价。' },
    { t: '推出分级方案：旧用户保留原价，新方案加值', fx: { arpuMul: 1.15, churnMul: 1.02 }, out: '大部分用户自己选择升级。', learn: '定价是沟通：让用户感觉“多付钱换到更多”，而不是“被多收钱”。', good: true },
    { t: '不涨，用成长摊平成本', fx: { gmAdj: -.02 }, out: '毛利被压缩了。', learn: '不敢定价是另一种错：价格太低会吸引错的客户，也会让你养不起好团队。' }
  ] },
{ id: 'unit', stage: [2, 4], ind: ['shop', 'hw', 'fin'], w: 3, tag: '单位经济', title: '每卖一单，你都在赔钱',
  text: s => `CFO 算给你看：扣掉物流、退货、补贴与获客成本，每个${s.ind === 'hw' ? '产品' : '订单'}平均亏损 8 美元。“但规模大了就会赚”，营销长说。`,
  opts: [
    { t: '加码补贴，先抢市占再说', fx: { usersPct: 25, gmAdj: -.05, cash: -30000 }, out: '订单暴增，亏损也暴增。', learn: 'Pets.com 把 20 公斤的狗粮用低于成本的价格卖出还包邮，2000 年 2 月上市、同年 11 月就清算。如果每一单都亏，规模只会放大亏损。', ref: ['petscom'], mx: 'unit', why: '单位经济为负仍加码补贴。' },
    { t: '调整定价、设包邮门槛、砍掉亏损品类', fx: { arpuMul: 1.08, gmAdj: .05, usersPct: -6 }, out: '成长放缓了，但每一单开始赚钱。', learn: '先让单位经济为正，再放大规模。这是所有能活下来的电商共同的顺序。', good: true }
  ] },
{ id: 'jerk', stage: [2, 4], w: 2, tag: '文化', title: '业绩最好的人，正在霸凌同事',
  text: '你的顶尖业务一个人贡献 30% 营收，但已经有三位同事因为他而离职，HR 收到两份正式申诉。',
  opts: [
    { t: '调查属实后立即请他离开', fx: { usersPct: -3, morale: 14, brand: 2 }, out: '短期业绩下滑，但团队明显松了一口气。', learn: '文化是由你“容忍的最糟行为”定义的。', good: true },
    { t: '私下警告，业绩太重要了', fx: { morale: -14, risk: 8 }, out: '他收敛了两周，然后一切照旧。更多人开始投简历。', learn: '2017 年 Uber 前工程师 Susan Fowler 发文揭露职场骚扰与 HR 包庇，引发一连串调查，创始人 Travis Kalanick 同年辞去 CEO。', mx: 'culture', why: '因业绩包庇有毒员工。' }
  ] },
{ id: 'data', stage: [2, 4], ind: ['app', 'fin', 'shop'], w: 2, tag: '隐私', title: '广告商想买你的用户数据',
  text: '一家数据公司开价 30 万美元，购买“去识别化”的用户行为数据。法务说：“条款写得模糊一点应该没事。”',
  opts: [
    { t: '卖，这是纯利润', fx: { cash: 300000, risk: 22, brand: -2 }, out: '钱入账了。你不知道对方之后拿数据做了什么。', learn: '2018 年剑桥分析事件曝光：最多约 8,700 万名 Facebook 用户的数据被不当取得。Facebook 随后在 2019 年被美国联邦贸易委员会（FTC）罚款 50 亿美元。', ref: ['meta'], mx: 'legal', why: '出售用户数据。' },
    { t: '拒绝，并公开你的隐私承诺', fx: { brand: 8 }, out: '少了一笔钱，多了一个卖点。', learn: '隐私和信任是会累积的资产，也是会在一夜之间归零的资产。', good: true }
  ] },
{ id: 'books', stage: [3, 5], cond: s => s.round >= 2, w: 3, tag: '财报', title: 'CFO：“这些合约可以提前确认营收。”',
  text: '下个月就要融资了，但本季数字差了 20%。CFO 提议把明年才会履行的合约，提前确认成今年的营收。“会计准则有灰色地带。”',
  opts: [
    { t: '照做，先过这关再说', fx: s => ({ risk: 32, brand: 4, morale: -3 }), out: '数字很漂亮。你知道下一季要补的洞会更大。', learn: 'Enron 用“按市值计价”把未来数十年的预期利润当下入账，2001 年破产时，连签证会计师事务所安达信都一起倒下。瑞幸咖啡则在 2020 年承认 2019 年虚增约 22 亿人民币营收。', ref: ['enron', 'luckin'], mx: 'fraud', why: '提前确认营收、美化财报。' },
    { t: '拒绝，并如实告诉投资人', fx: { brand: -3, risk: -10 }, out: '融资延后了，但你睡得着。', learn: '造假从来不是一个大决定，而是一连串“只是这次”的小决定。', good: true }
  ] },
{ id: 'outage', stage: [3, 5], cond: s => s.debt > 40, w: 4, tag: '技术债', title: '系统大宕机 14 小时',
  text: '多年累积的技术债终于爆发。数据库崩溃，部分客户数据遗失，社交媒体上一片骂声。',
  opts: [
    { t: '冻结新功能一季，全力偿还技术债', fx: { debt: -40, product: 6, usersPct: -4, brand: -4 }, out: '成长停了一季，但系统终于稳了。', learn: '技术债就像信用卡债：借来的速度迟早要连本带利还。', good: true },
    { t: '修好表面问题，继续冲新功能', fx: { debt: 8, brand: -8, usersPct: -6 }, out: '两个月后，同样的问题又发生了。', learn: 'Friendster 曾是全球最大社交网站，但网页加载慢到难以使用，用户大量流向 MySpace。', ref: ['myspace'], mx: 'culture', why: '忽视技术债。' }
  ] },
{ id: 'whale', stage: [3, 4], ind: ['saas', 'shop', 'hw'], w: 2, tag: '客户集中', title: '最大客户占了你 45% 营收',
  text: '一家大客户持续加单，现在占了将近一半营收。他们要求独家合作，并把付款期延长到 180 天。',
  opts: [
    { t: '接受独家，全力服务这位大客户', fx: { usersPct: 15, cash: -50000, risk: 6 }, out: '营收冲高了，但你的命运从此绑在别人手上。', learn: '2013 年 GT Advanced 与 Apple 签下蓝宝石玻璃大单，Apple 最后没有采用，GT 在 2014 年 10 月申请破产保护。', mx: 'concentration', why: '营收过度集中于单一客户。' },
    { t: '婉拒独家，加速开发其他客户', fx: { pmf: 3, energy: -5 }, out: '成长慢一点，但风险分散了。', learn: '任何单一客户占营收超过 20%～30%，都该被视为公司层级的风险。', good: true }
  ] },
{ id: 'exec', stage: [3, 4], w: 2, tag: '高管', title: '要不要从大公司挖一位明星高管？',
  text: '投资人推荐一位上市公司副总来当 COO。他要求高薪、大量股权和一间独立办公室。',
  opts: [
    { t: '请他来，我们需要“大人”', fx: { cash: -150000, eq: -2, product: 3, morale: -5, flag: 'exec' }, out: '他带来了流程与纪律，也带来了大公司的习惯。', learn: '1983 年 Jobs 用“你想一辈子卖糖水，还是想改变世界？”把百事可乐总裁 John Sculley 挖来 Apple。两年后，Sculley 联合董事会把 Jobs 赶出了公司。', ref: ['apple'] },
    { t: '从内部拔擢，再找外部教练辅导', fx: { morale: 8, product: 2 }, out: '团队看到了晋升的希望。', learn: '空降高管的失败率很高，关键是文化契合，而不是简历。', good: true }
  ] },
{ id: 'intl', stage: [3, 4], w: 3, tag: '扩张', title: '董事会希望你一口气进军十个国家',
  text: '投资人说：“赢者全拿，现在不扩张，市场就被对手吃掉了。”但你的本地市场留存率还在掉。',
  opts: [
    { t: '同时进军十国', fx: s => ({ cash: big(s, 1.2, 300000), usersPct: 18, churnMul: 1.08, energy: -15, debt: 10 }), out: '十个国家的办公室同时开张，十个问题也同时爆发。', learn: 'Webvan 在证明单一城市能盈利之前，就与 Bechtel 签下约 10 亿美元的仓储建设合约、计划进军 26 个城市，2001 年破产。', ref: ['webvan'], mx: 'premature', why: '本地留存未稳就大举跨国扩张。' },
    { t: '先进一个最相似的市场，跑通再拷贝', fx: s => ({ cash: big(s, .3, 60000), usersPct: 6 }), out: '第一个海外市场花了两季才站稳，但你学到了在地化的眉角。', learn: '扩张的前提是可拷贝：你能清楚说出“为什么在这里成功”，才可能在别处成功。', good: true }
  ] },
{ id: 'doctor', stage: [1, 5], cond: s => s.energy < 38, w: 6, tag: '创始人健康', title: '医生说：“你再这样下去会出事。”',
  text: '你已经连续好几个月每天工作 16 小时，失眠、胸闷，上周在会议中差点昏倒。',
  opts: [
    { t: '休息一个月，把日常运营交给团队', fx: { energy: 35, morale: 4, product: -2 }, out: '公司没有因为你不在就倒掉，反而有人因此成长。', learn: '创始人是公司最关键的单点故障。能让自己可以“被取代”几周，代表你创建了真正的组织。', good: true },
    { t: '撑下去，现在是关键时刻', fx: { energy: -8, product: 2 }, out: '你吞了止痛药，继续开会。', learn: '“永远是关键时刻”。研究显示创业者出现忧郁、焦虑等心理健康问题的比例明显高于一般人。', mx: 'burnout', why: '忽视身体危险信号。' }
  ] },
{ id: 'winter', stage: [2, 5], cond: s => s.climate === 'winter', w: 5, tag: '资本寒冬', title: '资本寒冬：投资人要你“活到明年”',
  text: s => `市场急冻，估值腰斩。你的现金在目前烧钱速度下大约还能撑 ${isFinite(SIM.runway(s)) ? Math.max(0, SIM.runway(s)).toFixed(1) + ' 季' : '很久'}。主要投资人寄来一份 PPT，标题是“好日子结束了”。`,
  opts: [
    { t: '主动裁员 20%，把跑道拉长到两年以上', fx: { teamPct: -20, morale: -10, brand: -2 }, out: '痛苦，但你掌握了主动权。', learn: '2008 年红杉资本对旗下公司发表“R.I.P. Good Times”PPT；2020 年疫情时 Airbnb 一次裁掉约 25%（约 1,900 人），同年年底成功上市。', ref: ['airbnb'], good: true },
    { t: '不裁员，维持成长计划，相信很快就会回暖', fx: { morale: 3 }, out: '你决定赌市场会回暖。', learn: '在寒冬中维持狂热期的烧钱速度，是“现金耗尽”最直接的成因。', mx: 'cash', why: '寒冬中不调整烧钱速度。' }
  ] },
{ id: 'frothy', stage: [2, 4], cond: s => s.climate === 'hot' && s.round >= 1, w: 4, tag: '资本狂热', title: '投资人排队要塞钱给你',
  text: '市场疯了。一家大型基金开出你上一轮三倍的估值，愿意投入你要求金额的五倍，条件是“把钱全部花在成长上”。',
  opts: [
    { t: '全收，然后全速扩张', fx: s => ({ cash: Math.max(2e6, s.val * .25), eqMul: .86, mktBase: Math.max(50000, s.lastBurn * .5), team: Math.round(s.team * .5) + 2, morale: 5 }), out: '钱多到花不完。你开始在每个城市同时投放广告。', learn: 'Quibi 上线前就募了约 17.5 亿美元，2020 年 4 月上线，同年 10 月宣布关闭。钱太多会掩盖产品没人要的事实。', ref: ['quibi', 'wework'], mx: 'premature', why: '狂热期超额融资并强迫烧钱。' },
    { t: '只拿需要的量，维持纪律', fx: s => ({ cash: Math.max(5e5, s.val * .08), eqMul: .96 }), out: '你错过了一些机会，但保住了纪律。', learn: '好时机融资是对的；但募来的钱要用在已经被验证的地方。', good: true }
  ] },
{ id: 'buyco', stage: [3, 5], cond: s => s.cash > 2e6, w: 2, tag: '并购', title: '要不要收购一家正夯的初创公司？',
  text: s => `一家用户增长飞快的小公司正在出售，开价约 ${SIM.fmt(Math.max(1e6, s.cash * .5))}。`,
  opts: [
    { t: '收购，并让他们保持独立运作', fx: s => ({ roll: .5, ok: { cash: -Math.max(1e6, s.cash * .5), usersPct: 30, brand: 6 }, no: { cash: -Math.max(1e6, s.cash * .5), usersPct: 3, morale: -6 } }), okOut: '收购大成功！他们的成长带动了整个公司。', noOut: '集成失败，内核团队在对赌期结束后全数离开。', learn: 'Facebook 在 2012 年以约 10 亿美元收购 Instagram，成为史上最成功的收购之一；Yahoo 在 2013 年以 11 亿美元买下 Tumblr，2019 年据报以约 300 万美元转手。', ref: ['meta', 'yahoo'] },
    { t: '不买，自己做', fx: { product: 3, energy: -4 }, out: '你决定靠自己的团队做出类似功能。', learn: '自建通常比收购慢，但集成风险低。' }
  ] },
{ id: 'disrupt', stage: [4, 5], w: 3, tag: '颠覆', title: '一项新技术，可能让你的内核产品过时',
  text: '你的研发团队做出一个新技术原型：它比现有产品好十倍、便宜一半——但如果推出，会直接吃掉你 70% 的营收。',
  opts: [
    { t: '自我颠覆：成立独立团队全力推进', fx: s => ({ cash: big(s, .8, 200000), product: 12, pmf: 8, usersPct: -8, morale: 4 }), out: '短期营收下滑，华尔街骂你疯了。三年后，你成了新市场的龙头。', learn: 'Netflix 在 DVD 租赁最赚钱的时候，亲手推出流媒体服务。“如果我们不吃掉自己，别人会。”', ref: ['netflix'], good: true },
    { t: '把原型收进抽屉，保护现有营收', fx: { brand: -2, pmf: -6, flag: 'drawer' }, out: '这一季的财报很漂亮。', learn: '柯达工程师 Steve Sasson 在 1975 年发明了数码相机，公司担心冲击胶卷生意而未全力发展；柯达在 2012 年申请破产保护。', ref: ['kodak', 'blockbuster', 'nokia'], mx: 'disrupt', why: '为保护旧营收而压下新技术。' }
  ] },
{ id: 'regulator', stage: [3, 5], ind: ['fin', 'app', 'shop'], w: 2, tag: '监管', title: '新法规即将上路',
  text: '政府拟定新规范，要求你的行业提高资本适足、数据在地化与用户保护。遵守它要花一大笔钱。',
  opts: [
    { t: '提早投资合规，并参与公听会', fx: s => ({ cash: big(s, .3, 50000), risk: -15, brand: 4 }), out: '法规上路时，你是少数完全准备好的公司。', learn: '把合规当竞争优势：当对手被罚款或停业时，你正在接手他们的客户。', good: true },
    { t: '公开批评监管，继续照原本的方式做', fx: { risk: 18, brand: 3 }, out: '你在社交媒体上获得了很多掌声，也上了监管机构的名单。', learn: '2020 年马云公开批评金融监管后，蚂蚁集团的 IPO 被喊停，阿里巴巴随后被处以 182 亿人民币罚款。', ref: ['alibaba'], mx: 'legal', why: '与监管正面冲突。' }
  ] },
{ id: 'selfdeal', stage: [3, 5], w: 2, tag: '治理', title: '用公司的钱，租你自己的房子？',
  text: '你个人买下了几栋商办。顾问建议：“让公司向你承租，你也可以把公司名称的商标先注册在自己名下，再授权给公司。”',
  opts: [
    { t: '照做，反正公司是我的', fx: { cash: 80000, risk: 18, brand: -3 }, out: '你的个人收入增加了，董事会没有人反对——暂时。', learn: 'WeWork 2019 年的上市文档揭露：创始人 Adam Neumann 把自己持有的“We”商标以 590 万美元卖给公司，还把个人持有的大楼租给 WeWork。IPO 随即破局。', ref: ['wework'], mx: 'governance', why: '与公司进行利益冲突的关联交易。' },
    { t: '拒绝，任何关联交易都要独立董事审查', fx: { brand: 3 }, out: '你创建了一个好的先例。', learn: '公司治理不是束缚创始人，而是让投资人、员工和客户敢把未来交给你。', good: true }
  ] }
]);
})(window.DATA || (window.DATA = {}));
