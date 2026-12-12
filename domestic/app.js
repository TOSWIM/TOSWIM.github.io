'use strict';
const NETS=['xhs','dy','ks','bili','sph','dt','jd'];
const LABELS={xhs:'小红书',dy:'抖音',ks:'快手',bili:'B站',sph:'视频号',dt:'淘宝·点淘',jd:'京东·逛视频'};
const ROLES={
 xhs:{
  role:'高审美种草与搜索长尾主阵地',
  audience:'关注水上运动美学、泳衣穿搭、防雾泳镜选购及心理/认知科普的都市女性与游泳爱好者。',
  focus:'3:4 高质感竖版封面 + 痛点钩子标题 + 结构化种草正文，沉淀高收藏率笔记与个人主页专辑。',
  adapt:'定期归档至小红书「个人主页专辑」；日常维护重点为补充高热话题胶囊（#TOSWIM #高定泳衣 #防雾泳镜）、@TOSWIM官方旗舰店 及挂载小红书店铺商品卡片。',
  signal:'收藏率、搜索来源占比、进店点击率；定期清理连续30天处于底部<5%且无搜索流量的残次旧帖（须先经主理人确认）。'
 },
 dy:{
  role:'公域爆发算法池与双封面连播阵地',
  audience:'短视频泛运动人群、游泳进阶学习者及视觉创意受众。',
  focus:'前3秒黄金视觉钩子 + 40秒高密度节奏，利用「创作者合集」实现看一集连播全系列。',
  adapt:'严格落实「3:4 竖封 (1080×1440) + 4:3 横封 (1440×1080)」双封面全传；按7大主题建立抖音合集；日常挂载抖音商品橱窗链接并置顶购买指引评论。',
  signal:'5秒完播率、整体完播率、合集连播深度、橱窗商品点击；定期筛查「不适宜公开/仅自己可见」及重复视频。'
 },
 ks:{
  role:'高粘性老铁社区与剧集连播入口',
  audience:'注重实用体验、装备耐用度与直白科普讲解的运动消费人群。',
  focus:'清晰直观的 3:4 封面（960×1280 精准适配）与通俗有力的痛点标题，强化剧集归档连贯性。',
  adapt:'将同系列视频归入「快手剧集 / 合集」；日常维护话题标签与快手小店挂车，排查早期封面裁剪不当或零播放异常旧视频。',
  signal:'完播率、老铁收藏与评论互动、剧集追更率。'
 },
 bili:{
  role:'深度心智资产库与双比例封面标杆',
  audience:'喜爱硬核装备原理解析、心理学/经济学/大脑科普动画及高品质视觉创意的年轻深度用户。',
  focus:'Lv2 账号已全面解锁「官方视频合集」与「个人空间代表作置顶」，打造可长期检索的品牌知识库。',
  adapt:'每次发布必传「4:3 首页推荐封面 + 16:9 个人空间封面」；按7大主题合集完整归档84篇稿件；日常可随时无损更换双封面、优化分P与简介传送门。',
  signal:'硬币/收藏比、弹幕互动、合集订阅量与长尾搜索播放。'
 },
 sph:{
  role:'社交推荐引擎与20万+爆款放大器',
  audience:'高购买力熟龄泳者、家庭水上运动消费群体及私域转发受众（单条作品237已跑出20.9万+播放）。',
  focus:'依托社交点赞外显机制，重点推高认知科普、黑科技泳衣与六字母视觉大片的全家桶传播。',
  adapt:'保护高播放资产（如237等爆款严禁误删并优先置顶）；使用「视频号主页合集」归档系列作品；日常关联微信视频号小店商品组件。',
  signal:'好友推荐/点赞数、转发私域群次数、主页合集点击与小店转化。'
 },
 dt:{
  role:'2,724条超级内容池与淘系公域种草机',
  audience:'具备明确泳衣、泳镜、泳帽购买意图的手淘逛逛与点淘高转化消费者。',
  focus:'全矩阵体量最大（2,724条），直接打通从短视频种草到天猫/淘宝店铺加购成交的闭环。',
  adapt:'日常操作核心阵地：批量巡检并挂载最新主推商品（官旗号/游泳先生号双轨），分批诊断清理历史失效商品视频与长期零展现沉底旧帖（删前须经主理人确认）。',
  signal:'商品卡片点击率、进店加购率、点淘公域推荐流量池层级。'
 },
 jd:{
  role:'30.7万粉丝自营旗舰店公域内容阵地',
  audience:'信赖京东自营品质与极速物流的中高端游泳装备消费者。',
  focus:'依托 TOSWIM拓胜京东自营旗舰店（创作者ID: 81357），将品牌创意与硬核装备视频转化为自营店内高转化内容资产。',
  adapt:'执行「两步法」标准作业：发布时关联挂件设为 0/10 确保秒过京东公域内容审核；过审后再通过日常操作定向补挂自营核心 SKU 挂件并归入店铺频道。',
  signal:'公域过审率、自营商品挂件点击率、店内停留时长与直接成交额。'
 }
};

