'use strict';
const NETS=['x','instagram','facebook','youtube','pinterest','tiktok'];
let PLATFORM_KEYS=[...NETS,'reddit'];
const LABELS={x:'X',instagram:'Instagram',facebook:'Facebook',youtube:'YouTube',pinterest:'Pinterest',tiktok:'TikTok',reddit:'Reddit'};
const ROLES={
 x:{role:'观点与选题的试验场',audience:'海外华人为主；其中关注品牌、产品和设计判断的读者，是待检验的细分受众假设。',focus:'短观点、清晰问题、简洁的创意视频说明。以X为共同选题基准。',adapt:'开头直接提出观察或问题，保留准确限定；英文短正文与可核验视频对应。',signal:'公开帖Views、回复、转发、收藏；服务商曝光另列。'},
 instagram:{role:'可辨识的视觉名片',audience:'海外华人为主；可能对设计、泳具与水边生活感兴趣的视觉内容读者。',focus:'连贯的Reels表达、同作封面与清楚的品牌辨识。',adapt:'画面吸引注意，英文正文补足故事与事实边界；封面按实际可用入口保存核对。',signal:'视频观看、触达、收藏、分享；不把三秒观看率当完播。'},
 facebook:{role:'完整故事与讨论承接',audience:'海外华人为主；愿意阅读完整叙述、围绕品牌和生活场景交流的潜在读者。',focus:'让动画、产品或主理人观察有完整上下文。',adapt:'保留完整英文叙述与必要限定，以正常原帖页核对主页作者和视频。',signal:'视频观看、有效互动与触达；未支持的字段保留未知。'},
 youtube:{role:'逐步积累的视频资产库',audience:'海外华人为主；通过Shorts发现品牌，并愿意进一步了解作品的人。',focus:'可检索的英文标题、清楚的作品说明、连续的主题资产。',adapt:'Shorts标题与说明分别校对，原片与配乐按适用范围保留。',signal:'公开观看与服务商指标分列；engaged、APV、订阅等未见就留空。'},
 pinterest:{role:'面向发现与收藏的长尾入口',audience:'海外华人为主；寻找视觉灵感、设计参考和水边生活点子的人。',focus:'主题图板、清晰英文标题与可理解的视频Pin。',adapt:'以平台标题和描述表达主题；使用经授权的同作品封面或逐片选帧。',signal:'曝光、MRC视频观看、收藏、Pin点击及出站点击，各自保留定义。'},
 tiktok:{role:'动态创意的发现入口',audience:'海外华人为主；通过短视频节奏与鲜明创意首次认识品牌的潜在读者。',focus:'让已有创意原片在正常原生路径中稳定执行。',adapt:'使用已有授权原片、英文正文与同作封面；必要品牌和平台披露按事实处理。',signal:'Studio累计视频观看、赞和评论；不等同公开或独立观看。'}
};
ROLES.reddit={role:'泳者问题与产品讨论的交流阵地',audience:'关注游泳、泳具与水边生活的英文社区读者；具体社区与受众适配仍需用实际交流检验。',focus:'从真实问题出发，分享装备观察、产品思考和有依据的经验；优先把一个问题说清楚。',adapt:'个人主页承载主理人笔记；进入社区前核对版规、账号门槛、推广与 AI 内容要求，说明与 TOSWIM 的关系。',signal:'帖子与评论的永久链接、可获得的原生浏览、实质性回复及可行动反馈；karma 单独记录。'};
let PLATFORM_CONFIG=null;
let DATA=null, selectedPlatform='x', selectedDay=null, filter='all';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,opt={})=>v?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false,...opt}).format(new Date(v)):'未知';
const currentDate=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const stateOf=p=>{if(!p)return 'unknown';if(['verified','held','selected','unassigned','unknown'].includes(p.state))return p.state;if(p.state==='uncreated')return 'unassigned';if(p.state==='scheduled')return p.scheduledAt&&new Date(p.scheduledAt)<=new Date()?'due':'scheduled';return 'unknown';};
const names={verified:'已验',scheduled:'已接受',due:'到点待核',held:'暂停',uncreated:'待选',unassigned:'待选',selected:'已选待预约',unknown:'台账待核'};

