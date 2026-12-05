/* Meridian Token Radar — Interactive UI Controller */
(function(){
'use strict';
const D=window.__RADAR_DATA__,M=window.RadarModel;if(!D||!M)return;
const st={tab:'board',search:'',cohort:'all',category:'all',chain:'all',flow:'all',odds:'all',sort:'rank',dir:1,preset:'',slug:null,cap:2000,saF:'all',liveF:'peers',liveQ:'',sbSlope:0,sbCat:1,sbGrowth:0,sbAge:0};
const lMn=Math.log10(5e5),lMx=Math.log10(8e8),byS=Object.create(null);D.rows.forEach((r)=>{byS[r.slug]=r;});
const $=(id)=>document.getElementById(id),Q=(s)=>document.querySelectorAll(s),F=(n)=>n.toFixed(1);
const E=(s)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const U=(n)=>n==null||!isFinite(n)?'—':n>=1e9?`$${(n/1e9).toFixed(2)}B`:n>=1e6?`$${(n/1e6).toFixed(1)}M`:n>=1e3?`$${Math.round(n/1e3)}K`:`$${Math.round(n)}`;
const P=(v)=>v==null||!isFinite(v)?'<span class="fa">—</span>':`<span class="${v>=0?'fp':'fn'}">${v>=0?'+':''}${v.toFixed(1)}%</span>`;
const med=(a)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
const dv=(c,b)=>`<div class="${c}">${b}</div>`,sp=(c,b)=>`<span class="${c}">${b}</span>`,bdg=(c,t)=>sp(`b b-${c}`,t);
const kpi=(l,v,t,s,h)=>dv(`kc${h?' hi':''}`,dv('kl',l)+dv('kv',`${v} ${t}`)+dv('ks',s));
const dm=(l,v,s,c='')=>dv('dm',dv('dl',l)+dv(`dv ${c}`,v)+dv('ds',s));
const pnl=(t,n,b)=>dv('pc',`<h3 class="pt">${t} ${sp('pno',n)}</h3>${b}`);
const tbl=(cols,b,cls='dt')=>dv('tcard',`<table class="${cls}"><thead><tr>${cols.map((c)=>c[0]==='>'?`<th class="rn">${c.slice(1)}</th>`:`<th>${c}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table>`);
const seg=(a,cur,items)=>dv('seg',items.map(([k,l])=>`<button class="sbtn${cur===k?' on':''}" data-${a}="${k}">${l}</button>`).join(''));
const sLn=(a,b,c,d,s,w=1,da='')=>`<line x1="${F(a)}" y1="${F(b)}" x2="${F(c)}" y2="${F(d)}" stroke="${s}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;
const sTx=(x,y,t,a='start',c='#6B7280',s=10,cl='',ex='')=>`<text x="${F(x)}" y="${F(y)}" text-anchor="${a}" font-size="${s}" fill="${c}"${cl?` class="${cl}"`:''}${ex}>${t}</text>`;
const sCi=(x,y,rad,fl,ex='')=>`<circle cx="${F(x)}" cy="${F(y)}" r="${rad}" fill="${fl}"${ex}/>`;
const isF=()=>Boolean(st.search.trim()||st.cohort!=='all'||st.category!=='all'||st.chain!=='all'||st.flow!=='all'||st.odds!=='all'||st.preset==='low-gas');
const thLbl=new Map();Q('#btbl th[data-col]').forEach((th)=>thLbl.set(th,th.innerHTML));

function getFiltered(){
  const q=st.search.trim().toLowerCase(),k=st.sort;
  return D.rows.filter((r)=>(st.cohort==='all'||r.cohort===st.cohort)&&(st.category==='all'||r.category===st.category)&&(st.chain==='all'||r.chains.includes(st.chain))&&(st.flow!=='inflow'||r.change_7d>0)&&(st.flow!=='outflow'||r.change_7d<0)&&(st.odds==='all'||r.odds_tier===st.odds)&&(st.preset!=='low-gas'||r.farm_meta.est_gas_usd<=3)&&(!q||`${r.name} ${r.slug} ${r.category} ${r.chains.join(' ')}`.toLowerCase().includes(q)))
    .sort((a,b)=>st.dir*(k==='rank'?a.rank-b.rank:k==='name'?a.name.localeCompare(b.name):k==='category'?a.category.localeCompare(b.category)||a.rank-b.rank:k==='tvl'?b.tvl_usd-a.tvl_usd:k==='flow'?(b.change_7d??-9999)-(a.change_7d??-9999):k==='odds'?b.token_odds_pct-a.token_odds_pct||a.rank-b.rank:k==='ev'?b.odds_weighted_ev_usd-a.odds_weighted_ev_usd:a.farm_meta.est_gas_usd-b.farm_meta.est_gas_usd||a.rank-b.rank));
}

function renderKpis(rows){
  const c=D.meta.counts,{value:v,odds:o}=D.model_evidence;
  const mV=med(rows.map((r)=>r.implied_value_usd)),mG=med(rows.map((r)=>r.farm_meta.est_gas_usd));
  const tT=rows.reduce((s,r)=>s+r.tvl_usd,0),mF=med(rows.filter((r)=>r.change_7d!==null).map((r)=>r.change_7d));
  $('kpis').innerHTML=
    kpi('Pre-Token Radar',`${c.watchlist}/${c.watchlist}`,sp('kd pos',`+${c.early} Early`),`100% watchlist · ${c.parent_inferred} parent &gt;=$50M set aside`)+
    kpi('Value Model (Dual-CV)',`+${v.loo_r2.toFixed(3)}`,sp('kd pos','LOO R&sup2;'),`vs ${v.ablation[0].loo_r2.toFixed(3)} starter · Huber + Cat EB · ${v.peer_count} peers`)+
    kpi('Separate Launch Odds',o.loo_auc.toFixed(3),sp('kd bl','LOO AUC'),`Brier ${o.loo_brier.toFixed(3)} · ECE ${(o.loo_ece*100).toFixed(1)}% · ${o.sample_count} standalone`)+
    (st.tab==='board'&&isF()
      ?kpi(`Active Screen (${rows.length}/${c.ranked})`,U(tT),sp(`kd ${mF>=0?'pos':'am'}`,`${mF>=0?'+':''}${mF.toFixed(1)}% med 7d`),`Med. implied ${U(mV)} · Med. gas ~$${Math.round(mG)}`,1)
      :kpi('Farm Playbooks',`~$${Math.round(mG)}`,sp('kd pos','~15m setup'),`Cheapest chain across ${c.ranked} plans · Med. ${U(mV)}`));
}

function renderBoard(){
  const rows=getFiltered(),mV=med(rows.map((r)=>r.implied_value_usd));renderKpis(rows);
  const ch=[];
  if(st.cohort!=='all')ch.push(['cohort','Lane: '+(st.cohort==='watchlist'?'Watchlist >=$50M':'Early <$50M')]);
  if(st.flow!=='all')ch.push(['flow','7d: '+(st.flow==='inflow'?'Positive (>0%)':'Negative (<0%)')]);
  if(st.category!=='all')ch.push(['category',st.category]);
  if(st.chain!=='all')ch.push(['chain',st.chain]);
  if(st.odds!=='all')ch.push(['odds','Odds: '+st.odds]);
  if(st.preset==='low-gas')ch.push(['preset','Gas <= $3']);
  if(st.search.trim())ch.push(['search',`"${st.search.trim()}"`]);
  $('chips').hidden=!ch.length;
  $('chips').innerHTML=ch.length?ch.map(([k,l])=>sp('ch',`${E(l)} <button data-clear="${k}">&times;</button>`)).join('')+sp('cm',`${rows.length} matching · Med. ${U(mV)} · ${rows.filter((r)=>r.odds_tier==='High').length} High-Odds`):'';
  const arr=st.dir===1?' &darr;':' &uarr;';
  Q('#btbl th[data-col]').forEach((th)=>{const col=th.dataset.col,act=col===st.sort&&!(col==='rank'&&th.classList.contains('crk'));th.classList.toggle('srt',act);th.innerHTML=thLbl.get(th)+(act?arr:'');});
  $('fsum').textContent=`Showing ${rows.length} of ${D.rows.length} pre-token protocols`;
  if(!rows.length){$('btbody').innerHTML='<tr><td colspan="8" class="emp">No matches. Click Reset All.</td></tr>';return;}
  const pos=(x)=>((Math.log10(Math.max(1e5,x))-lMn)/(lMx-lMn))*100;
  $('btbody').innerHTML=rows.map((r)=>{
    const o=r.odds_tier==='High'?'h':r.odds_tier==='Moderate'?'m':'e',fm=r.farm_meta;
    const lo=Math.max(0,Math.min(96,pos(r.implied_p10_usd))),hi=Math.max(lo+4,Math.min(100,pos(r.implied_p90_usd))),pt=Math.max(2,Math.min(98,pos(r.implied_value_usd)));
    return`<tr data-slug="${E(r.slug)}"><td class="crk">${sp('rk','#'+r.rank)}</td><td>${dv('pm',sp('pn',E(r.name))+bdg(r.in_watchlist?'wl':'ea',r.in_watchlist?'Watchlist':'Early'))}${dv('mt',`${E(fm.primary_chain)} · ${r.chains.length} ch · ${r.age_days===null?'Age n/a':r.age_days+'d'}`)}</td><td>${bdg('ct',E(r.category))}</td><td class="rn">${U(r.tvl_usd)}</td><td class="rn">${P(r.change_7d)}</td><td>${dv('vc',dv('vt',sp('vm',U(r.implied_value_usd))+sp('vr',`${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)}`))+dv('btk',`<div class="bsp" style="left:${F(lo)}%;width:${F(hi-lo)}%"></div><div class="bdt" style="left:${F(pt)}%"></div>`))}</td><td class="oc">${dv('ot',sp(`op o${o}`,`${r.token_odds_pct}% ${r.odds_tier}`)+sp('ov','EV '+U(r.odds_weighted_ev_usd)))}${dv('ob',`<div class="of of${o}" style="width:${r.token_odds_pct}%"></div>`)}</td><td class="fc">${dv('ft2',sp('fch',E(fm.primary_chain))+sp('fco',`${E(fm.gas_range_label)} · ~${fm.setup_mins}m`))}${dv('fs',`${E(fm.pool_share_bps)} · ${fm.horizon_days}d &rarr;`)}</td></tr>`;
  }).join('');
}

function buildScatterSvg(r){
  const W=600,H=246,pL=54,pR=18,pT=14,pB=32,x0=6.5,x1=10.3,y0=5,y1=10.3;
  const sx=(v)=>pL+((Math.log10(Math.max(1e5,v))-x0)/(x1-x0))*(W-pL-pR),sy=(v)=>H-pB-((Math.log10(Math.max(1e5,v))-y0)/(y1-y0))*(H-pT-pB);
  const{beta:[b0,b1],conformal_q10:q10,conformal_q90:q90}=D.model_evidence.value;
  const cS=Math.log(Math.max(.05,r.category_mult)),xL=10**x0,xH=10**x1,pr=(x,q)=>Math.exp(b0+b1*Math.log(x)+cS+q);
  const poly=[[xL,q90],[xH,q90],[xH,q10],[xL,q10]].map(([x,q])=>`${F(sx(x))},${F(sy(pr(x,q)))}`).join(' ');
  const g=[...[[1e7,'$10M'],[1e8,'$100M'],[1e9,'$1B'],[1e10,'$10B']].map(([v,l])=>sLn(sx(v),pT,sx(v),H-pB,'#EAE5DA')+sTx(sx(v),H-pB+14,l,'middle','#6B7280',10,'sm')),...[[1e6,'$1M'],[1e7,'$10M'],[1e8,'$100M'],[1e9,'$1B'],[1e10,'$10B']].map(([v,l])=>sLn(pL,sy(v),W-pR,sy(v),'#EAE5DA')+sTx(pL-7,sy(v)+3,l,'end','#6B7280',10,'sm'))].join('');
  const oth=[],same=[];
  D.scatter_peers.forEach((p)=>(p.category===r.category?same:oth).push(p.category===r.category?sCi(sx(p.tvl_usd),sy(p.mcap_usd),4.3,'#1D4ED8',' stroke="#FFF" stroke-width="1.2"'):sCi(sx(p.tvl_usd),sy(p.mcap_usd),2.7,'#B8C0CC',' opacity=".72"')));
  const px=sx(r.tvl_usd),py=sy(r.implied_value_usd),p1=Math.min(H-pB-2,sy(r.implied_p10_usd)),p9=Math.max(pT+2,sy(r.implied_p90_usd));
  const rt=px<W-180,lx=rt?px+15:px-15,an=rt?'start':'end',cy=(pT+H-pB)/2;
  const leg=dv('leg',`<span><i class="dot" style="background:#1D4ED8"></i>${r.peer_count} ${E(r.category)} peers</span><span><i class="dot" style="background:#B8C0CC"></i>${92-r.peer_count} other peers</span><span><i class="dot" style="background:#0D7A5F"></i>Target + 80% conformal band</span>`);
  return leg+`<svg class="ssvg" viewBox="0 0 ${W} ${H}" role="img"><defs><clipPath id="sc"><rect x="${pL}" y="${pT}" width="${W-pL-pR}" height="${H-pT-pB}"/></clipPath></defs>${g}<g clip-path="url(#sc)"><polygon points="${poly}" fill="rgba(13,122,95,.10)"/>${sLn(sx(xL),sy(pr(xL,0)),sx(xH),sy(pr(xH,0)),'#0D7A5F',1.6,'4 3')}${oth.join('')}${same.join('')}${sLn(px,p9,px,p1,'#0D7A5F',2.2)}${sLn(px-5,p9,px+5,p9,'#0D7A5F',1.6)}${sLn(px-5,p1,px+5,p1,'#0D7A5F',1.6)}${sCi(px,py,6,'#0D7A5F',' stroke="#FFF" stroke-width="2"')}</g><rect x="${F(rt?lx-4:lx-136)}" y="${F(py-17)}" width="140" height="32" rx="4" fill="#FFF" stroke="#0D7A5F"/>${sTx(rt?lx+3:lx-6,py-5,E(r.name.slice(0,18)),an,'#14181F',10.5,'sb7')}${sTx(rt?lx+3:lx-6,py+8,`Implied ${U(r.implied_value_usd)}`,an,'#0D7A5F',9.5,'sm')}${sTx((pL+W-pR)/2,H-5,'Protocol TVL (log scale)','middle','#475467',10,'sb6')}${sTx(13,cy,'Market Cap / Implied Value','middle','#475467',10,'sb6',` transform="rotate(-90 13 ${F(cy)})"`)}</svg>`;
}

function buildReliabilitySvg(odds){
  const W=290,H=206,pL=36,pR=14,pT=16,pB=28,pw=W-pL-pR,ph=H-pT-pB;
  const sx=(p)=>pL+(p/100)*pw,sy=(p)=>H-pB-(p/100)*ph,cy=pT+ph/2;
  const g=[0,25,50,75,100].map((v)=>sLn(sx(v),pT,sx(v),H-pB,'#EAE5DA')+sLn(pL,sy(v),W-pR,sy(v),'#EAE5DA')+(v?sTx(sx(v),H-pB+12,`${v}%`,'middle','#6B7280',9,'sm'):'')+sTx(pL-5,sy(v)+3,`${v}%`,'end','#6B7280',9,'sm')).join('');
  const pts=odds.reliability_bins.map((b)=>[sx(b.pred_pct),sy(b.obs_pct),b]);
  const dots=pts.map(([x,y,b],i)=>{const ab=b.obs_pct>=b.pred_pct,dx=i===2?-6:i===3?6:0,dy=ab?-8:13;return sCi(x,y,4.2,'#1D4ED8',' stroke="#FFF" stroke-width="1.3"')+sTx(x+dx,y+dy,`${Math.round(b.obs_pct)}%`,'middle','#14181F',9,'sm sb6 hl');}).join('');
  return`<svg class="ssvg" viewBox="0 0 ${W} ${H}" role="img">${g}${sLn(pL,H-pB,W-pR,pT,'#9CA3AF',1.3,'4 3')}<polyline points="${pts.map(([x,y])=>`${F(x)},${F(y)}`).join(' ')}" fill="none" stroke="#1D4ED8" stroke-width="2"/>${dots}<rect x="${pL+6}" y="${pT+5}" width="128" height="18" rx="3" fill="#FFF" fill-opacity=".94" stroke="#EAE5DA"/>${sTx(pL+11,pT+17,`LOO ECE ${(odds.loo_ece*100).toFixed(1)}% · 5 bins`,'start','#1D4ED8',9,'sm sb7')}${sTx(pL+pw/2,H-4,'Predicted Launch Odds (LOO)','middle','#475467',9,'sb6')}${sTx(11,cy,'Observed Live %','middle','#475467',9,'sb6',` transform="rotate(-90 11 ${F(cy)})"`)}</svg>`;
}

function renderCalc(r){
  const cap=st.cap,gas=r.farm_meta.est_gas_usd,drag=(gas/Math.max(1,cap))*100,p5=r.implied_value_usd*.05,pro=(cap/Math.max(1,r.tvl_usd))*p5,be=(gas/Math.max(1,p5))*100;
  const bx=(k,v)=>dv('cs',dv('ck',k)+dv('cv',v));
  if($('cst'))$('cst').innerHTML=bx('Est. Gas',`$${gas.toFixed(2)}`)+bx('Gas Drag',`${drag.toFixed(2)}%`)+bx('5% TGE Pro-Rata',U(pro))+bx('Breakeven Pool',be<.001?'<0.001%':be.toFixed(4)+'%');
  if($('clbl'))$('clbl').textContent=U(cap);
  Q('#dsh [data-cap]').forEach((b)=>b.classList.toggle('cap',Number(b.dataset.cap)===cap));
}

function renderDetail(){
  const bd=$('dbd'),sh=$('dsh');if(!st.slug||!byS[st.slug]){bd.hidden=true;return;}
  const r=byS[st.slug];st.cap=r.farm_meta.rec_capital_usd;
  const pv=r.rank>1?D.rows[r.rank-2].slug:null,nx=r.rank<D.rows.length?D.rows[r.rank].slug:null;
  const oC=r.odds_tier==='High'?'oh':r.odds_tier==='Moderate'?'om':'oe',fL={age:'Age',tvl:'TVL Scale',growth:'7d Flow',catEB:'Category',chains:'Chains'};
  const wf=(l,v)=>dv('wf',`<span>${l}</span>${sp('nm',v)}`);
  const drvs=r.odds_drivers.map((d)=>{const v=d.delta_logit,w=Math.min(48,Math.abs(v)*28),l=v>=0?50:50-w,c=v>=0?'#1D4ED8':'#B91C1C';return dv('dr',`<span>${E(fL[d.feature]||d.feature)}</span>${dv('dbw',`<div class="dz"></div><div class="db" style="left:${F(l)}%;width:${F(w)}%;background:${c}"></div>`)}<span class="rn" style="color:${c}">${v>=0?'+':''}${v.toFixed(2)}</span>`);}).join('');
  const steps=r.farm_steps.map((txt,i)=>{const m=r.farm_meta.step_tags[i]||{tag:'Step '+(i+1),cost:'',time:''};return`<li class="si">${dv('shd',sp('snm',`STEP ${i+1} · ${E(m.tag.toUpperCase())}`)+dv('sp',(m.cost?sp('pl plc',E(m.cost)):'')+(m.time?sp('pl',E(m.time)):'')))}${dv('sbd',E(txt))}</li>`;}).join('');
  bd.hidden=false;
  sh.innerHTML=
    dv('dh',dv('dhl',`<button id="bclose" class="bbk">&larr; Board</button>${sp('rk','#'+r.rank)}<h2 class="dti">${E(r.name)}</h2>${bdg(r.in_watchlist?'wl':'ea',r.in_watchlist?'Watchlist &gt;=$50M':'Early &lt;$50M')}${bdg('ct',E(r.category))}`)+dv('dn',(pv?`<button class="bbk" data-jump="${E(pv)}">&larr; #${r.rank-1}</button>`:'')+(nx?`<button class="bbk" data-jump="${E(nx)}">#${r.rank+1} &rarr;</button>`:'')))+
    dv('dms',dm('Implied Value',sp('fp',U(r.implied_value_usd)),`80% Band: ${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)}`)+dm('Launch Odds',`${r.token_odds_pct}% ${r.odds_tier}`,`EV: ${U(r.odds_weighted_ev_usd)}`,oC)+dm('TVL',U(r.tvl_usd),`7d: ${P(r.change_7d)}`)+dm('Tenure',r.age_days===null?'Unreported':`${r.age_days}d`,`Listed: ${E(r.listed_at||'n/a')}`)+dm('Execution',E(r.farm_meta.primary_chain),`${E(r.farm_meta.gas_range_label)} · ~${r.farm_meta.setup_mins}m`)+dm(`Chains (${r.chains.length})`,sp('fch',E(r.chains.slice(0,3).join(', '))+(r.chains.length>3?' +'+(r.chains.length-3):'')),`Pool share: ${E(r.farm_meta.pool_share_bps)}`))+
    dv('dg',dv('ps',pnl('Empirical Calibration','92 peers · Huber IRLS + Category EB',buildScatterSvg(r))+pnl('Model Decomposition','Value &amp; odds fitted independently',dv('dcg',dv('dcb',dv('dch','Value Waterfall')+wf(`Huber TVL (&beta;&#8321;=${D.model_evidence.value.beta[1].toFixed(2)})`,U(r.base_tvl_value_usd))+wf(`Category EB (${r.peer_count} peers)`,`&times;${r.category_mult.toFixed(2)}`)+wf('80% Conformal',`${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)}`)+wf('Implied Value',sp('fp',U(r.implied_value_usd))))+dv('dcb',dv('dch','Separate Odds Drivers')+drvs+dv('mt',`Prior ${D.model_evidence.odds.prior_pct.toFixed(1)}% &rarr; <strong>${r.token_odds_pct}%</strong> (separate model)`)))))+
    dv('ps',pnl('Protocol-Specific Farm Playbook',`Cap ${E(r.farm_meta.rec_capital_label)} · ${r.farm_meta.horizon_days}d`,`<ol class="sl">${steps}</ol>`)+pnl('Capital &amp; Gas Breakeven',`5% TGE (${U(r.implied_value_usd*.05)})`,dv('cctl',[500,2000,5000,15000].map((v)=>`<button class="pbtn" data-cap="${v}">$${v.toLocaleString()}</button>`).join('')+`<input id="csl" class="csl" type="range" min="250" max="50000" step="250" value="${st.cap}"><strong id="clbl" class="nm">${U(st.cap)}</strong>`)+'<div id="cst" class="cg"></div>')));
  renderCalc(r);
}

function renderSetAside(){
  renderKpis(D.rows);
  const c=D.meta.counts,list=D.set_aside.filter((x)=>st.saF==='all'||x.cohort===st.saF);
  $('v-setaside').innerHTML=dv('sbn',`<div><h2>Set-Aside Audit (${c.set_aside})</h2><p>${c.parent_inferred} parent-linked (&gt;=$50M off watchlist) + ${c.excluded} structural exclusions.</p></div>`+seg('sa',st.saF,[['all',`All (${c.set_aside})`],['parent_inferred',`Parent (${c.parent_inferred})`],['excluded',`Structural (${c.excluded})`]]))+
    tbl(['Protocol','Cohort','Category','>TVL','>7d &Delta;','Reason'],list.map((p)=>`<tr><td><strong>${E(p.name)}</strong>${dv('mt',E(p.slug))}</td><td>${bdg(p.cohort==='parent_inferred'?'pr':'ex',p.cohort==='parent_inferred'?'Parent >=$50M':'Structural')}</td><td>${bdg('ct',E(p.category))}</td><td class="rn">${U(p.tvl_usd)}</td><td class="rn">${P(p.change_7d)}</td><td>${E(p.exclude_reason)}</td></tr>`).join(''));
}

function renderLive(){
  renderKpis(D.rows);
  const c=D.meta.counts,q=st.liveQ.trim().toLowerCase(),ps=new Set(D.scatter_peers.map((p)=>p.slug));
  const list=D.live_benchmarks.filter((p)=>(st.liveF!=='peers'||ps.has(p.slug))&&(st.liveF!=='valued'||p.mcap_usd>0)&&(!q||`${p.name} ${p.symbol||''} ${p.category}`.toLowerCase().includes(q))).slice(0,150);
  $('v-live').innerHTML=dv('sbn',`<div><h2>Live-Token Benchmarks (${c.live})</h2><p>${c.live_peers} standalone valued peers calibrate the implied value model.</p></div>`+dv('row',`<input id="live-q" class="inp li" placeholder="Filter tickers..." value="${E(st.liveQ)}">`+seg('lf',st.liveF,[['peers','92 Peers'],['valued','128 Valued'],['all','All 416']])))+
    tbl(['Protocol','Category','>TVL','>MCap','>MCap/TVL','>7d &Delta;'],list.map((p)=>`<tr><td><strong>${E(p.name)}</strong> ${p.symbol?sp('pl',E(p.symbol)):''}${ps.has(p.slug)?' '+bdg('pr','Peer'):''}</td><td>${bdg('ct',E(p.category))}</td><td class="rn">${U(p.tvl_usd)}</td><td class="rn">${U(p.mcap_usd)}</td><td class="rn">${p.mcap_usd>0&&p.tvl_usd>0?(p.mcap_usd/p.tvl_usd).toFixed(2)+'x':'—'}</td><td class="rn">${P(p.change_7d)}</td></tr>`).join(''));
}

function renderEvidence(){
  renderKpis(D.rows);
  const{value:v,odds:o}=D.model_evidence,c=D.meta.counts,tot=D.meta.total_protocols,stR2=v.ablation[0].loo_r2;
  const evR=(a,ks)=>`<tr><td>${E(a.label)}</td>${ks.map((k)=>`<td class="rn">${a[k].toFixed(4)}</td>`).join('')}<td>${bdg(a.kept?'wl':'rj',a.kept?'KEPT':'PRUNED')}</td></tr>`;
  const r2C=dv('r2c',dv('r2b',dv('vt',sp('kl','Starter Formula')+sp('nm fn',`${stR2.toFixed(3)} LOO R&sup2;`))+dv('r2t','<div class="r2f" style="width:32%;background:var(--cr)"></div>'))+dv('r2b',dv('vt',sp('kl','Fitted Huber + Cat EB')+sp('nm fp',`+${v.loo_r2.toFixed(3)} LOO R&sup2; (+${(v.loo_r2-stR2).toFixed(3)})`))+dv('r2t','<div class="r2f" style="width:82%;background:var(--em)"></div>')));
  const lanes=[['Watchlist',c.watchlist,'#0D7A5F'],['Early <$50M',c.early,'#D97706'],['Parent >=$50M',c.parent_inferred,'#1D4ED8'],['Structural',c.excluded,'#9CA3AF'],['Live',c.live,'#334155']];
  const pBar=dv('pbar',lanes.map(([l,n,col])=>`<span title="${l}: ${n}" style="width:${((n/tot)*100).toFixed(2)}%;background:${col}"></span>`).join(''))+dv('leg',lanes.map(([l,n,col])=>`<span><i class="dot" style="background:${col}"></i><strong>${n}</strong> ${l}</span>`).join(''));
  const allPar=D.set_aside.filter((x)=>x.cohort==='parent_inferred'),parG=allPar.slice(0,6);
  const strG=D.set_aside.filter((x)=>x.cohort==='excluded'&&x.category!=='CEX').slice(0,5),cex=D.set_aside.filter((x)=>x.category==='CEX');
  const gRows=parG.concat(strG).map((p)=>`<tr><td><strong>${E(p.name)}</strong> ${sp('mt',`(${E(p.slug)})`)}</td><td>${bdg(p.cohort==='parent_inferred'?'pr':'ex',p.cohort==='parent_inferred'?'Parent':'Struct.')}</td><td class="rn">${U(p.tvl_usd)}</td><td>${E(p.exclude_reason.replace(' (>=$50M, off watchlist)','').replace('Category: ',''))}</td></tr>`).join('');
  const gNote=dv('efn',`Plus <strong>${allPar.length-parG.length}</strong> more parent-linked (&gt;=$50M, incl. ${allPar.slice(6,9).map((x)=>E(x.name)).join(', ')}) &amp; <strong>${cex.length}</strong> CEXs (${cex.slice(0,3).map((x)=>E(x.name)).join(', ')}…) excluded by rule.`);
  const sim=M.simulateWhatIf(D,{slopeDelta:st.sbSlope,catWeight:st.sbCat,growthTilt:st.sbGrowth,ageTilt:st.sbAge}).slice(0,8);
  const sb=(l,k,val,mn,mx,s,sf)=>dv('sb',`<label><span>${l}</span>${sp('nm',val.toFixed(s>=.1?1:2)+sf)}</label><input type="range" data-sb="${k}" min="${mn}" max="${mx}" step="${s}" value="${val}">`);
  $('v-evidence').innerHTML=
    dv('ev2',dv('ps',pnl('Model A: Implied Value Dual-CV Ablation',`${v.peer_count} peers · 80% band ${v.conformal_mult_lo.toFixed(2)}x–${v.conformal_mult_hi.toFixed(1)}x`,r2C+tbl(['Candidate Term','>LOO RMSE','>LOO R&sup2;','>5F RMSE','>5F R&sup2;','Gate'],v.ablation.map((a)=>evR(a,['loo_rmse','loo_r2','cv5_rmse','cv5_r2'])).join(''),'et'))+
      pnl('Model B: Separate Launch-Odds &amp; Calibration',`${o.sample_count} standalone · AUC ${o.loo_auc.toFixed(3)} · Brier ${o.loo_brier.toFixed(3)}`,dv('ev-od',tbl(['Term','>LOO Loss','>LOO AUC','>5F Loss','Gate'],o.ablation.map((a)=>evR(a,['loo_logloss','loo_auc','cv5_logloss'])).join(''),'et')+buildReliabilitySvg(o))))+
    dv('ps',pnl(`Universe Partition (${tot} &rarr; ${c.ranked} Ranked)`,`${c.watchlist} WL · ${c.early} Early · ${c.set_aside} Set Aside · ${c.live} Live`,pBar)+
      pnl('Named Set-Aside Giants Audit','Excluded by rule (never ranked #1)',tbl(['Protocol (Slug)','Lane','>TVL','Rule'],gRows,'et')+gNote)))+
    pnl('What-If Sensitivity Sandbox','Live RadarModel.simulateWhatIf()',dv('sbc',sb('TVL Slope','sbSlope',st.sbSlope,-.25,.35,.05,'')+sb('Category Wt','sbCat',st.sbCat,0,2,.2,'x')+sb('7d Flow Tilt','sbGrowth',st.sbGrowth,-.5,1,.1,'')+sb('Age Tilt','sbAge',st.sbAge,-.3,.5,.05,''))+
      tbl(['Sim Rank','Protocol','>Canonical','>Simulated','>Change'],sim.map((s)=>`<tr><td class="nm">#${s.sim_rank} ${sp(s.rank_shift>0?'fp':s.rank_shift<0?'fn':'fa',`(${s.rank_shift===0?'—':(s.rank_shift>0?'+':'')+s.rank_shift})`)}</td><td><strong>${E(s.name)}</strong> ${bdg('ct',E(s.category))}</td><td class="rn">${U(s.base_val)}</td><td class="rn"><strong>${U(s.sim_val)}</strong></td><td class="rn">${P(s.delta_pct)}</td></tr>`).join('')));
}

function sync(){
  ['search','cohort','category','chain','odds','sort'].forEach((k)=>{$('f-'+k).value=st[k];});
  Q('.sbtn[data-flow]').forEach((b)=>b.classList.toggle('on',b.dataset.flow===st.flow));
  Q('.pbtn[data-preset]').forEach((b)=>b.classList.toggle('on',b.dataset.preset===st.preset));
}
function switchTab(t){
  st.tab=t;Q('.tbtn').forEach((b)=>b.classList.toggle('on',b.dataset.tab===t));
  ['board','setaside','live','evidence'].forEach((k)=>{$('v-'+k).hidden=k!==t;});
  ({board:renderBoard,setaside:renderSetAside,live:renderLive,evidence:renderEvidence})[t]();
}
function applyPreset(name){
  Object.assign(st,{search:'',category:'all',chain:'all',odds:'all',cohort:'all',flow:'all',sort:'rank',dir:1,preset:name||''});
  if(name==='early-inflow'){st.cohort='early';st.flow='inflow';}
  else if(name==='high-odds-wl'){st.cohort='watchlist';st.odds='High';st.sort='odds';}
  else if(name==='low-gas')st.sort='gas';
  sync();switchTab('board');
}
function applyHash(){
  const h=(window.location.hash||'').replace(/^#/,'');
  if(h.startsWith('detail=')){const sl=decodeURIComponent(h.slice(7));if(byS[sl]){st.slug=sl;renderBoard();renderDetail();return;}}
  st.slug=null;renderDetail();
  if(h==='filter=early-inflow')applyPreset('early-inflow');
  else if(h==='view=evidence'||h==='tab=evidence')switchTab('evidence');
  else if(['tab=setaside','tab=live'].includes(h))switchTab(h.slice(4));
  else switchTab('board');
}

const c=D.meta.counts;
$('sub').textContent=`Snapshot ${D.meta.as_of} · ${D.meta.total_protocols} DefiLlama >=$5M (${c.watchlist} Watchlist + ${c.early} Early | ${c.set_aside} Set Aside | ${c.live} Live)`;
$('c-board').textContent=c.ranked;$('c-sa').textContent=c.set_aside;$('c-live').textContent=c.live;
const cats=Object.create(null),chs=Object.create(null);
D.rows.forEach((r)=>{cats[r.category]=(cats[r.category]||0)+1;r.chains.forEach((x)=>{chs[x]=(chs[x]||0)+1;});});
const fill=(sel,m)=>Object.keys(m).sort((a,b)=>m[b]-m[a]||a.localeCompare(b)).forEach((k)=>{const o=document.createElement('option');o.value=k;o.textContent=`${k} (${m[k]})`;sel.appendChild(o);});
fill($('f-category'),cats);fill($('f-chain'),chs);

document.addEventListener('click',(e)=>{
  const t=e.target,ds=t.dataset;
  const tab=t.closest('[data-tab]');if(tab){st.slug=null;renderDetail();switchTab(tab.dataset.tab);return;}
  const fl=t.closest('[data-flow]');if(fl){st.flow=fl.dataset.flow;st.preset='';sync();renderBoard();return;}
  const pr=t.closest('[data-preset]');if(pr){applyPreset(pr.dataset.preset);return;}
  if(t.id==='f-reset'){applyPreset('');return;}
  if(ds.clear){st[ds.clear]=(ds.clear==='search'||ds.clear==='preset')?'':'all';sync();renderBoard();return;}
  const th=t.closest('#btbl th[data-col]');if(th){const col=th.dataset.col;if(st.sort===col)st.dir*=-1;else{st.sort=col;st.dir=1;}sync();renderBoard();return;}
  const tr=t.closest('#btbody tr[data-slug]');if(tr){st.slug=tr.dataset.slug;renderDetail();return;}
  if(t.id==='dbd'||t.id==='bclose'){st.slug=null;renderDetail();return;}
  if(ds.jump&&byS[ds.jump]){st.slug=ds.jump;renderDetail();return;}
  if(ds.cap&&st.slug){st.cap=Number(ds.cap);if($('csl'))$('csl').value=st.cap;renderCalc(byS[st.slug]);return;}
  if(ds.sa){st.saF=ds.sa;renderSetAside();return;}
  if(ds.lf){st.liveF=ds.lf;renderLive();}
});
document.addEventListener('input',(e)=>{
  const t=e.target;
  if(t.id==='f-search'){st.search=t.value;renderBoard();}
  else if(t.id==='csl'&&st.slug){st.cap=Number(t.value);renderCalc(byS[st.slug]);}
  else if(t.id==='live-q'){st.liveQ=t.value;renderLive();}
  else if(t.dataset.sb){st[t.dataset.sb]=Number(t.value);renderEvidence();}
});
document.addEventListener('change',(e)=>{
  const id=e.target.id;
  if(['f-cohort','f-category','f-chain','f-odds','f-sort'].includes(id)){st[id.slice(2)]=e.target.value;if(id==='f-cohort')st.preset='';if(id==='f-sort')st.dir=1;sync();renderBoard();}
});
document.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&st.slug){st.slug=null;renderDetail();}});
window.addEventListener('hashchange',applyHash);
applyHash();
})();