let DATA=null, selectedPlatform='xhs', selectedDay=null, filter='all';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,opt={})=>v?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false,...opt}).format(new Date(v)):'未知';
const names={verified:'已核验',scheduled:'排队中',due:'待复核',held:'暂缓',uncreated:'未建'};

function renderSnapshot(){
 const s=DATA.snapshot, bc=s.batchCounts;
 const datedEvidence=fmt(s.asOf,{year:'numeric'});
 $('#saved-snapshot').textContent=`截至 ${datedEvidence}，历史快照收录 ${s.workPlatformCount} 个平台的作品数量。相同作品发布到多个平台时按平台分别计数。京东按核验批次单列。`;
 $('#evidence-time').textContent=`快照截至 ${datedEvidence}（北京时间）`;
 const banner=$('#freshness');
 banner.textContent=`快照备注 · ${s.highlightNote}`;

 const stats=[
  ['六平台作品合计',s.totalBaselineWorks.toLocaleString('zh-CN'),'篇 / 条 / 稿','各平台分别计数，跨平台未去重','good-stat'],
  ['京东核验批次',s.jdVerifiedBatches,'批','采用稿件或视频编号核验',''],
  ['历史样本覆盖',bc.coverage,`/ ${bc.target}`,`${DATA.rows.length} 个作品在 ${s.platformCount} 个平台的台账记录`,'good-stat'],
  ['归档主题',s.collectionCount,'类','按内容归入对应平台的主题合集','']
 ];
 $('#stats').innerHTML=stats.map(x=>`<article class="stat ${x[4]}"><span>${esc(x[0])}</span><strong>${esc(x[1])}<small>${esc(x[2])}</small></strong><p>${esc(x[3])}</p></article>`).join('');

 $('#baseline-grid').innerHTML=DATA.accounts.map(a=>`<div class="baseline-item"><div class="plat-label"><span>${esc(a.label)}</span><span class="tag">${a.key==='jd'?'核验批次':'历史基数'}</span></div><strong>${esc(a.baselineCount.toLocaleString('zh-CN'))} <small style="font-size:12px;font-weight:400;color:var(--muted)">${esc(a.unit)}</small></strong><span>${esc(a.latestDelta)}</span></div>`).join('');

 $('#coverage-summary').textContent=`历史样本包含 ${DATA.rows.length} 个作品、${s.platformCount} 个平台，共 ${bc.verified} 条已核验记录。依据包括作品数变化、B站稿件号和内容编号。`;
 const segments=[['verified',bc.verified,'台账已核验'],['scheduled',bc.scheduled,'定时排队'],['due',bc.due,'待复核'],['held',bc.held,'暂缓'],['uncreated',bc.uncreated,'未建']];
 $('#coverage-bar').innerHTML=segments.filter(x=>x[1]).map(x=>`<span class="${x[0]}" style="flex:${x[1]}" title="${x[2]} ${x[1]}" aria-label="${x[2]} ${x[1]}"></span>`).join('');

 $('#checkpoint-counts').textContent=`历史快照 · 六平台作品合计 ${s.totalBaselineWorks.toLocaleString('zh-CN')}，京东单列 ${s.jdVerifiedBatches} 个核验批次。`;
}