/* Saved monthly source state; browser time never creates a public proof. */
let selectedMonthDate=null,selectedWeek=null;
const currentWeekView=()=>DATA?.monthlyPlan?.weeks?.find(w=>w.week===selectedWeek)??DATA?.monthlyPlan?.currentWeek??null;
const currentRows=()=>currentWeekView()?.rows??DATA?.rows??[];
const currentWeekName=()=>currentWeekView()?.week??DATA?.snapshot?.week??'';
const monthWeekday=d=>new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',weekday:'short'}).format(new Date(d+'T12:00:00+08:00'));
function monthStateCountsLabel(c){return '已接受 '+c.accepted+'/'+c.target+' · 已验 '+c.public;}
function renderMonthDetail(){
 const plan=DATA?.monthlyPlan;if(!plan)return;
 const day=plan.days.find(d=>d.date===selectedMonthDate)??plan.days[0];
 if(!day)return;selectedMonthDate=day.date;
 $('#month-detail-title').textContent=day.date+' · '+monthWeekday(day.date)+(day.exception?' · 第三档21:00':'');
 $('#month-day-detail').setAttribute('aria-labelledby','month-day-'+day.date);
 $('#month-detail-counts').textContent='已选 '+day.counts.selected+'/'+day.counts.target+' · '+monthStateCountsLabel(day.counts)+'；预约到点后仍须独立核验。';
 $('#month-slots').innerHTML=day.rows.map(row=>{
  const states=NETS.map(n=>{const p=row.platforms[n],state=stateOf(p),label=LABELS[n]+' · '+names[state];
   return state==='verified'&&p.permalink?'<a class="state state-verified" href="'+esc(p.permalink)+'" target="_blank" rel="noopener noreferrer" title="原帖首验 '+esc(fmt(p.verifiedAt))+'">'+esc(label)+' ↗</a>':'<span class="state state-'+esc(state)+'">'+esc(label)+'</span>';
  }).join('');
  return '<article class="month-slot"><time datetime="'+esc(row.date+'T'+row.time+':00+08:00')+'">'+esc(row.time)+'</time><div><h4>'+(row.workId?'<span class="month-work-id">'+esc(row.workId)+'</span> ':'')+esc(row.theme)+'</h4><p class="micro">'+esc(row.sourceLabel)+' · 已选 '+row.counts.selected+'/6 · 已接受 '+row.counts.accepted+'/6 · 原帖已验 '+row.counts.public+'/6</p><div class="network-states">'+states+'</div>'+(row.counts.unassigned?'<p class="month-gap">作品尚未选定；不计作已预约。</p>':'')+(row.counts.unknown?'<p class="month-gap">部分台账明细待核，保留未知状态。</p>':'')+'</div></article>';
 }).join('');
}
function renderMonthlyPlan(){
 const plan=DATA?.monthlyPlan,section=$('#month-plan');if(!section)return;
 if(!plan){$('#month-asof').textContent='月度规划尚未登记';return;}
 const c=plan.counts;
 $('#month-asof').textContent='规划登记：'+fmt(plan.asOf)+' · 北京时间';
 const cards=[
 ['11月7—30日规划',plan.targetTopics,'主题 / '+c.target+'个平台目标','24天，每天3条共同主题'],
 ['已选作品',plan.selectedTopics,'/ '+plan.targetTopics+'主题',c.selected+'/'+c.target+'个平台目标已选；不等于已预约'],
 ['平台已接受',c.accepted,'/ '+c.target,'其中'+c.public+'条原帖已核验'],
 ['公开原帖已验',c.public,'/ '+c.target,'仅按各条原始证明计数，不随网页时钟增加']
 ];
 $('#month-stats').innerHTML=cards.map((x,i)=>'<article class="stat '+(i===3?'good-stat':'')+'"><span>'+esc(x[0])+'</span><strong>'+esc(x[1])+'<small>'+esc(x[2])+'</small></strong><p>'+esc(x[3])+'</p></article>').join('');
 $('#month-status-summary').textContent='已选待预约 '+c.selectedAwaitingAcceptance+' · 已接受待公开核验 '+c.acceptedAwaitingPublic+' · 原帖已验 '+c.public+' · 待选 '+c.unassigned+(c.held?' · 暂停 '+c.held:'')+(c.unknown?' · 待核 '+c.unknown:'');
 const seg=[['verified',c.public,'原帖已验'],['scheduled',c.acceptedAwaitingPublic,'已接受待核验'],['selected',c.selectedAwaitingAcceptance,'已选待预约'],['unassigned',c.unassigned,'待选作品'],['held',c.held,'暂停'],['unknown',c.unknown,'台账待核']];
 $('#month-state-bar').innerHTML=seg.filter(x=>x[1]).map(x=>'<span class="'+x[0]+'" style="flex:'+x[1]+'" title="'+esc(x[2])+' '+x[1]+'" aria-label="'+esc(x[2])+' '+x[1]+'"></span>').join('');
 $('#month-week-summary').innerHTML=plan.weeks.map(w=>'<article><strong>'+esc(w.week)+'</strong><span>'+w.counts.target+' 个平台目标</span><p>'+(w.historicalPrePolicyTargets?'旧制历史 '+w.historicalPrePolicyTargets+' ＋ 新制 '+w.monthCounts.target:w.week==='2026-W49'?'仅11月30日，12月不在本次范围':'完整周21主题 × 6平台')+'</p><small>已接受 '+w.counts.accepted+' · 已验 '+w.counts.public+'</small></article>').join('');
 if(!selectedMonthDate||!plan.days.some(d=>d.date===selectedMonthDate))selectedMonthDate=plan.days.some(d=>d.date===currentDate())?currentDate():plan.days[0].date;
 $('#month-days').innerHTML=plan.days.map(d=>'<button type="button" class="month-day" id="month-day-'+d.date+'" role="tab" aria-controls="month-day-detail" aria-selected="'+(d.date===selectedMonthDate)+'" tabindex="'+(d.date===selectedMonthDate?'0':'-1')+'" data-month-date="'+d.date+'"><time datetime="'+d.date+'"><strong>'+d.date.slice(8)+'</strong><span>11月 · '+monthWeekday(d.date)+'</span></time><span class="month-day-line">已选 '+d.counts.selected+'/'+d.counts.target+'</span><span class="month-day-line">已接受 '+d.counts.accepted+' · 已验 '+d.counts.public+'</span><span class="month-day-line">'+(d.exception?'08 / 18 / 21 时':'08 / 12 / 18 时')+(d.counts.unassigned?' · 待选 '+d.counts.unassigned:'')+'</span></button>').join('');
 $('#month-completion-note').textContent=plan.monthPublicationCompleted?'本月范围全部原帖已核验。':plan.schedulePreparationCompleted?'本月预约准备已齐，公开发布及原帖核验仍按时逐条完成。':'本月排期仍在准备；未选作品、未接受预约和未核验原帖分别保留。';
 renderMonthDetail();
}
function initMonthlyPlan(){
 if(!DATA?.monthlyPlan)return;
 selectedWeek=DATA.monthlyPlan.currentWeek.week;
 const weekSelect=$('#week-filter');
 if(weekSelect){
  weekSelect.innerHTML=DATA.monthlyPlan.weeks.map(w=>'<option value="'+w.week+'" '+(w.week===selectedWeek?'selected':'')+'>'+w.week+' · '+w.counts.target+'目标</option>').join('');
  weekSelect.addEventListener('change',()=>{selectedWeek=weekSelect.value;selectedDay=null;renderSnapshot();renderCalendar();selectPlatform(selectedPlatform);});
 }
 $('#month-days').addEventListener('click',e=>{const b=e.target.closest('[data-month-date]');if(!b)return;selectedMonthDate=b.dataset.monthDate;renderMonthlyPlan();$('#month-day-'+selectedMonthDate).focus();});
 $('#month-days').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();
  const dates=DATA.monthlyPlan.days.map(d=>d.date),i=dates.indexOf(selectedMonthDate);
  selectedMonthDate=e.key==='Home'?dates[0]:e.key==='End'?dates[dates.length-1]:dates[(i+(e.key==='ArrowRight'?1:dates.length-1))%dates.length];
  renderMonthlyPlan();$('#month-day-'+selectedMonthDate).focus();
 });
 renderMonthlyPlan();
}


