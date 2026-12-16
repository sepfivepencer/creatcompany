/* 模拟器事件（三）：成熟期、行业专属与各阶段通用 */
(function (D) {
const big = (s, k, min) => -Math.max(min || 15000, (s.lastBurn || 30000) * k);
D.events = (D.events || []).concat([
{ id: 'diversify', stage: [4, 5], w: 3, tag: '多元化', title: '要不要跨足完全不同的新事业？',
  text: '公司赚钱了。高管们提案进军主题乐园、服饰、电子游戏和教育——“品牌的力量可以延伸到任何地方”。',
  opts: [
    { t: '全部都做，打造生活风格帝国', fx: s => ({ cash: big(s, 1, 400000), pmf: -10, product: -6, brand: 2, energy: -10 }), out: '十个新事业，十种你不懂的生意。内核产品开始被冷落。', learn: '乐高在 1990 年代末大举投入主题乐园、服饰、电子游戏与电视节目，到 2003 年亏损严重、濒临破产。新 CEO Knudstorp 砍掉大量产品线、回归积木本业，才救活公司。', ref: ['lego'], mx: 'diversify', why: '盲目多元化，偏离内核。' },
    { t: '只做与内核能力相关的一两项', fx: s => ({ cash: big(s, .3, 100000), usersPct: 5 }), out: '新事业规模不大，但和本业互相强化。', learn: '好的延伸是“相邻”的：Amazon 从卖书延伸到卖一切，再把自己用的云端基础设施卖给别人（AWS）。', ref: ['amazon'], good: true }
  ] },
{ id: 'lbo', stage: [4, 5], w: 2, tag: '财务杠杆', title: '银行愿意借你一大笔钱',
  text: '利率很低，银行愿意贷款给你回购股份、加速收购。顾问说：“用别人的钱放大报酬，这叫财务工程。”',
  opts: [
    { t: '大举借贷，杠杆拉满', fx: s => ({ cash: Math.max(1e6, s.val * .15), risk: 10, flag: 'levered', brand: 2 }), out: '账上一下子多了很多钱，每年的利息也多了很多。', learn: '2005 年 KKR、贝恩资本与 Vornado 以约 66 亿美元杠杆收购玩具反斗城，公司从此每年要付约 4 亿美元利息，无力投资电商与门店，2017 年申请破产、2018 年关闭美国门店。', ref: ['toysrus', 'lehman'], mx: 'leverage', why: '过度举债。' },
    { t: '婉拒，维持低负债', fx: { brand: 1 }, out: '你错过了一些收购机会，但睡得很安稳。', learn: '负债在顺风时放大盈利，在逆风时放大死亡。雷曼兄弟倒闭前的杠杆高达约 30 倍。', ref: ['lehman'], good: true }
  ] },
{ id: 'bank', stage: [3, 5], cond: s => s.cash > 1e6, w: 3, tag: '资金管理', title: '账上几百万美元，要放在哪里？',
  text: '一家专做初创公司生意的银行提供高利率，条件是你所有存款都放在他们那里。CFO 说：“大家都这样。”',
  opts: [
    { t: '全部放在这一家，利息多赚一点', fx: { cash: 30000, flag: 'onebank' }, out: '每个月多了不少利息收入。', learn: '硅谷银行在 2023 年 3 月爆发挤兑，一天内被提领约 420 亿美元而倒闭。大量初创公司的薪水钱卡在里面，流媒体平台 Roku 就有约 4.87 亿美元存在 SVB。', ref: ['svb'], mx: 'concentration', why: '把全部现金放在单一银行。' },
    { t: '分散到多家银行与短期国库券', fx: { cash: 8000 }, out: '利息少一点，风险小很多。', learn: '公司的现金管理第一原则是“保本与可动用”，不是收益率。', good: true }
  ] },
{ id: 'bankrun', stage: [3, 5], cond: s => s.flags.onebank, w: 6, tag: '黑天鹅', title: '你的往来银行倒了',
  text: '周五早上，你的银行被监管机构接管。公司所有存款被冻结，下周一要发薪水。',
  opts: [
    { t: '连夜向投资人和员工说明，等待监管处理', fx: s => ({ roll: .65, ok: { morale: -4, energy: -10, unflag: 'onebank' }, no: { cash: -s.cash * .35, morale: -15, energy: -12, unflag: 'onebank' } }), okOut: '周日晚上，政府宣布全额保障存款。你逃过一劫。', noOut: '存款保障只涵盖一部分，公司损失了三分之一现金。', learn: '2023 年 SVB 倒闭后两天，美国监管机构宣布全额保障存款——但不是每一次危机都会有人出手。', ref: ['svb'] }
  ] },
{ id: 'bureau', stage: [5, 5], w: 3, tag: '大企业病', title: '公司变慢了',
  text: '部门之间互相扯后腿，绩效考核强迫排名，新点子要经过七层签核。最优秀的工程师开始离开去创业。',
  opts: [
    { t: '废除强迫排名，打掉部门墙，重塑文化', fx: { morale: 15, product: 6, pmf: 4, energy: -8 }, out: '花了两年，公司重新找回了速度。', learn: 'Microsoft 在 Ballmer 时代的“强迫排名”被认为造成内斗；2014 年 Satya Nadella 接任后推动“成长型思维”与云端转型，市值从约 3,000 亿美元成长到超过 3 万亿美元。', ref: ['microsoft'], good: true },
    { t: '维持现状，流程就是质量保证', fx: { morale: -8, pmf: -5 }, out: '一切井然有序，也一切都慢了下来。', learn: '大公司的死亡通常不是突然发生，而是慢慢失去造新东西的能力。', mx: 'culture', why: '放任大企业病。' }
  ] },
{ id: 'dual', stage: [4, 5], cond: s => !s.flags.dual, w: 2, tag: '公司治理', title: '要不要设计“双层股权”？',
  text: '律师建议在上市前设立 A／B 股：你的每股拥有 10 票投票权，让你即使持股不多也能控制公司。',
  opts: [
    { t: '设立双层股权，确保长期控制权', fx: { flag: 'dual', brand: -2 }, out: '你锁住了控制权。部分机构投资人表示不满。', learn: 'Google、Facebook 都采用双层股权，让创始人能做长期决策；但同一套设计，也让 WeWork 的 Neumann 几乎不受任何制衡。', ref: ['meta', 'wework'] },
    { t: '维持同股同权，接受董事会监督', fx: { brand: 4, risk: -5 }, out: '投资人很欣赏你的透明。', learn: '控制权与监督的平衡没有标准答案，但没有制衡的权力最容易出事。', good: true }
  ] },
{ id: 'bigbet', stage: [4, 5], w: 3, tag: '豪赌', title: '要不要 All-in 一个全新产品？',
  text: '你的团队提出一个大胆的新产品构想，需要投入公司一半现金。如果成功，它会成为公司未来十年的引擎。',
  opts: [
    { t: 'All-in，赌上公司', fx: s => ({ roll: .42, ok: { cash: -s.cash * .5, usersPct: 60, product: 15, brand: 12 }, no: { cash: -s.cash * .5, brand: -8, morale: -10 } }), okOut: '新产品大获成功，公司进入全新的增长曲线。', noOut: '新产品惨败，库存堆满仓库。', learn: 'Apple 在 2007 年押上 iPhone，改写了整个行业；Amazon 在 2014 年推出 Fire Phone，同年就确认约 1.7 亿美元的相关损失。同样是豪赌，结果天差地远。', ref: ['apple', 'amazon'] },
    { t: '先用小团队做原型，验证后再加码', fx: s => ({ cash: big(s, .2, 50000), product: 4, pmf: 3 }), out: '原型反应不错，你决定分阶段投入。', learn: '把大赌注拆成一连串小赌注，是大公司持续创新的秘诀。', good: true }
  ] },
{ id: 'ai', stage: [2, 5], w: 3, tag: '技术浪潮', title: '人人都在谈 AI，你呢？',
  text: '投资人每次开会都问：“你们的 AI 策略是什么？”营销部想在官网写上“AI 驱动”，但产品里其实没有任何 AI。',
  opts: [
    { t: '投入研发，把 AI 真正集成进内核流程', fx: s => ({ cash: big(s, .3, 40000), product: 8, pmf: 5 }), out: '花了两季，产品真的变聪明了。', learn: '技术浪潮的赢家不是喊得最大声的，而是真正用它解决客户问题的。', good: true },
    { t: '先在官网写“AI 驱动”，之后再补', fx: { brand: 6, risk: 14 }, out: '询问度上升了，客户开始问一些你答不出来的问题。', learn: '美国证券交易委员会在 2024 年 3 月首度以“AI 漂白”（AI washing）为由，处罚两家夸大使用 AI 的投资顾问公司。', mx: 'hype', why: '夸大宣称使用 AI。' }
  ] },
{ id: 'hell', stage: [2, 4], ind: ['hw'], w: 4, tag: '量产', title: '量产地狱',
  text: '订单排到一年后，但工厂每周只能生产目标的十分之一。自动化产线一直出错。',
  opts: [
    { t: '承认过度自动化，加开人工产线', fx: s => ({ cash: big(s, .4, 80000), usersPct: 25, energy: -12, brand: 3 }), out: '你在停车场搭了一座大帐篷，里面是一条全新的手工组装线。产量终于上来了。', learn: '2018 年 Tesla Model 3 陷入“量产地狱”，Musk 承认“过度自动化是个错误”，并在工厂外搭起帐篷产线。', ref: ['tesla'], good: true },
    { t: '对外宣布一切顺利，延后出货日期', fx: { risk: 12, brand: -10, usersPct: -8 }, out: '预购客户开始大量退款。', learn: '对市场隐瞒产能问题，代价是信任。', mx: 'hype', why: '隐瞒量产问题、过度承诺。' }
  ] },
{ id: 'logistics', stage: [3, 4], ind: ['shop'], w: 3, tag: '物流', title: '自建物流，还是外包？',
  text: '物流成本吃掉了大部分毛利。COO 想自建仓储与车队，需要一大笔钱。',
  opts: [
    { t: '依订单密度逐步自建，先从最大城市开始', fx: s => ({ cash: big(s, .5, 100000), gmAdj: .04, brand: 3 }), out: '第一座仓库上线后，配送时间缩短一半。', learn: 'Amazon 花了二十年、随订单量逐步创建物流网；Webvan 则在需求出现前就砸下巨资盖自动化仓库。', ref: ['amazon', 'webvan'], good: true },
    { t: '一次在全国盖十座自动化仓库', fx: s => ({ cash: big(s, 2, 500000), gmAdj: .03, debt: 8 }), out: '仓库很先进，可惜大部分时间是空的。', learn: '固定成本先行、需求还没跟上，是过早扩张最昂贵的版本。', ref: ['webvan'], mx: 'premature', why: '需求未到就大举建设基础设施。' }
  ] },
{ id: 'custody', stage: [2, 5], ind: ['fin'], w: 4, tag: '客户资金', title: '账上躺着大量客户的钱……',
  text: '你的平台保管了大量用户资金。关联公司的交易部门说：“这些钱放着也是放着，借我们去投资，赚了大家分。”',
  opts: [
    { t: '“借”一部分出去，很快就会还回来', fx: s => ({ cash: Math.max(300000, s.cash * .3), risk: 45, brand: 2 }), out: '第一个月就赚了一大笔。没有人发现。', learn: 'FTX 把客户存款挪给关联公司 Alameda Research 使用。2022 年 11 月挤兑爆发，约 80 亿美元缺口曝光，创始人 Sam Bankman-Fried 后来被判刑 25 年。', ref: ['ftx'], mx: 'fraud', why: '挪用客户资金。' },
    { t: '严格隔离客户资产，定期公开第三方审计', fx: { brand: 8, risk: -15, cash: -30000 }, out: '多了一笔审计费用，也多了用户的信任。', learn: '金融业的第一条规则：客户的钱不是你的钱。', good: true }
  ] },
{ id: 'spam', stage: [2, 3], ind: ['app'], w: 3, tag: '增长黑客', title: '一个“灰色”成长技巧',
  text: '成长团队发现：如果缺省让 App 自动寄邀请信给用户通信录里的每一个人，注册数可以翻倍。',
  opts: [
    { t: '缺省打开，选项藏深一点', fx: { usersPct: 25, brand: -8, risk: 12 }, out: '注册数暴增，客服邮箱也被骂翻了。', learn: 'LinkedIn 因“添加人脉”功能反复寄送邀请信遭集体诉讼，2015 年同意支付 1,300 万美元和解。', mx: 'legal', why: '用骚扰式手法换成长。' },
    { t: '改做双向奖励的推荐计划', fx: { usersPct: 10, brand: 4 }, out: '用户开始主动分享，因为双方都有好处。', learn: 'Dropbox 的推荐计划让邀请人与被邀请人都获得额外空间，用户数在约 15 个月内从 10 万成长到 400 万。', good: true }
  ] },
{ id: 'layoff', stage: [3, 5], cond: s => s.team > 25, w: 2, tag: '裁员', title: '必须裁员 15%，要怎么做？',
  text: '成长不如预期，董事会要求降低成本。你得决定怎么通知被裁的同事。',
  opts: [
    { t: '一场三分钟的在线会议，一次通知', fx: { teamPct: -15, morale: -22, brand: -10 }, out: '视频被录下来传上网，标题是“史上最冷血裁员”。', learn: '2021 年 12 月，房贷初创公司 Better.com CEO 通过一场 Zoom 视频一次裁掉约 900 人，引发全球挞伐，他随后暂时离职。', mx: 'culture', why: '冷血粗暴的裁员方式。' },
    { t: '亲自说明原因、给足遣散与转职协助', fx: { teamPct: -15, morale: -6, cash: -60000, brand: 3 }, out: '有人含泪离开，但多数人说会推荐朋友来应征。', learn: '2020 年 Airbnb 裁员约 1,900 人时，Brian Chesky 的公开信、优于法定的遣散与转职协助，至今仍被视为裁员的典范。', ref: ['airbnb'], good: true }
  ] },
{ id: 'patent', stage: [3, 5], w: 2, tag: '专利', title: '你被告侵犯专利',
  text: '一家大公司指控你侵犯了它的多项专利，要求禁止你的产品进口销售。',
  opts: [
    { t: '谈判和解，支付授权金', fx: s => ({ cash: big(s, .4, 60000), risk: -5 }), out: '你付了一笔钱，换来产品继续卖。', learn: 'HTC 与 Apple 在 2012 年 11 月以和解加授权结束专利战。但两年多的诉讼已严重拖累 HTC 在美国的品牌与出货。', ref: ['htc'], good: true },
    { t: '打到底，捍卫尊严', fx: s => ({ roll: .35, ok: { brand: 8, cash: big(s, .3, 50000) }, no: { cash: big(s, .8, 150000), usersPct: -12, brand: -6 } }), okOut: '法院判你胜诉！', noOut: '你败诉了，部分产品被禁售。', learn: '专利战往往拚的是现金耐力，而不是谁对谁错。' }
  ] },
{ id: 'succession', stage: [5, 5], w: 2, tag: '接班', title: '如果明天你不在了，公司会怎样？',
  text: '董事会第一次正式问你：“接班计划是什么？”',
  opts: [
    { t: '培养接班人，逐步交出日常运营', fx: { energy: 20, morale: 6, brand: 3 }, out: '你开始把舞台让给下一代管理者。', learn: 'Steve Jobs 在 2011 年把 CEO 交给 Tim Cook。Cook 接手后，Apple 市值从约 3,500 亿美元成长到超过 3 万亿美元。', ref: ['apple'], good: true },
    { t: '我还年轻，以后再说', fx: { risk: 4 }, out: '董事会没有再追问。', learn: '“创始人＝公司”是一种隐形风险。星巴克在 Schultz 交棒后陷入困境，他在 2008 年不得不重返 CEO 位置。', ref: ['starbucks'] }
  ] },
{ id: 'hype', stage: [1, 3], w: 2, tag: '承诺', title: '投资人问：“产品真的能做到你 PPT 上说的吗？”',
  text: '你的路演 PPT 承诺了一个惊人的功能，但技术上只做到了 20%。下周就是大客户的现场展示。',
  opts: [
    { t: '展示时用预录的结果“模拟”一下', fx: { brand: 8, risk: 26, cash: 50000 }, out: '展示非常成功。客户签了合约。你知道真正的产品还差很远。', learn: 'Theranos 宣称一滴血就能做数百项检测，实际上大部分检测都偷偷用传统仪器完成。估值一度高达 90 亿美元，创始人 Elizabeth Holmes 最后被判刑超过 11 年。', ref: ['theranos'], mx: 'fraud', why: '用造假的展示欺骗客户与投资人。' },
    { t: '诚实展示目前能做到的，并说明路线图', fx: { brand: -2, pmf: 4 }, out: '客户有点失望，但说：“谢谢你没有唬我。”', learn: '“假装成功直到成功”（Fake it till you make it）在软件或许还能补救，在医疗、金融和安全行业则可能害死人。', good: true }
  ] },
{ id: 'mission', stage: [2, 5], w: 1, tag: '文化', title: '员工问：“我们到底为什么存在？”',
  text: '公司长大了，新人越来越多。在全员大会上，一位新进工程师问你公司的使命是什么，你突然答不太出来。',
  opts: [
    { t: '花一季和团队重新定义使命与价值观', fx: { morale: 12, energy: -5, brand: 3 }, out: '你们写下了五条价值观，每一条都附上“我们会为了它放弃什么”。', learn: '好的价值观是会让你付出代价的取舍，而不是挂在墙上的口号。', good: true },
    { t: '先冲业绩，文化以后再说', fx: { morale: -5 }, out: '大家回去工作了。', learn: '文化不会因为你不管就消失，它只会自己长成你不想要的样子。' }
  ] }
]);
})(window.DATA || (window.DATA = {}));