function externalLink(url, label, className = '') {
  if (!/^https:\/\//i.test(url || '')) return '';
  return `<a class="${className}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
}

function recordedCount(platform) {
  return Number.isFinite(platform.count) ? `${platform.count.toLocaleString('zh-CN')} ${platform.unit}` : '见回执';
}

function receiptRows(platforms) {
  return platforms.map(platform => {
    const status = platform.status
      ? `<span class="receipt-status${platform.status.includes('审核中') ? ' pending' : ''}">${esc(platform.status)}</span>`
      : '';
    const link = externalLink(platform.workUrl, platform.workLinkLabel || '查看作品', 'platform-proof');
    return `<tr><th scope="row">${esc(platform.label)}</th><td>${esc(recordedCount(platform))}</td>
      <td>${status}${esc(platform.evidence)} ${link}</td></tr>`;
  }).join('');
}

function renderCurrentOperations() {
  const ops = DATA.currentOperations;
  $('#batch-title').textContent = ops.batch.title;
  $('#batch-date').dateTime = ops.evidenceDate;
  $('#batch-date').textContent = ops.evidenceDate;
  $('#directory-date').dateTime = ops.asOf;
  $('#directory-date').textContent = '运营口径 · ' + ops.asOf;
  $('#batch-summary').textContent = ops.batch.summary;
  $('#batch-platform-note').textContent = ops.batch.platformNote;
  $('#checkpoint-caption').textContent = `#${ops.workId} 提交后的平台记录数与作品状态`;
  const registered = ops.batch.closedWorks;
  $('#registered-works').textContent = `截至 ${ops.evidenceDate}，总台账列入 all15 批次的作品共 ${registered.length} 部：${registered.map(id => '#' + id).join('、')}。各批次包含提交、审核和待补发等不同状态。`;
  $('#batch-notes').innerHTML = (ops.recentNotes || []).map(note => `<div>
    <dt><time datetime="${esc(note.date)}">${esc(note.date)}</time> · #${esc(note.workId)}《${esc(note.title)}》</dt>
    <dd>${esc(note.detail)}</dd></div>`).join('');
  $('#checkpoint-platforms').innerHTML = receiptRows(ops.standardPlatforms);
  const previous = DATA.previousCheckpoint;
  $('#checkpoint-447').hidden = !previous;
  if (previous) {
    $('#previous-title').textContent = previous.batch.title;
    $('#previous-summary').textContent = previous.batch.summary;
    $('#previous-note').textContent = previous.batch.platformNote;
    $('#previous-platforms').innerHTML = receiptRows(previous.standardPlatforms);
  }
  $('#other-channels').innerHTML = ops.otherChannels.map(channel => `<div>
    <dt>${esc(channel.label)}</dt><dd><strong>${esc(channel.status)}</strong><p>${esc(channel.note)}</p></dd>
   </div>`).join('');
  $('#geo-platforms').innerHTML = ops.geoPlatforms.map(label => `<li>${esc(label)}</li>`).join('');
  $('.geo-pending').hidden = !ops.pausedGeo;
  if (ops.pausedGeo) {
    $('#geo-pending-title').textContent = ops.pausedGeo.label + ' · ' + ops.pausedGeo.status;
    $('#geo-pending-note').textContent = ops.pausedGeo.detail;
  }
  $('#xhs-collections').innerHTML = ops.collectionDetails.map(item => `<li>
    <small>${esc(item.key)}</small><div><strong>${externalLink(item.url, item.name, 'collection-link')}</strong><p>${esc(item.brief)}</p></div></li>`).join('');
  $('#xhs-note').textContent = '每篇笔记只归入一个主题合集。' + ops.collectionNote;
  $('#restrictions').innerHTML = ops.restrictions.map(item => `<li><strong>#${esc(item.workId)} ${esc(item.title)}</strong>　${esc(item.rule)}</li>`).join('');
  $('#baseline-source').textContent = ops.sourceLabel;
}

function renderLedgerHighlights() {
  const list = $('#recent-list');
  const rows = DATA.ledgerHighlights || [];
  if (!rows.length) {
    list.textContent = '暂无台账摘录。';
    return;
  }
  list.innerHTML = rows.map(row => `<article class="recent-row">
    <time datetime="${esc(row.asOf)}" title="${esc(row.source)}">${esc(fmt(row.asOf))}</time>
    <div><h3>#${esc(row.workId)}　${esc(row.title)}</h3><span class="record-status${row.status.includes('未通过') ? ' needs-review' : ''}">${esc(row.status)}</span>
    <p>${esc(row.detail)}</p></div>
  </article>`).join('');
}

function selectPlatform(key) {
  const platform = DATA.currentOperations.standardPlatforms.find(item => item.key === key);
  if (!platform) return;
  selectedPlatform = key;
  $('#platform-tabs').querySelectorAll('button').forEach(button => {
    const active = button.dataset.key === key;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  const panel = $('#platform-panel');
  panel.setAttribute('aria-labelledby', 'tab-' + key);
  const archived = DATA.accounts.find(item => item.key === key);
  const earlierPlan = DATA.plannedChannels.find(item => item.key === key);
  const url = platform.profileUrl || earlierPlan?.profileUrl || archived?.url;
  const profileName = platform.profileName || earlierPlan?.profileName;
  const linkLabel = platform.profileUrl || earlierPlan?.profileUrl ? '打开账号主页' : '打开平台入口';
  const roles = ROLES[key];
  let archive = '';
  if (archived && roles) {
    archive = `<details class="platform-history"><summary>11 月 1 日账号与运营记录</summary>
      <p>${esc(archived.handle)} · 当时基数 ${esc(archived.baselineCount)} ${esc(archived.unit)}。</p>
      ${platform.boundShop ? `<p><strong>12 月 10 日账号复核</strong>　内容号「${esc(profileName)}」绑定「${esc(platform.boundShop)}」。</p>` : ''}
      <p>${esc(archived.coverRule)}；${esc(archived.collectionSupport)}。</p>
      <p>${esc(roles.role)}。${esc(roles.audience)}</p><p>${esc(roles.focus)}</p><p>${esc(roles.adapt)}</p><p>${esc(roles.signal)}</p></details>`;
  } else if (earlierPlan) {
    archive = `<details class="platform-history"><summary>11 月 23 日建档计划</summary>
      <p>${esc(earlierPlan.entry)} · ${esc(earlierPlan.nextStep)}</p>
      <p>${externalLink(earlierPlan.entryUrl, '平台官方渠道资料', 'platform-proof')}</p>
      <p>${esc(earlierPlan.paidOption)} · ${esc(earlierPlan.paidNote)} ${externalLink(earlierPlan.paidSourceUrl, '官方推广资料', 'platform-proof')}</p></details>`;
  }
  panel.innerHTML = `<div><h3 class="platform-name">${esc(platform.label)}</h3>
      <p>${esc(profileName || '标准视频齐发 · all15')}</p>
      ${platform.boundShop ? `<p>绑定店铺 · ${esc(platform.boundShop)}</p>` : ''}
      ${externalLink(url, linkLabel, 'platform-account')}
      ${key === 'xhs' ? '<p><a href="#curation" class="platform-proof">查看小红书 2027 九大合集</a></p>' : ''}
    </div>
    <div><dl><div><dt>${esc(DATA.currentOperations.evidenceDate)} · #${esc(DATA.currentOperations.workId)} 平台记录数</dt><dd class="platform-count">${esc(recordedCount(platform))}</dd></div>
      <div><dt>本片回执${platform.status ? ' · ' + esc(platform.status) : ''}</dt><dd>${esc(platform.evidence)} ${externalLink(platform.workUrl, platform.workLinkLabel || '查看本期作品', 'platform-proof')}</dd></div>
      ${platform.distributionTargets?.length ? `<div><dt>企鹅号一处投稿 · 腾讯系五端同步</dt><dd>${esc(platform.distributionTargets.join('、'))}</dd></div>` : ''}
    </dl>${archive}
    </div>`;
}

function renderCurationAndCollections(){
 $('#curation-grid').innerHTML=DATA.curationWorkflows.map(w=>`<article class="curation-card">
  <div class="card-head"><span class="kicker" style="margin:0">${esc(w.phase)}</span><span class="tag ${esc(w.badgeType)}">${esc(w.badge)}</span></div>
  <h3>${esc(w.title)}</h3>
  <p>${esc(w.summary)}</p>
  <ul>${w.rules.map(rule=>`<li>${esc(rule)}</li>`).join('')}</ul>
  <div class="card-foot">执行节奏：${esc(w.cadence)}</div>
 </article>`).join('');

 $('#collection-grid').innerHTML=DATA.collections.map(c=>`<article class="collection-card">
  <div style="display:flex;justify-content:space-between;align-items:center"><span class="col-id">${esc(c.id)}</span><span class="tag good">${esc(c.priority)}</span></div>
  <h4>${esc(c.name)}</h4>
  <p>${esc(c.scope)}</p>
  <div class="col-meta"><strong>代表作品：</strong>${esc(c.examples)}<br><strong>适用载体：</strong>${esc(c.platforms)}</div>
 </article>`).join('');
}

function filterLedgerRows(rows, day, network, query) {
  const terms = query.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter(row => {
    if (day !== 'all' && row.date !== day) return false;
    const entries = network === 'all' ? Object.values(row.platforms) : [row.platforms[network]];
    const fields = [row.workId, '#' + row.workId, row.theme, row.collection,
      ...entries.flatMap(entry => entry ? [entry.note, entry.permalink] : [])];
    const searchText = fields.filter(Boolean).join(' ').normalize('NFKC').toLowerCase();
    return terms.every(term => searchText.includes(term));
  });
}

function renderCalendar() {
  const query = $('#work-search').value;
  const rows = filterLedgerRows(DATA.rows, selectedDay, filter, query);
  $('#day-tabs').querySelectorAll('[data-date]').forEach(button => {
    const selected = button.dataset.date === selectedDay;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  $('#day-content').setAttribute('role', 'tabpanel');
  $('#day-content').setAttribute('aria-labelledby', 'day-' + selectedDay);
  const dateLabel = selectedDay === 'all' ? '全部日期' : selectedDay;
  const platformLabel = filter === 'all' ? '七个平台' : LABELS[filter];
  $('#ledger-summary').textContent = `${dateLabel} · ${platformLabel} · 显示 ${rows.length} / ${DATA.rows.length} 个批次`;
  if (!rows.length) {
    $('#day-content').innerHTML = '<p class="ledger-empty">没有匹配的批次。可缩短关键词，或重置筛选查看全部记录。</p>';
    return;
  }
  $('#day-content').innerHTML=rows.map(row=>`<article class="slot">
  <div class="slot-time">#${esc(row.workId)}<small><time datetime="${esc(row.date)}" title="${esc(row.date)}">${esc(row.date.slice(5).replace('-', '/'))}</time><br>${esc(row.time)}</small></div>
  <div>
   <h4>${esc(row.theme)} <small>归入合集：${esc(row.collection)}</small></h4>
   <p class="row-source">片库与制作线：<a href="#sources">${esc(row.sourceLabel)}</a></p>
   <div class="network-states">${NETS.filter(n=>filter==='all'||n===filter).map(n=>{
    const p=row.platforms[n], s=p?.state??'uncreated', label=`${LABELS[n]} · ${p?.note||names[s]}`;
    let deep=false;try{const u=new URL(p?.permalink||'');deep=n==='bili'&&u.hostname==='www.bilibili.com'&&/^\/video\/BV[0-9A-Za-z]+\/?$/.test(u.pathname);}catch{}
    return p?.permalink&&deep?`<a class="state state-${s}" href="${esc(p.permalink)}" target="_blank" rel="noopener noreferrer" title="打开该作品原帖">${esc(label)} ↗</a>`:`<span class="state state-${s}" title="该平台暂未登记作品原帖直链，以总台账基数核验为准">${esc(label)}</span>`;
   }).join('')}</div>
  </div>
 </article>`).join('');
}

function renderMirrorsAndUpdates(){
 if(Array.isArray(DATA.mirrors)){
  $('#mirror-grid').innerHTML=DATA.mirrors.map(m=>`<article class="mirror-card">
   <div style="display:flex;justify-content:space-between;align-items:center"><span class="kicker" style="margin:0">${esc(m.role)}</span><span class="tag good">${esc(m.status)}</span></div>
   <h3>${esc(m.name)}</h3>
   <p>${esc(m.note)}</p>
   <a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.url)} ↗</a>
  </article>`).join('');
 }
 $('#update-list').innerHTML=DATA.updates.slice().reverse().slice(0,8).map(u=>`<article class="update-entry"><time>${esc(u.date)}<br>${esc(u.version)}</time><div><strong>${esc(u.title)}</strong><p>${esc(u.detail)}</p></div></article>`).join('');
 $('#version').textContent=`版本 ${DATA.contentVersion}`;
}

function initTabs(){
 const directory = DATA.currentOperations.standardPlatforms;
 $('#platform-tabs').innerHTML = directory.map(({key, label}) => `<button type="button" class="platform-tab" id="tab-${esc(key)}" role="tab" aria-selected="${key === selectedPlatform}" aria-controls="platform-panel" tabindex="${key === selectedPlatform ? 0 : -1}" data-key="${esc(key)}">${esc(label)}</button>`).join('');
 $('#platform-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-key]');if(b)selectPlatform(b.dataset.key);});
 $('#platform-tabs').addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
  e.preventDefault();
  const index = directory.findIndex(platform => platform.key === selectedPlatform);
  const count = directory.length;
  const next = {Home: 0, End: count - 1, ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count};
  const key = directory[next[e.key]].key;
  selectPlatform(key);
  $('#tab-'+key).focus();
 });
}

function initLedger() {
  const dateTabs = $('#day-tabs');
  const search = $('#work-search');
  const platforms = $('#platform-filter');
  const dates = [...new Set(DATA.rows.map(row => row.date))].sort().reverse();
  selectedDay = 'all';
  dateTabs.innerHTML = ['all', ...dates].map(date => {
    const label = date === 'all' ? '全部日期' : date.slice(5).replace('-', ' / ');
    return `<button type="button" class="day-tab" id="day-${esc(date)}" data-date="${esc(date)}" role="tab" aria-controls="day-content"><strong>${esc(label)}</strong></button>`;
  }).join('');
  platforms.insertAdjacentHTML('beforeend', NETS.map(key => `<option value="${key}">${LABELS[key]}</option>`).join(''));
  platforms.addEventListener('change', () => {
    filter = platforms.value;
    renderCalendar();
  });
  let hadQuery = false;
  search.addEventListener('input', () => {
    const hasQuery = Boolean(search.value.trim());
    if (hasQuery && !hadQuery) selectedDay = 'all';
    hadQuery = hasQuery;
    renderCalendar();
  });
  $('#ledger-reset').addEventListener('click', () => {
    search.value = '';
    hadQuery = false;
    platforms.value = filter = 'all';
    selectedDay = 'all';
    renderCalendar();
    search.focus();
  });
  dateTabs.addEventListener('click', event => {
    const tab = event.target.closest('[data-date]');
    if (!tab) return;
    selectedDay = tab.dataset.date;
    renderCalendar();
  });
  dateTabs.addEventListener('keydown', event => {
    const tabs = [...dateTabs.querySelectorAll('[data-date]')];
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const tab = tabs[next];
    selectedDay = tab.dataset.date;
    renderCalendar();
    tab.focus();
  });
}

async function renderSources(){
 try{
  const res=await fetch('sources.json',{cache:'no-cache'});
  if(!res.ok)throw new Error('Source catalog unavailable');
  const catalog=await res.json();
  const states={candidate:'候选登记',registered:'已登记',paused:'暂停'};
  const groups=[
   {role:'library',title:'唯一权威片库',description:'正式成品、多比例封面、统一准入与版本身份在这里汇合。'},
   {role:'production-line',title:'四条供片制作线',description:'各制作线统一入库，供国内与海外平台按各自规格选用。'},
   {role:'discovery',title:'发现、预览与总台账协同入口',description:'用于在线审片预览与跨智能体台账交接，不重复计算独立作品数。'}
  ];
  const libraryCount=catalog.items.filter(x=>x.role==='library').length, lineCount=catalog.items.filter(x=>x.role==='production-line').length;
  $('#source-count').textContent=`${libraryCount}个权威片库 · ${lineCount}条制作线`;
  const card=s=>`<article class="source-card"><div class="source-card-tags"><span class="tag ${s.status==='registered'?'good':s.status==='paused'?'warning':'proposed'}">${esc(states[s.status]??'状态待核')}</span><span class="micro">${esc(s.priority)}</span></div><p class="kicker">${esc(s.type)}</p><h3>${esc(s.name)}</h3><p>${esc(s.provides)}</p><dl><div><dt>承接与归档方式</dt><dd>${esc(s.intake)}</dd></div><div><dt>使用范围与现行规范</dt><dd>${esc(s.scopeNote)}</dd></div></dl>${s.url&&/^https:\/\//.test(s.url)?`<a class="source-entry" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.entryLabel)} ↗</a>`:`<span class="source-entry internal-entry">${esc(s.entryLabel)}</span>`}</article>`;
  $('#source-cards').innerHTML=groups.map(g=>`<section class="source-group" data-role="${g.role}" aria-label="${g.title}"><div class="source-group-heading"><h3>${g.title}</h3><p>${g.description}</p></div><div class="source-grid">${catalog.items.filter(s=>s.role===g.role).map(card).join('')}</div></section>`).join('');
  $('#source-expansion-title').textContent=catalog.expansion.title;
  $('#source-expansion-copy').textContent=catalog.expansion.description;
  $('#source-expansion-examples').textContent=catalog.expansion.candidateExamples;
  $('#sources-updated').textContent=`片库与整理策略说明更新于：${catalog.updatedOn}。`;
 }catch(err){
  $('#source-cards').textContent='来源清单暂未加载成功，请稍后刷新。';
  console.error(err);
 }
}