function derive(){
 const make=()=>({native:0,future:0,due:0,held:0,selected:0,unassigned:0,unknown:0,uncreated:0});
 const w=make(),d=make(),per=Object.fromEntries(NETS.map(n=>[n,make()])),today=currentDate();
 for(const row of currentRows())for(const n of NETS){const state=stateOf(row.platforms[n]),key=state==='verified'?'native':state==='scheduled'?'future':state;w[key]++;per[n][key]++;if(['selected','unassigned','unknown'].includes(state)){w.uncreated++;per[n].uncreated++;}if(row.date===today){d[key]++;if(['selected','unassigned','unknown'].includes(state))d.uncreated++;}}
 return {w,d,per,today,coverage:w.native+w.future+w.due,target:currentRows().length*6};
}
function renderSnapshot(){
 const v=derive(),s=DATA.snapshot,dayInWeek=currentRows().some(r=>r.date===v.today),saved=s.weekCounts,m=s.metricCheckpoints;
 $('#saved-snapshot').textContent='保留运营快照（'+s.operatingDate+'）：当日'+s.day.native+'条原帖已核验；旧'+s.week+'记录为'+saved.native+'已验、'+saved.future+'未来、'+saved.due+'待核，覆盖'+saved.coverage+'/'+saved.target+'。此为原证据基线，不是三帖新目标。正式观察：普通'+m.ordinary+'、点名'+m.direct+'、W42历史'+m.W42+'；原钟与原值保留。';
 $('#evidence-time').textContent=DATA.monthlyPlan?'规划登记：'+fmt(DATA.monthlyPlan.asOf)+' · 原帖/指标保原钟':'证据分类：'+fmt(s.asOf)+' · 北京时间';
 const banner=$('#freshness');banner.classList.toggle('attention',v.w.due>0);
 banner.textContent='视频排期为保存记录；当前执行由 AG 海外发布中枢登记。以下只按浏览器时间判读已接受预约，不刷新运营证据。'+(!dayInWeek?'当前日期不在所选周，切换周次或查看11月日历。':v.w.due?'当前所选周有'+v.w.due+'条已接受预约到点待核；不自动判定已发或失败。':'当前所选周没有已接受到点待核项。')+' 已选待预约与尚未选片均不计为有效预约。';
 const reviewNotes=currentRows().flatMap(row=>NETS.flatMap(n=>{const p=row.platforms[n];return stateOf(p)==='due'&&p.reviewStatus==='under_review_owner_only'?[LABELS[n]+'《'+row.theme+'》内容审查中／仅自己可见，尚未计为公开发布。']:[];}));if(reviewNotes.length)banner.textContent+=' '+reviewNotes.join(' ');
 const stats=[['当前日期已验',dayInWeek?v.d.native:'—',dayInWeek?'/ '+currentRows().filter(r=>r.date===v.today).length*6:'',dayInWeek?'另有'+v.d.future+'已接受未来 · '+v.d.due+'到点待核':'当前日期不在所选周','good-stat'],['所选周有效覆盖',v.coverage,'/ '+v.target,'已验＋已接受未来＋已接受到点待核',''],['所选周原帖已验',v.w.native,'','原始证明单列，不与已选数量相加','good-stat'],['所选周未覆盖',v.target-v.coverage,'','已选待预约'+v.w.selected+' · 待选'+v.w.unassigned+' · 待核'+v.w.unknown,'']];
 $('#stats').innerHTML=stats.map(x=>'<article class="stat '+x[4]+'"><span>'+esc(x[0])+'</span><strong>'+esc(x[1])+'<small>'+esc(x[2])+'</small></strong><p>'+esc(x[3])+'</p></article>').join('');
 $('#coverage-heading').textContent=currentWeekName()+' · '+v.target+'个平台目标';$('#coverage-target').textContent='6平台 × '+currentRows().length+'个主题';
 $('#coverage-summary').textContent=v.w.native+'已验 + '+v.w.future+'已接受未来 + '+v.w.due+'到点待核 = '+v.coverage+'有效覆盖；另'+v.w.selected+'已选待预约、'+v.w.unassigned+'待选、'+v.w.held+'暂停、'+v.w.unknown+'台账待核。';
 const segments=[['verified',v.w.native,'原帖已验'],['scheduled',v.w.future,'已接受未来'],['due',v.w.due,'到点待核'],['selected',v.w.selected,'已选待预约'],['unassigned',v.w.unassigned,'待选'],['held',v.w.held,'暂停'],['unknown',v.w.unknown,'台账待核']];
 $('#coverage-bar').innerHTML=segments.filter(x=>x[1]).map(x=>'<span class="'+x[0]+'" style="flex:'+x[1]+'" title="'+x[2]+' '+x[1]+'" aria-label="'+x[2]+' '+x[1]+'"></span>').join('');
 const hist=s.historical,targets=hist.scheduledTargets??[],future=targets.filter(t=>new Date(t.scheduledAt)>new Date()).length,due=targets.length-future;
 $('#historical-summary').textContent='有限历史：'+hist.satisfied+'/'+hist.total+'已满足，'+(targets.length?future:hist.future)+'既有未来，'+(targets.length?due:(hist.due??0))+'到点待核，'+hist.other+'其他未满足。与常规运营分账。';
 $('#checkpoint-counts').innerHTML='<span>普通E经营观察 <strong>'+m.ordinary+'</strong> 项</span><span>W42 YouTube检查点 <strong>'+m.W42+'</strong> 项</span><span>点名作品观察 <strong>'+m.direct+'</strong> 项</span>';
 const next=DATA.monthlyPlan?.nextWeek??DATA.nextWeek,nextPanel=$('#next-week');
 if(nextPanel){nextPanel.hidden=!next;if(next){
  $('#next-week-title').textContent=next.week+' · 规划'+next.topics+'主题，已选'+(next.selectedTopics??next.topics)+'，已接受'+next.accepted+'/'+next.target;
  $('#next-week-body').innerHTML='<p>平台已接受'+next.accepted+'个目标；另'+next.unsubmitted+'个尚未接受'+(next.unassigned?'，其中'+next.unassigned+'个尚未选片':'')+'。'+NETS.map(n=>LABELS[n]+' '+next.perPlatform[n]+'条').join(' · ')+'。预约到点后仍须核验公开原帖。</p><p>已登记提前量：'+next.strictLeadMet+'条达到168小时，'+next.strictLeadShortfall+'条不足'+(next.strictLeadUnknown?'，'+next.strictLeadUnknown+'条未登记口径':'')+'。保留真实接受时间，不把不足提前量改为达标。</p><p class="micro">最近接受记录：'+fmt(next.asOf)+'（北京时间）；规划更新不刷新原帖或正式指标。国内已发依据共用台账报告。</p><div class="next-week-list">'+next.rows.map(r=>'<article><time>'+fmt(r.scheduledAt)+'</time><div><strong>'+(r.workId?esc(r.workId)+' · ':'')+esc(r.title??'待选作品')+'</strong><span>'+r.accepted+'/6 已接受'+(r.accepted<6?' · 其余待落实':'')+'</span></div></article>').join('')+'</div>';
 }}
 const namedList=Array.isArray(DATA.namedPublications)&&DATA.namedPublications.length?DATA.namedPublications:(DATA.latestNamed?[DATA.latestNamed]:[]),namedPanel=$('#named-latest');
 if(namedPanel){namedPanel.hidden=!namedList.length;if(namedList.length){const total=namedList.reduce((sum,named)=>sum+named.links.length,0);$('#named-latest-title').textContent=`近期点名直发 · ${namedList.length}部作品，${total}条原帖已核验`;$('#named-latest-body').innerHTML=`<p>点名作品单独计数，不抵扣本周常规目标。以下均已核验作者、完整正文和两处不同动态画面；各平台首验时间分别保留。</p><div class="two-col">${namedList.map(named=>`<article class="control-card"><h3>${esc(named.workId)} · ${esc(named.title)}</h3><p>${esc(named.durationSeconds)}秒原片 · ${named.links.length}/6 原帖已核验</p><p>${named.links.map(p=>`<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${LABELS[p.platform]}&nbsp;↗</a>`).join(' · ')}</p><p class="micro">本片首验全部完成：${fmt(named.verifiedAt)}（北京时间）。站点更新不代表平台指标刷新。</p></article>`).join('')}</div>`;}}
}
function publicLink(url, label, className = '') {
  return '<a class="' + esc(className) + '" href="' + esc(url) +
    '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
}

