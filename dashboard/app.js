/* Meridian Token Radar — Interactive UI Controller */
(function () {
  'use strict';
  const D = window.__RADAR_DATA__, M = window.RadarModel; if (!D || !M) return;
  const st = { tab: 'board', search: '', cohort: 'all', category: 'all', chain: 'all', flow: 'all', odds: 'all', sort: 'rank', dir: 1, preset: '', slug: null, cap: 2000, saF: 'all', liveF: 'peers', liveQ: '', sbSlope: 0, sbCat: 1, sbGrowth: 0, sbAge: 0 };
  const lMn = Math.log10(5e5), lMx = Math.log10(8e8), byS = Object.create(null); D.rows.forEach((r) => { byS[r.slug] = r; });
  const $ = (id) => document.getElementById(id), Q = (s) => document.querySelectorAll(s);
  const E = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const U = (n) => n == null || !isFinite(n) ? '—' : n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${Math.round(n / 1e3)}K` : `$${Math.round(n)}`;
  const P = (v) => v == null || !isFinite(v) ? '<span class="fa">—</span>' : `<span class="${v >= 0 ? 'fp' : 'fn'}">${v >= 0 ? '+' : ''}${v.toFixed(1)}%</span>`;
  const med = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const bdg = (c, t) => `<span class="b b-${c}">${t}</span>`;
  const kpi = (l, v, t, s, h) => `<div class="kc${h ? ' hi' : ''}"><div class="kl">${l}</div><div class="kv">${v} ${t}</div><div class="ks">${s}</div></div>`;
  const dm = (l, v, s, c = '') => `<div class="dm"><div class="dl">${l}</div><div class="dv ${c}">${v}</div><div class="ds">${s}</div></div>`;
  const pnl = (t, n, b) => `<div class="pc"><h3 class="pt">${t} <span class="pno">${n}</span></h3>${b}</div>`;
  const tbl = (cols, b, cls = 'dt') => `<div class="tcard"><table class="${cls}"><thead><tr>${cols.map((c) => c[0] === '>' ? `<th class="rn">${c.slice(1)}</th>` : `<th>${c}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table></div>`;
  const seg = (a, cur, items) => `<div class="seg">${items.map(([k, l]) => `<button class="sbtn${cur === k ? ' on' : ''}" data-${a}="${k}">${l}</button>`).join('')}</div>`;
  const isF = () => Boolean(st.search.trim() || st.cohort !== 'all' || st.category !== 'all' || st.chain !== 'all' || st.flow !== 'all' || st.odds !== 'all' || st.preset === 'low-gas');

  function getFiltered() {
    const q = st.search.trim().toLowerCase(), k = st.sort;
    return D.rows.filter((r) => (st.cohort === 'all' || r.cohort === st.cohort) && (st.category === 'all' || r.category === st.category) && (st.chain === 'all' || r.chains.includes(st.chain)) && (st.flow !== 'inflow' || r.change_7d > 0) && (st.flow !== 'outflow' || r.change_7d < 0) && (st.odds === 'all' || r.odds_tier === st.odds) && (st.preset !== 'low-gas' || r.farm_meta.est_gas_usd <= 3) && (!q || `${r.name} ${r.slug} ${r.category} ${r.chains.join(' ')}`.toLowerCase().includes(q)))
      .sort((a, b) => st.dir * (k === 'rank' ? a.rank - b.rank : k === 'name' ? a.name.localeCompare(b.name) : k === 'category' ? a.category.localeCompare(b.category) || a.rank - b.rank : k === 'tvl' ? b.tvl_usd - a.tvl_usd : k === 'flow' ? (b.change_7d ?? -9999) - (a.change_7d ?? -9999) : k === 'odds' ? b.token_odds_pct - a.token_odds_pct || a.rank - b.rank : k === 'ev' ? b.odds_weighted_ev_usd - a.odds_weighted_ev_usd : a.farm_meta.est_gas_usd - b.farm_meta.est_gas_usd || a.rank - b.rank));
  }

  function renderBoard() {
    const rows = getFiltered(), c = D.meta.counts, v = D.model_evidence.value, o = D.model_evidence.odds;
    const mV = med(rows.map((r) => r.implied_value_usd)), mG = med(rows.map((r) => r.farm_meta.est_gas_usd));
    const tT = rows.reduce((s, r) => s + r.tvl_usd, 0), mF = med(rows.filter((r) => r.change_7d !== null).map((r) => r.change_7d));
    $('kpis').innerHTML =
      kpi('Watchlist &amp; Early', `${c.watchlist}/${c.watchlist}`, `<span class="kd pos">+${c.early} Early</span>`, `100% watchlist · ${c.parent_inferred} parent &gt;=$50M set aside`) +
      kpi('Value Model (Dual-CV)', `+${v.loo_r2.toFixed(3)}`, '<span class="kd pos">LOO R&sup2;</span>', `vs ${v.ablation[0].loo_r2.toFixed(3)} starter · ${v.peer_count} peers · 80% band`) +
      kpi('Separate Launch Odds', o.loo_auc.toFixed(3), '<span class="kd bl">LOO AUC</span>', `Brier ${o.loo_brier.toFixed(3)} · ${o.sample_count} standalone · Separate`) +
      (isF() ? kpi(`Active Screen (${rows.length}/${c.ranked})`, U(tT), `<span class="kd ${mF >= 0 ? 'pos' : 'am'}">${mF >= 0 ? '+' : ''}${mF.toFixed(1)}% med 7d</span>`, `Med. implied ${U(mV)} · Med. gas ~$${Math.round(mG)}`, 1)
        : kpi('Farm Execution', `~$${Math.round(mG)}`, '<span class="kd pos">~12m setup</span>', `Cheapest chain across ${c.ranked} plans · Med. ${U(mV)}`));

    const ch = [];
    if (st.cohort !== 'all') ch.push(['cohort', 'Lane: ' + (st.cohort === 'watchlist' ? 'Watchlist >=$50M' : 'Early <$50M')]);
    if (st.flow !== 'all') ch.push(['flow', '7d: ' + (st.flow === 'inflow' ? 'Positive (>0%)' : 'Negative (<0%)')]);
    if (st.category !== 'all') ch.push(['category', st.category]);
    if (st.chain !== 'all') ch.push(['chain', st.chain]);
    if (st.odds !== 'all') ch.push(['odds', 'Odds: ' + st.odds]);
    if (st.preset === 'low-gas') ch.push(['preset', 'Gas <= $3']);
    if (st.search.trim()) ch.push(['search', `"${st.search.trim()}"`]);
    $('chips').hidden = !ch.length;
    $('chips').innerHTML = ch.length ? ch.map(([k, l]) => `<span class="ch">${E(l)} <button data-clear="${k}">&times;</button></span>`).join('') + `<span class="cm">${rows.length} matching · Med. ${U(mV)} · ${rows.filter((r) => r.odds_tier === 'High').length} High-Odds</span>` : '';

    const arr = st.dir === 1 ? ' &darr;' : ' &uarr;';
    Q('#btbl th[data-col]').forEach((th) => {
      const col = th.getAttribute('data-col'), act = col === st.sort && !(col === 'rank' && th.classList.contains('crk'));
      th.classList.toggle('srt', act); th.innerHTML = th.getAttribute('data-l') + (act ? arr : '');
    });
    $('fsum').textContent = `Showing ${rows.length} of ${D.rows.length} pre-token protocols`;
    if (!rows.length) { $('btbody').innerHTML = '<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--m)">No matches. Click Reset All.</td></tr>'; return; }

    const pos = (x) => ((Math.log10(Math.max(1e5, x)) - lMn) / (lMx - lMn)) * 100;
    $('btbody').innerHTML = rows.map((r) => {
      const o = r.odds_tier === 'High' ? 'h' : r.odds_tier === 'Moderate' ? 'm' : 'e', fm = r.farm_meta;
      const lo = Math.max(0, Math.min(96, pos(r.implied_p10_usd))), hi = Math.max(lo + 4, Math.min(100, pos(r.implied_p90_usd))), pt = Math.max(2, Math.min(98, pos(r.implied_value_usd)));
      return `<tr data-slug="${E(r.slug)}"><td class="crk"><span class="rk">#${r.rank}</span></td><td><div class="pm"><span class="pn">${E(r.name)}</span>${bdg(r.in_watchlist ? 'wl' : 'ea', r.in_watchlist ? 'Watchlist' : 'Early')}</div><div class="mt">${E(fm.primary_chain)} · ${r.chains.length} ch · ${r.age_days === null ? 'Age n/a' : r.age_days + 'd'}</div></td><td>${bdg('ct', E(r.category))}</td><td class="rn nm">${U(r.tvl_usd)}</td><td class="rn nm">${P(r.change_7d)}</td><td><div class="vc"><div class="vt"><span class="vm">${U(r.implied_value_usd)}</span><span class="vr">${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)}</span></div><div class="btk"><div class="bsp" style="left:${lo.toFixed(1)}%;width:${(hi - lo).toFixed(1)}%"></div><div class="bdt" style="left:${pt.toFixed(1)}%"></div></div></div></td><td class="oc"><div class="ot"><span class="op o${o}">${r.token_odds_pct}% ${r.odds_tier}</span><span class="ov">EV ${U(r.odds_weighted_ev_usd)}</span></div><div class="ob"><div class="of of${o}" style="width:${r.token_odds_pct}%"></div></div></td><td class="fc"><div class="ft2"><span class="fch">${E(fm.primary_chain)}</span><span class="fco">${E(fm.gas_range_label)} · ~${fm.setup_mins}m</span></div><div class="fs">Cap ${E(fm.rec_capital_label)} · ${fm.horizon_days}d &rarr;</div></td></tr>`;
    }).join('');
  }

  function buildScatterSvg(r) {
    const W = 600, H = 264, pL = 54, pR = 18, pT = 18, pB = 34, x0 = 6.5, x1 = 10.3, y0 = 5, y1 = 10.3;
    const sx = (v) => pL + ((Math.log10(Math.max(1e5, v)) - x0) / (x1 - x0)) * (W - pL - pR), sy = (v) => H - pB - ((Math.log10(Math.max(1e5, v)) - y0) / (y1 - y0)) * (H - pT - pB);
    const f = (n) => n.toFixed(1), ln = (a, b, c, d, s, w = 1, da = '') => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" stroke="${s}" stroke-width="${w}"${da ? ` stroke-dasharray="${da}"` : ''}/>`;
    const tx = (x, y, t, a = 'start', c = '#6B7280', s = 10, ex = '') => `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" font-size="${s}" fill="${c}"${ex}>${t}</text>`;
    const ci = (x, y, rad, fl, ex = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${rad}" fill="${fl}"${ex}/>`;
    const { beta: [b0, b1], conformal_q10: q10, conformal_q90: q90 } = D.model_evidence.value;
    const cS = Math.log(Math.max(0.05, r.category_mult)), xL = 10 ** x0, xH = 10 ** x1, pr = (x, q) => Math.exp(b0 + b1 * Math.log(x) + cS + q);
    const poly = [[xL, q90], [xH, q90], [xH, q10], [xL, q10]].map(([x, q]) => `${f(sx(x))},${f(sy(pr(x, q)))}`).join(' ');
    const g = [...[[1e7, '$10M'], [1e8, '$100M'], [1e9, '$1B'], [1e10, '$10B']].map(([v, l]) => ln(sx(v), pT, sx(v), H - pB, '#EAE5DA') + tx(sx(v), H - pB + 14, l, 'middle', '#6B7280', 10, ' font-family="monospace"')), ...[[1e6, '$1M'], [1e7, '$10M'], [1e8, '$100M'], [1e9, '$1B'], [1e10, '$10B']].map(([v, l]) => ln(pL, sy(v), W - pR, sy(v), '#EAE5DA') + tx(pL - 7, sy(v) + 3, l, 'end', '#6B7280', 10, ' font-family="monospace"'))].join('');
    const oth = [], same = [];
    D.scatter_peers.forEach((p) => { (p.category === r.category ? same : oth).push(p.category === r.category ? ci(sx(p.tvl_usd), sy(p.mcap_usd), 4.3, '#1D4ED8', ' stroke="#FFF" stroke-width="1.2"') : ci(sx(p.tvl_usd), sy(p.mcap_usd), 2.7, '#B8C0CC', ' opacity=".72"')); });
    const px = sx(r.tvl_usd), py = sy(r.implied_value_usd), p1 = Math.min(H - pB - 2, sy(r.implied_p10_usd)), p9 = Math.max(pT + 2, sy(r.implied_p90_usd));
    const rt = px < W - 170, lx = rt ? px + 11 : px - 11, an = rt ? 'start' : 'end';
    return `<svg class="ssvg" viewBox="0 0 ${W} ${H}" role="img"><defs><clipPath id="sc"><rect x="${pL}" y="${pT}" width="${W - pL - pR}" height="${H - pT - pB}"/></clipPath></defs>${g}<g clip-path="url(#sc)"><polygon points="${poly}" fill="rgba(13,122,95,.10)"/>${ln(sx(xL), sy(pr(xL, 0)), sx(xH), sy(pr(xH, 0)), '#0D7A5F', 1.6, '4 3')}${oth.join('')}${same.join('')}${ln(px, p9, px, p1, '#0D7A5F', 2.2)}${ln(px - 5, p9, px + 5, p9, '#0D7A5F', 1.6)}${ln(px - 5, p1, px + 5, p1, '#0D7A5F', 1.6)}${ci(px, py, 6, '#0D7A5F', ' stroke="#FFF" stroke-width="2"')}</g><rect x="${pL + 8}" y="${pT + 6}" width="322" height="20" rx="4" fill="#FFF" fill-opacity=".92" stroke="#EAE5DA"/>${ci(pL + 18, pT + 16, 3.5, '#1D4ED8')}${tx(pL + 25, pT + 19.5, `${r.peer_count} ${E(r.category)} peers`, 'start', '#14181F', 9.5)}${ci(pL + 132, pT + 16, 2.7, '#B8C0CC')}${tx(pL + 139, pT + 19.5, `${92 - r.peer_count} other peers`, 'start', '#6B7280', 9.5)}${ci(pL + 228, pT + 16, 3.8, '#0D7A5F')}${tx(pL + 236, pT + 19.5, 'Target + 80% band', 'start', '#0D7A5F', 9.5)}<rect x="${f(rt ? lx - 4 : lx - 134)}" y="${f(py - 18)}" width="138" height="31" rx="4" fill="#FFF" stroke="#0D7A5F"/>${tx(rt ? lx + 2 : lx - 6, py - 6, E(r.name.slice(0, 18)), an, '#14181F', 10.5, ' font-weight="700"')}${tx(rt ? lx + 2 : lx - 6, py + 7, `Implied ${U(r.implied_value_usd)}`, an, '#0D7A5F', 9.5, ' font-family="monospace"')}${tx((pL + W - pR) / 2, H - 5, 'Protocol TVL (log scale)', 'middle', '#475467', 10, ' font-weight="600"')}${tx(13, (pT + H - pB) / 2, 'Market Cap / Implied Value', 'middle', '#475467', 10, ` font-weight="600" transform="rotate(-90 13 ${(pT + H - pB) / 2})"`) }</svg>`;
  }

  function renderCalc(r) {
    const cap = st.cap, gas = r.farm_meta.est_gas_usd, drag = (gas / Math.max(1, cap)) * 100, p5 = r.implied_value_usd * 0.05, pro = (cap / Math.max(1, r.tvl_usd)) * p5, be = (gas / Math.max(1, p5)) * 100;
    const bx = (k, v) => `<div class="cs"><div class="ck">${k}</div><div class="cv">${v}</div></div>`;
    if ($('cst')) $('cst').innerHTML = bx('Est. Gas', `$${gas.toFixed(2)}`) + bx('Gas Drag', `${drag.toFixed(2)}%`) + bx('5% TGE Pro-Rata', U(pro)) + bx('Breakeven Pool', be < 0.001 ? '<0.001%' : be.toFixed(4) + '%');
    if ($('clbl')) $('clbl').textContent = U(cap);
    Q('#dsh [data-cap]').forEach((b) => b.classList.toggle('cap', Number(b.getAttribute('data-cap')) === cap));
  }

  function renderDetail() {
    const bd = $('dbd'), sh = $('dsh');
    if (!st.slug || !byS[st.slug]) { bd.hidden = true; return; }
    const r = byS[st.slug]; st.cap = r.farm_meta.rec_capital_usd;
    const pv = r.rank > 1 ? D.rows[r.rank - 2].slug : null, nx = r.rank < D.rows.length ? D.rows[r.rank].slug : null;
    const oC = r.odds_tier === 'High' ? 'oh' : r.odds_tier === 'Moderate' ? 'om' : 'oe';
    const fL = { age: 'Age', tvl: 'TVL Scale', growth: '7d Flow', catEB: 'Category', chains: 'Chains' };
    const wf = (l, v) => `<div class="wf"><span>${l}</span><span class="nm">${v}</span></div>`;
    const drvs = r.odds_drivers.map((d) => { const v = d.delta_logit, w = Math.min(48, Math.abs(v) * 28), l = v >= 0 ? 50 : 50 - w, c = v >= 0 ? '#1D4ED8' : '#B91C1C'; return `<div class="dr"><span>${E(fL[d.feature] || d.feature)}</span><div class="dbw"><div class="dz"></div><div class="db" style="left:${l.toFixed(1)}%;width:${w.toFixed(1)}%;background:${c}"></div></div><span class="nm" style="text-align:right;color:${c}">${v >= 0 ? '+' : ''}${v.toFixed(2)}</span></div>`; }).join('');
    const steps = r.farm_steps.map((txt, i) => { const m = r.farm_meta.step_tags[i] || { tag: 'Step ' + (i + 1), cost: '', time: '' }; return `<li class="si"><div class="shd"><span class="snm">STEP ${i + 1} · ${E(m.tag.toUpperCase())}</span><div class="sp">${m.cost ? `<span class="pl plc">${E(m.cost)}</span>` : ''}${m.time ? `<span class="pl">${E(m.time)}</span>` : ''}</div></div><div class="sbd">${E(txt)}</div></li>`; }).join('');
    bd.hidden = false;
    sh.innerHTML =
      `<div class="dh"><div class="dhl"><button id="bclose" class="bbk">&larr; Board</button><span class="rk" style="font-size:16px">#${r.rank}</span><h2 class="dti">${E(r.name)}</h2>${bdg(r.in_watchlist ? 'wl' : 'ea', r.in_watchlist ? 'Watchlist &gt;=$50M' : 'Early &lt;$50M')}${bdg('ct', E(r.category))}</div><div class="dn">${pv ? `<button class="bbk" data-jump="${E(pv)}">&larr; #${r.rank - 1}</button>` : ''}${nx ? `<button class="bbk" data-jump="${E(nx)}">#${r.rank + 1} &rarr;</button>` : ''}</div></div>` +
      `<div class="dms">${dm('Implied Value', `<span style="color:var(--em)">${U(r.implied_value_usd)}</span>`, `80% Band: ${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)}`)}${dm('Launch Odds', `${r.token_odds_pct}% ${r.odds_tier}`, `EV: ${U(r.odds_weighted_ev_usd)}`, oC)}${dm('TVL', U(r.tvl_usd), `7d: ${P(r.change_7d)}`)}${dm('Tenure', r.age_days === null ? 'Unreported' : `${r.age_days}d`, `Listed: ${E(r.listed_at || 'n/a')}`)}${dm('Execution', E(r.farm_meta.primary_chain), `${E(r.farm_meta.gas_range_label)} · ~${r.farm_meta.setup_mins}m`)}${dm(`Chains (${r.chains.length})`, `<span style="font:600 12px var(--sn)">${E(r.chains.slice(0, 4).join(', '))}${r.chains.length > 4 ? ' +' + (r.chains.length - 4) : ''}</span>`, `Peer med: ${r.peer_median_ratio.toFixed(2)}x`)}</div>` +
      `<div class="dg"><div class="ps">${pnl('Empirical Calibration', '92 peers · OLS + Category EB', buildScatterSvg(r))}${pnl('Model Decomposition', 'Value &amp; odds fitted independently', `<div class="dcg"><div class="dcb"><div class="dch">Value Waterfall</div>${wf(`TVL Base (b1=${D.model_evidence.value.beta[1].toFixed(2)})`, U(r.base_tvl_value_usd))}${wf(`Category EB (${r.peer_count} peers)`, `&times;${r.category_mult.toFixed(2)}`)}${wf('80% Conformal', `${U(r.implied_p10_usd)}–${U(r.implied_p90_usd)}`)}${wf('Implied Value', `<span style="color:var(--em)">${U(r.implied_value_usd)}</span>`)}</div><div class="dcb"><div class="dch">Separate Odds Drivers</div>${drvs}<div style="font-size:10.5px;color:var(--m);margin-top:5px">Prior ${D.model_evidence.odds.prior_pct}% &rarr; <strong>${r.token_odds_pct}%</strong>. Separate.</div></div></div>`)}</div>` +
      `<div class="ps">${pnl('Concrete Farm Playbook', `Cap ${E(r.farm_meta.rec_capital_label)} · ${r.farm_meta.horizon_days}d`, `<ol class="sl">${steps}</ol>`)}${pnl('Capital &amp; Gas Breakeven', `5% TGE (${U(r.implied_value_usd * 0.05)})`, `<div class="cctl">${[500, 2000, 5000, 15000].map((v) => `<button class="pbtn" data-cap="${v}">$${v.toLocaleString()}</button>`).join('')}<input id="csl" class="csl" type="range" min="250" max="50000" step="250" value="${st.cap}"><strong id="clbl" class="nm">${U(st.cap)}</strong></div><div id="cst" class="cg"></div>`)}</div></div>`;
    renderCalc(r);
  }

  function renderSetAside() {
    const c = D.meta.counts, list = D.set_aside.filter((x) => st.saF === 'all' || x.cohort === st.saF);
    $('v-setaside').innerHTML = `<div class="sbn"><div><h2>Set-Aside Audit (${c.set_aside})</h2><p>${c.parent_inferred} parent-linked (&gt;=$50M off watchlist) + ${c.excluded} structural exclusions.</p></div>${seg('sa', st.saF, [['all', `All (${c.set_aside})`], ['parent_inferred', `Parent (${c.parent_inferred})`], ['excluded', `Structural (${c.excluded})`]])}</div>` +
      tbl(['Protocol', 'Cohort', 'Category', '>TVL', '>7d &Delta;', 'Reason'], list.map((p) => `<tr><td><strong>${E(p.name)}</strong><div class="mt">${E(p.slug)}</div></td><td>${bdg(p.cohort === 'parent_inferred' ? 'pr' : 'ex', p.cohort === 'parent_inferred' ? 'Parent >=$50M' : 'Structural')}</td><td>${bdg('ct', E(p.category))}</td><td class="rn nm">${U(p.tvl_usd)}</td><td class="rn nm">${P(p.change_7d)}</td><td>${E(p.exclude_reason)}</td></tr>`).join(''));
  }

  function renderLive() {
    const c = D.meta.counts, q = st.liveQ.trim().toLowerCase(), ps = new Set(D.scatter_peers.map((p) => p.slug));
    const list = D.live_benchmarks.filter((p) => (st.liveF !== 'peers' || ps.has(p.slug)) && (st.liveF !== 'valued' || p.mcap_usd > 0) && (!q || `${p.name} ${p.symbol || ''} ${p.category}`.toLowerCase().includes(q))).slice(0, 150);
    $('v-live').innerHTML = `<div class="sbn"><div><h2>Live-Token Benchmarks (${c.live})</h2><p>${c.live_peers} standalone valued peers calibrate the implied value model.</p></div><div class="row"><input id="live-q" class="inp" style="width:165px;flex:none" placeholder="Filter tickers..." value="${E(st.liveQ)}">${seg('lf', st.liveF, [['peers', '92 Peers'], ['valued', '128 Valued'], ['all', 'All 416']])}</div></div>` +
      tbl(['Protocol', 'Category', '>TVL', '>MCap', '>MCap/TVL', '>7d &Delta;'], list.map((p) => `<tr><td><strong>${E(p.name)}</strong> ${p.symbol ? `<span class="pl">${E(p.symbol)}</span>` : ''}${ps.has(p.slug) ? ' ' + bdg('pr', 'Peer') : ''}</td><td>${bdg('ct', E(p.category))}</td><td class="rn nm">${U(p.tvl_usd)}</td><td class="rn nm">${U(p.mcap_usd)}</td><td class="rn nm">${p.mcap_usd > 0 && p.tvl_usd > 0 ? (p.mcap_usd / p.tvl_usd).toFixed(2) + 'x' : '—'}</td><td class="rn nm">${P(p.change_7d)}</td></tr>`).join(''));
  }

  function renderEvidence() {
    const v = D.model_evidence.value, o = D.model_evidence.odds;
    const sim = M.simulateWhatIf(D, { slopeDelta: st.sbSlope, catWeight: st.sbCat, growthTilt: st.sbGrowth, ageTilt: st.sbAge }).slice(0, 12);
    const sb = (l, k, val, mn, mx, sp, sf) => `<div class="sb"><label><span>${l}</span><span class="nm">${val.toFixed(sp >= 0.1 ? 1 : 2)}${sf}</span></label><input type="range" data-sb="${k}" min="${mn}" max="${mx}" step="${sp}" value="${val}"></div>`;
    const ev = (a, ks) => `<tr><td>${E(a.label)}</td>${ks.map((k) => `<td class="nm">${a[k].toFixed(4)}</td>`).join('')}<td class="${a.kept ? 'kp' : 'rj'}">${a.kept ? 'KEPT' : 'REJECTED'}</td></tr>`;
    $('v-evidence').innerHTML = `<div class="evg">${pnl('Model A: Value Dual-CV', '92 peers', tbl(['Term', 'LOO RMSE', 'LOO R&sup2;', '5F RMSE', '5F R&sup2;', 'Gate'], v.ablation.map((a) => ev(a, ['loo_rmse', 'loo_r2', 'cv5_rmse', 'cv5_r2'])).join(''), 'et'))}${pnl('Model B: Odds Dual-CV', '422 standalone', tbl(['Term', 'LOO Loss', 'LOO AUC', '5F Loss', '5F AUC', 'Gate'], o.ablation.map((a) => ev(a, ['loo_logloss', 'loo_auc', 'cv5_logloss', 'cv5_auc'])).join(''), 'et'))}</div>` +
      pnl('What-If Sensitivity Sandbox', 'Live RadarModel.simulateWhatIf()', `<div class="sbc">${sb('TVL Slope', 'sbSlope', st.sbSlope, -0.25, 0.35, 0.05, '')}${sb('Category Wt', 'sbCat', st.sbCat, 0, 2, 0.2, 'x')}${sb('7d Flow Tilt', 'sbGrowth', st.sbGrowth, -0.5, 1, 0.1, '')}${sb('Age Tilt', 'sbAge', st.sbAge, -0.3, 0.5, 0.05, '')}</div>` +
        tbl(['Sim Rank', 'Protocol', '>Canonical', '>Simulated', '>Change'], sim.map((s) => `<tr><td class="nm">#${s.sim_rank} <span class="${s.rank_shift > 0 ? 'fp' : s.rank_shift < 0 ? 'fn' : 'fa'}">(${s.rank_shift === 0 ? '—' : (s.rank_shift > 0 ? '+' : '') + s.rank_shift})</span></td><td><strong>${E(s.name)}</strong> ${bdg('ct', E(s.category))}</td><td class="rn nm">${U(s.base_val)}</td><td class="rn nm"><strong>${U(s.sim_val)}</strong></td><td class="rn nm">${P(s.delta_pct)}</td></tr>`).join('')));
  }

  function sync() {
    ['search', 'cohort', 'category', 'chain', 'odds', 'sort'].forEach((k) => { $('f-' + k).value = st[k]; });
    Q('.sbtn[data-flow]').forEach((b) => b.classList.toggle('on', b.getAttribute('data-flow') === st.flow));
    Q('.pbtn[data-preset]').forEach((b) => b.classList.toggle('on', b.getAttribute('data-preset') === st.preset));
  }
  function switchTab(t) {
    st.tab = t; Q('.tbtn').forEach((b) => b.classList.toggle('on', b.getAttribute('data-tab') === t));
    ['board', 'setaside', 'live', 'evidence'].forEach((k) => { $('v-' + k).hidden = k !== t; });
    ({ board: renderBoard, setaside: renderSetAside, live: renderLive, evidence: renderEvidence })[t]();
  }
  function applyPreset(name) {
    Object.assign(st, { search: '', category: 'all', chain: 'all', odds: 'all', cohort: 'all', flow: 'all', sort: 'rank', dir: 1, preset: name || '' });
    if (name === 'early-inflow') { st.cohort = 'early'; st.flow = 'inflow'; }
    else if (name === 'high-odds-wl') { st.cohort = 'watchlist'; st.odds = 'High'; st.sort = 'odds'; }
    else if (name === 'low-gas') st.sort = 'gas';
    sync(); switchTab('board');
  }
  function applyHash() {
    const h = (window.location.hash || '').replace(/^#/, '');
    if (h.startsWith('detail=')) { const sl = decodeURIComponent(h.slice(7)); if (byS[sl]) { st.slug = sl; renderBoard(); renderDetail(); return; } }
    st.slug = null; renderDetail();
    if (h === 'filter=early-inflow') applyPreset('early-inflow');
    else if (['tab=setaside', 'tab=live', 'tab=evidence'].includes(h)) switchTab(h.slice(4));
    else renderBoard();
  }

  const c = D.meta.counts;
  $('sub').textContent = `Snapshot ${D.meta.as_of} · DefiLlama >=$5M TVL (${D.meta.total_protocols} protocols: ${c.watchlist} Watchlist + ${c.early} Early + ${c.set_aside} Set Aside + ${c.live} Live)`;
  $('c-board').textContent = c.ranked; $('c-sa').textContent = c.set_aside; $('c-live').textContent = c.live;
  const cats = Object.create(null), chs = Object.create(null);
  D.rows.forEach((r) => { cats[r.category] = (cats[r.category] || 0) + 1; r.chains.forEach((x) => { chs[x] = (chs[x] || 0) + 1; }); });
  const fill = (sel, m) => Object.keys(m).sort((a, b) => m[b] - m[a] || a.localeCompare(b)).forEach((k) => { const o = document.createElement('option'); o.value = k; o.textContent = `${k} (${m[k]})`; sel.appendChild(o); });
  fill($('f-category'), cats); fill($('f-chain'), chs);

  document.addEventListener('click', (e) => {
    const t = e.target;
    const tab = t.closest('[data-tab]'); if (tab) { st.slug = null; renderDetail(); switchTab(tab.getAttribute('data-tab')); return; }
    const fl = t.closest('[data-flow]'); if (fl) { st.flow = fl.getAttribute('data-flow'); st.preset = ''; sync(); renderBoard(); return; }
    const pr = t.closest('[data-preset]'); if (pr) { applyPreset(pr.getAttribute('data-preset')); return; }
    if (t.id === 'f-reset') { applyPreset(''); return; }
    const clr = t.getAttribute('data-clear'); if (clr) { st[clr] = (clr === 'search' || clr === 'preset') ? '' : 'all'; sync(); renderBoard(); return; }
    const th = t.closest('#btbl th[data-col]'); if (th) { const col = th.getAttribute('data-col'); if (st.sort === col) st.dir *= -1; else { st.sort = col; st.dir = 1; } sync(); renderBoard(); return; }
    const tr = t.closest('#btbody tr[data-slug]'); if (tr) { st.slug = tr.getAttribute('data-slug'); renderDetail(); return; }
    if (t.id === 'dbd' || t.id === 'bclose') { st.slug = null; renderDetail(); return; }
    const jmp = t.getAttribute('data-jump'); if (jmp && byS[jmp]) { st.slug = jmp; renderDetail(); return; }
    const cap = t.getAttribute('data-cap'); if (cap && st.slug) { st.cap = Number(cap); if ($('csl')) $('csl').value = st.cap; renderCalc(byS[st.slug]); return; }
    const sa = t.getAttribute('data-sa'); if (sa) { st.saF = sa; renderSetAside(); return; }
    const lf = t.getAttribute('data-lf'); if (lf) { st.liveF = lf; renderLive(); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'f-search') { st.search = t.value; renderBoard(); }
    else if (t.id === 'csl' && st.slug) { st.cap = Number(t.value); renderCalc(byS[st.slug]); }
    else if (t.id === 'live-q') { st.liveQ = t.value; renderLive(); }
    else if (t.getAttribute('data-sb')) { st[t.getAttribute('data-sb')] = Number(t.value); renderEvidence(); }
  });
  document.addEventListener('change', (e) => {
    const id = e.target.id;
    if (['f-cohort', 'f-category', 'f-chain', 'f-odds', 'f-sort'].includes(id)) {
      st[id.slice(2)] = e.target.value; if (id === 'f-cohort') st.preset = ''; if (id === 'f-sort') st.dir = 1; sync(); renderBoard();
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.slug) { st.slug = null; renderDetail(); } });
  window.addEventListener('hashchange', applyHash);
  applyHash();
})();