async function start(){
 try{
  const res=await fetch('data.json',{cache:'no-cache'});
  if(!res.ok)throw new Error('快照暂不可用');
  DATA=await res.json();
  renderCurrentOperations();
  renderLedgerHighlights();
  initTabs();
  initLedger();
  renderSnapshot();
  selectPlatform(selectedPlatform);
  renderCurationAndCollections();
  renderCalendar();
  renderMirrorsAndUpdates();
 }catch(err){
  $('#freshness').classList.add('attention');
  $('#freshness').textContent='执行快照加载异常，请检查 data.json。方案正文仍可直接阅读。';
  console.error(err);
 }
}

let savedTheme=null;try{savedTheme=localStorage.getItem('founder-ops-theme');}catch{}
if(['light','dark'].includes(savedTheme))document.documentElement.dataset.theme=savedTheme;
$('#theme-toggle').setAttribute('aria-label',document.documentElement.dataset.theme==='dark'?'切换浅色外观':'切换深色外观');
$('#theme-toggle').addEventListener('click',()=>{
 const dark=document.documentElement.dataset.theme!=='dark';
 document.documentElement.dataset.theme=dark?'dark':'light';
 try{localStorage.setItem('founder-ops-theme',dark?'dark':'light');}catch{}
 $('#theme-toggle').setAttribute('aria-label',dark?'切换浅色外观':'切换深色外观');
});
$('#print-plan').addEventListener('click',()=>window.print());
start();
renderSources();