function samplePosts(platform) {
  return PLATFORM_CONFIG.operations.proofWorks.flatMap(work => {
    const post = work.receipts.find(item => item.platform === platform);
    return post ? [{work, post}] : [];
  });
}

function selectPlatform(key) {
  selectedPlatform = key;
  const account = PLATFORM_CONFIG.accounts.find(item => item.key === key);
  const role = account.role ?? ROLES[key];
  const panel = $('#platform-panel');
  for (const tab of $('#platform-tabs').querySelectorAll('button')) {
    const active = tab.dataset.key === key;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  panel.setAttribute('aria-labelledby', 'tab-' + key);
  const proofs = samplePosts(key);
  const samples = proofs.map(({work, post}) =>
    publicLink(post.url, '#' + work.id, 'sample-link')).join(' ');
  const archived = derive().per[key];
  const oldLink = [...currentRows()].reverse().find(row =>
    row.platforms[key]?.state === 'verified')?.platforms[key]?.permalink;
  const history = archived
    ? '<p class="route">11月所选周记录 · ' + archived.native + ' 已验，' +
      archived.future + ' 未来，' + archived.due + ' 到点待核，' + archived.held + ' 暂停。' +
      (oldLink ? ' ' + publicLink(oldLink, '历史样本原帖') : '') + '</p>' : '';
  const profile = publicLink(account.url, account.handle, 'platform-account');
  const secondary = account.secondaryUrl ? ' · ' + publicLink(account.secondaryUrl, '个人主页', 'platform-account') : '';
  panel.innerHTML =
    '<div><div class="platform-name">' + esc(account.label) + '</div><h3 class="platform-role">' +
    esc(role.role) + '</h3><p class="seat-status ' + esc(account.tone) + '">' +
    esc(account.statusLabel) + '</p>' + profile + secondary +
    '<p class="route">分工 · ' + esc(account.owner) + '<br>状态依据 · ' + esc(account.evidenceDate) +
    '，' + esc(account.statusSource) + '</p>' +
    (proofs.length ? '<div class="sample-links" aria-label="本次五部样本的历史原帖">' + samples + '</div>' : '') +
    history + '</div><dl><div><dt>最近记录</dt><dd>' + esc(account.statusNote) +
    '</dd></div><div><dt>执行安排</dt><dd>' + esc(account.route) +
    '</dd></div><div><dt>内容建议</dt><dd>' + esc(role.focus) +
    '</dd></div><div><dt>观察指标</dt><dd>' + esc(role.signal) + '</dd></div></dl>';
}

function renderExpansion() {
  const added = PLATFORM_CONFIG.accounts.filter(account => account.cohort === 'expansion');
  $('#expansion-rows').innerHTML = added.map(account =>
    '<tr><th scope="row">' + esc(account.label) +
    '<span class="seat-number">第 ' + account.seat + ' 席</span></th><td>' +
    publicLink(account.url, account.secondaryUrl ? '品牌专栏' : account.handle) +
    (account.secondaryUrl ? '<br>' + publicLink(account.secondaryUrl, '个人主页') : '') +
    '</td><td><strong class="seat-status ' + esc(account.tone) + '">' + esc(account.statusLabel) +
    '</strong><span class="evidence-date">' + esc(account.evidenceDate) + ' · ' + esc(account.statusSource) +
    '</span></td><td>' + esc(account.statusNote) + '</td></tr>').join('');
}

function renderDecember() {
  const ops = PLATFORM_CONFIG.operations;
  const calendar = $('#december-date');
  const dates = [...new Set(ops.calendar.map(row => row.est.slice(0,10)))];
  calendar.replaceChildren(...dates.map(day => new Option(day.slice(5).replace('-',' / '), day)));
  calendar.value = dates.includes(ops.reviewDate) ? ops.reviewDate : dates[0];
  function showDay() {
    const chosen = ops.calendar.filter(row => row.est.startsWith(calendar.value));
    $('#december-day-title').textContent = calendar.value + ' 美东计划 · ' + chosen.length + ' 支作品';
    $('#december-day-list').innerHTML = chosen.map(row => {
      const attention = row.status === 'dispatchFailed' || row.status === 'tiktokPending';
      const result = row.status === 'early'
        ? ' · <a href="#receipt-' + esc(row.film) + '">查看提前实发回执</a>' : '';
      const reported = row.runAt ? ' · 执行记录 ' + esc(row.runAt.slice(5,16).replace('T',' ')) + ' 北京时间' : '';
      return '<li><div class="plan-time"><strong>' + esc(row.est.slice(11)) +
        ' EST</strong><span>北京 ' + esc(row.beijing.slice(5)) +
        '</span></div><div><strong>#' + esc(row.film) + ' ' + esc(row.title) +
        '</strong><p><span class="plan-lane">' + esc(row.lane) + '</span> · <span class="' +
        (attention ? 'seat-attention' : '') + '">' + esc(row.label) + '</span>' + result + reported + '</p></div></li>';
    }).join('');
  }
  calendar.addEventListener('change',showDay);
  showDay();
  const datesForWork = work => work.asOf.slice(0,16).replace('T',' ');
  $('#recent-work-list').innerHTML = [...ops.proofWorks].sort((a,b) =>
    b.asOf.localeCompare(a.asOf) || Number(a.id) - Number(b.id)).map(work => {
    const links = work.receipts.map(post => {
      const label = LABELS[post.platform];
      const date = post.nativeTimestamp
        ? fmt(post.nativeTimestamp) : post.recordedAt.slice(5,16).replace('T',' ');
      const kind = post.nativeTimestamp ? '原生记录' : '交接记录';
      return '<li>' + publicLink(post.url,label,'sample-link') + '<small>' + esc(kind + ' ' + date) + '</small></li>';
    }).join('');
    const note = work.note ? '<p class="receipt-note">' + esc(work.note) + '</p>' : '';
    return '<details class="work-receipt" id="receipt-' + esc(work.id) + '"><summary><span><strong>#' +
      esc(work.id) + '</strong> ' + esc(work.title) + '</span><span>' + work.receipts.length + '/13 席</span></summary>' +
      '<div class="work-receipt-body"><p>截至 ' + esc(datesForWork(work)) +
      '（北京时间）的登记记录</p>' + note + '<ul class="post-links">' + links + '</ul></div></details>';
  }).join('');
  function revealReceipt() {
    const id = location.hash.slice(1);
    if (!/^receipt-\d+$/.test(id)) return;
    const el = document.getElementById(id);
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      requestAnimationFrame(() => el.scrollIntoView({block: 'start'}));
    }
  }
  window.addEventListener('hashchange',revealReceipt);
  revealReceipt();
}

function renderCalendar(){
 const dates=[...new Set(currentRows().map(r=>r.date))];if(!selectedDay||!dates.includes(selectedDay))selectedDay=dates.includes(currentDate())?currentDate():dates[0];
 $('#week-title').textContent=`${currentWeekName()} · ${currentRows().length}个共同主题`;
 $('#day-tabs').innerHTML=dates.map((date,i)=>`<button class="day-tab" id="day-${date}" role="tab" aria-selected="${date===selectedDay}" aria-controls="day-content" tabindex="${date===selectedDay?0:-1}" data-date="${date}">周${['一','二','三','四','五','六','日'][i]}<strong>${date.slice(5).replace('-',' / ')}</strong></button>`).join('');
 $('#day-content').setAttribute('role','tabpanel');$('#day-content').setAttribute('aria-labelledby','day-'+selectedDay);
 $('#day-content').innerHTML=currentRows().filter(r=>r.date===selectedDay).map(row=>`<article class="slot"><time class="slot-time">${esc(row.time)}</time><div><h4>${esc(row.theme)}${row.workId?`<small>作品 ${esc(row.workId)}</small>`:''}</h4><p class="row-source">片库与制作线：<a href="#sources">${esc(row.sourceLabel??"来源待完善登记")}</a></p><div class="network-states">${NETS.filter(n=>filter==='all'||n===filter).map(n=>{const p=row.platforms[n],s=stateOf(p),label=`${LABELS[n]} · ${s==='due'&&p.reviewStatus==='under_review_owner_only'?'审查中':names[s]}`;return p?.state==='verified'&&p.permalink?`<a class="state state-${s}" href="${esc(p.permalink)}" target="_blank" rel="noopener noreferrer" aria-label="${label}，打开真实原帖">${label} ↗</a>`:`<span class="state state-${s}">${label}</span>`;}).join('')}</div></div></article>`).join('');
}
function initTabs(){
 $('#platform-tabs').innerHTML=PLATFORM_KEYS.map(n=>`<button class="platform-tab" id="tab-${n}" role="tab" aria-selected="${n===selectedPlatform}" aria-controls="platform-panel" tabindex="${n===selectedPlatform?0:-1}" data-key="${n}">${LABELS[n]}</button>`).join('');
 $('#platform-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-key]');if(b)selectPlatform(b.dataset.key);});
 $('#platform-tabs').addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();const count=PLATFORM_KEYS.length;let i=PLATFORM_KEYS.indexOf(selectedPlatform);i=e.key==='Home'?0:e.key==='End'?count-1:(i+(e.key==='ArrowRight'?1:count-1))%count;selectPlatform(PLATFORM_KEYS[i]);$('#tab-'+PLATFORM_KEYS[i]).focus();});
 $('#day-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-date]');if(b){selectedDay=b.dataset.date;renderCalendar();}});
 $('#day-tabs').addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();const dates=[...new Set(currentRows().map(r=>r.date))],i=dates.indexOf(selectedDay);selectedDay=dates[(i+(e.key==='ArrowRight'?1:dates.length-1))%dates.length];renderCalendar();$('#day-'+selectedDay).focus();});
}
function renderUpdates(){
 $('#update-list').innerHTML=DATA.updates.slice().reverse().slice(0,8).map(u=>`<article class="update-entry"><time>${esc(u.date)}<br>${esc(u.version)}</time><div><strong>${esc(u.title)}</strong><p>${esc(u.detail)}</p></div></article>`).join('');
 $('#version').textContent=`版本 ${DATA.contentVersion}`;
}
async function renderSources(){
 try{
  const res=await fetch('sources.json',{cache:'no-cache'});if(!res.ok)throw new Error('Source catalog unavailable');const catalog=await res.json();
  if(catalog.schemaVersion!=='1.0'||!Array.isArray(catalog.items))throw new Error('Source catalog format invalid');
  const states={candidate:'候选登记',registered:'已登记',paused:'暂停'};
  const groups=[{role:'library',title:'唯一权威片库',description:'正式成品、统一准入与版本身份在这里汇合。'}, {role:'production-line',title:'四条制作线',description:'制作出处各有分工；统一入库后按同一准入规则承接国内与海外。'}, {role:'discovery',title:'发现与预览入口',description:'用于寻找、预览与追溯作品；不是另一个权威片库，也不增加独立作品计数。'}];
  const libraryCount=catalog.items.filter(x=>x.role==='library').length,lineCount=catalog.items.filter(x=>x.role==='production-line').length;
  if(libraryCount!==1||catalog.items.some(x=>!groups.some(g=>g.role===x.role)))throw new Error('Source roles require review');
  $('#source-count').textContent=`${libraryCount}个权威片库 · ${lineCount}条制作线`;
  const card=s=>`<article class="source-card"><div class="source-card-tags"><span class="tag ${s.status==='registered'?'good':s.status==='paused'?'warning':'proposed'}">${esc(states[s.status]??'状态待核')}</span><span class="micro">${esc(s.priority)}</span></div><p class="kicker">${esc(s.type)}</p><h3>${esc(s.name)}</h3><p>${esc(s.provides)}</p><dl><div><dt>承接方式</dt><dd>${esc(s.intake)}</dd></div><div><dt>使用范围与当前状态</dt><dd>${esc(s.scopeNote)}</dd></div></dl>${s.url&&/^https:\/\//.test(s.url)?`<a class="source-entry" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.entryLabel)} ↗</a>`:`<span class="source-entry internal-entry">${esc(s.entryLabel)}</span>`}</article>`;
  $('#source-cards').innerHTML=groups.map(g=>`<section class="source-group" data-role="${g.role}" aria-label="${g.title}"><div class="source-group-heading"><h3>${g.title}</h3><p>${g.description}</p></div><div class="source-grid">${catalog.items.filter(s=>s.role===g.role).map(card).join('')}</div></section>`).join('');
  $('#source-expansion-title').textContent=catalog.expansion.title;$('#source-expansion-copy').textContent=catalog.expansion.description;$('#source-expansion-examples').textContent=catalog.expansion.candidateExamples;
  $('#sources-updated').textContent=`策略与来源说明更新：${catalog.updatedOn}；此日期不代表素材全库重新扫描、封面全部就绪或运营指标重新取数。`;
 }catch(err){$('#source-cards').textContent='来源清单暂未加载成功，请稍后刷新。具体作品仍以已登记的来源和授权记录为准。';console.error(err);}
}
async function start(){
 try{const [res,platformRes]=await Promise.all([fetch('data.json',{cache:'no-cache'}),fetch('platforms.json',{cache:'no-cache'})]);if(!res.ok||!platformRes.ok)throw new Error('站点资料暂不可用');[DATA,PLATFORM_CONFIG]=await Promise.all([res.json(),platformRes.json()]);if(PLATFORM_CONFIG.schemaVersion!=='1.0'||PLATFORM_CONFIG.accounts.length!==13||new Set(PLATFORM_CONFIG.accounts.map(a=>a.key)).size!==13)throw new Error('平台登记待核对');PLATFORM_KEYS=PLATFORM_CONFIG.accounts.map(a=>a.key);for(const a of PLATFORM_CONFIG.accounts)LABELS[a.key]=a.label;renderExpansion();renderDecember();if(DATA.schemaVersion!=='1.0'||!Array.isArray(currentRows())||currentRows().length<1)throw new Error('快照格式待核对');initTabs();initMonthlyPlan();$('#platform-filter').insertAdjacentHTML('beforeend',NETS.map(n=>`<option value="${n}">${LABELS[n]}</option>`).join(''));$('#platform-filter').addEventListener('change',e=>{filter=e.target.value;renderCalendar();});renderSnapshot();selectPlatform(selectedPlatform);renderCalendar();renderUpdates();setInterval(()=>{renderSnapshot();selectPlatform(selectedPlatform);renderCalendar();renderMonthlyPlan();},60000);}catch(err){$('#freshness').classList.add('attention');$('#freshness').textContent='执行快照暂未加载成功，不能据此判断已发或失败。方案正文仍可阅读，请稍后重新打开站点。';console.error(err);}
}
let savedTheme=null;try{savedTheme=localStorage.getItem('founder-ops-theme');}catch{}
if(['light','dark'].includes(savedTheme))document.documentElement.dataset.theme=savedTheme;
$('#theme-toggle').setAttribute('aria-label',document.documentElement.dataset.theme==='dark'?'切换浅色外观':'切换深色外观');
$('#theme-toggle').addEventListener('click',()=>{const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem('founder-ops-theme',dark?'dark':'light');}catch{}$('#theme-toggle').setAttribute('aria-label',dark?'切换浅色外观':'切换深色外观');});
$('#print-plan').addEventListener('click',()=>window.print());start();renderSources();
