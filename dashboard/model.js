/* Meridian Token Radar — Empirical Valuation, Launch Odds & Farm Plan Engine */
(function (root) {
  'use strict';
  const EXCL = new Set(['Bridge', 'Canonical Bridge', 'Liquid Staking', 'Liquid Restaking', 'Restaked BTC', 'CEX']);
  const VER = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/, WRAP = /\b(wrapped|staked|staking)\b/i;
  const EXCH = /^(Binance|Coinbase|Bybit|Kraken|Bitget|OKX|Bitfinex|Gemini)\b/i, K = 8;
  const DEF_CH = [0.25, 'low', '~2s', 2.5, 'USDC/WETH'];
  const CHAINS = Object.fromEntries('Solana|.05|sub-cent|~1s|1.5|USDC/SOL;Sui|.05|sub-cent|~1s|2|USDC/SUI;Aptos|.05|sub-cent|~1s|2|USDC/APT;Sei|.08|sub-cent|~1s|2|USDC/SEI;Sonic|.1|ultra-low|~1s|2|USDC/S;Hyperliquid L1|.1|ultra-low|~1s|2.5|USDC/HYPE;Base|.15|ultra-low|~2s|2|USDC/WETH;Monad|.15|ultra-low|~1s|2.5|USDC/WETH;Unichain|.15|ultra-low|~1s|2|USDC/WETH;Polygon|.15|ultra-low|~3s|2|USDC/WETH;Plasma|.15|ultra-low|~2s|2.5|USDC/WETH;Optimism|.2|ultra-low|~2s|2|USDC/WETH;Arbitrum|.25|ultra-low|~1s|2|USDC/WETH;Binance|.25|ultra-low|~3s|2|USDC/BNB;Avalanche|.35|low|~2s|3|USDC/AVAX;Tron|1.5|moderate|~3s|2|USDT/TRX;Bitcoin|8|mainnet|~10m|0|BTC;Ethereum|12|mainnet|~15s|0|USDC/WETH'.split(';').map((s) => { const p = s.split('|'); return [p[0], [+p[1], p[2], p[3], +p[4], p[5]]]; }));

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v), r4 = (v) => Math.round(v * 1e4) / 1e4, r2 = (v) => Math.round(v * 100) / 100;
  const qnt = (s, q) => { if (!s.length) return 0; const p = (s.length - 1) * q, l = Math.floor(p), h = Math.ceil(p); return l === h ? s[l] : s[l] + (s[h] - s[l]) * (p - l); };
  const med = (a) => a.length ? qnt(a.slice().sort((x, y) => x - y), 0.5) : 0;
  const excl = (p) => p.category && EXCL.has(p.category) ? 'Category: ' + p.category : VER.test(p.name) ? 'Versioned suffix' : WRAP.test(p.name) ? 'Wrapped/staked' : EXCH.test(p.name) ? 'Exchange prefix' : null;
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

  function partitionUniverse(snap) {
    const asOf = Date.parse(snap.as_of + 'T00:00:00Z'), fl = snap.floor_usd, wl = new Set(snap.watchlist || []);
    const cohorts = { watchlist: [], early: [], parent_inferred: [], excluded: [], live: [] }, valuePeers = [], oddsSamples = [];
    for (const p of snap.protocols) {
      const hasT = Boolean(p.gecko_id || p.symbol || p.mcap_usd > 0), rs = excl(p), ms = p.listed_at ? Date.parse(p.listed_at + 'T00:00:00Z') : NaN;
      const rec = { ...p, category: p.category || 'Uncategorized', chains: Array.isArray(p.chains) ? p.chains.slice() : [], age_days: Number.isFinite(ms) ? Math.max(0, Math.round((asOf - ms) / 864e5)) : null, exclude_reason: rs, in_watchlist: wl.has(p.slug), cohort: '' };
      if (hasT) { rec.cohort = 'live'; cohorts.live.push(rec); if (!rs && rec.tvl_usd > 0) { oddsSamples.push({ rec, y: 1 }); if (rec.mcap_usd > 0) valuePeers.push(rec); } }
      else if (rec.in_watchlist) { rec.cohort = 'watchlist'; cohorts.watchlist.push(rec); oddsSamples.push({ rec, y: 0 }); }
      else if (rs) { rec.cohort = 'excluded'; cohorts.excluded.push(rec); }
      else if (rec.tvl_usd >= fl) { rec.cohort = 'parent_inferred'; rec.exclude_reason = 'Inferred parentProtocol (>=$50M, off watchlist)'; cohorts.parent_inferred.push(rec); }
      else { rec.cohort = 'early'; cohorts.early.push(rec); oddsSamples.push({ rec, y: 0 }); }
    }
    return { as_of: snap.as_of, floor_usd: fl, total: snap.protocols.length, cohorts, valuePeers, oddsSamples };
  }

  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => r.concat(b[i]));
    for (let c = 0; c < n; c++) {
      let pv = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[pv][c])) pv = r;
      [M[c], M[pv]] = [M[pv], M[c]];
      const d = Math.abs(M[c][c]) < 1e-12 ? 1e-12 : M[c][c];
      for (let r = c + 1; r < n; r++) { const f = M[r][c] / d; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let c = r + 1; c < n; c++) s -= M[r][c] * x[c]; x[r] = Math.abs(M[r][r]) < 1e-12 ? 0 : s / M[r][r]; }
    return x;
  }

  function ols(X, y, rg) {
    const p = X[0].length, A = Array.from({ length: p }, () => new Array(p).fill(0)), b = new Array(p).fill(0);
    for (let i = 0; i < X.length; i++) for (let j = 0; j < p; j++) { b[j] += X[i][j] * y[i]; for (let k = j; k < p; k++) A[j][k] += X[i][j] * X[i][k]; }
    for (let j = 0; j < p; j++) { if (j > 0 && rg) A[j][j] += rg; for (let k = 0; k < j; k++) A[j][k] = A[k][j]; }
    return solve(A, b);
  }

  // Model A: Implied Value (Log-Log TVL OLS + Category EB + Dual-CV + 80% Conformal Band)
  function fitValFold(tr, sp) {
    const aM = med(tr.filter((p) => p.age_days !== null).map((p) => p.age_days)) || 365;
    const row = (r) => { const v = [1, Math.log(Math.max(1, r.tvl_usd))]; if (sp.growth) v.push(cl(r.change_7d ?? 0, -50, 100) / 100); if (sp.age) v.push(Math.log(1 + (r.age_days ?? aM))); if (sp.chains) v.push(Math.log(1 + Math.max(1, r.chains.length))); return v; };
    const X = tr.map(row), y = tr.map((p) => Math.log(p.mcap_usd)), beta = ols(X, y, 1e-6), cs = Object.create(null);
    if (sp.catEB) {
      const sm = Object.create(null), ct = Object.create(null);
      tr.forEach((p, i) => { sm[p.category] = (sm[p.category] || 0) + y[i] - dot(X[i], beta); ct[p.category] = (ct[p.category] || 0) + 1; });
      for (const c of Object.keys(sm)) cs[c] = sm[c] / (ct[c] + K);
    }
    return { beta, cs, row, sp };
  }

  function fitValueModel(peers) {
    const n = peers.length, act = peers.map((p) => Math.log(p.mcap_usd));
    const sc = (pr) => { const mn = act.reduce((a, b) => a + b, 0) / n; let se = 0, st = 0; for (let i = 0; i < n; i++) { se += (act[i] - pr[i]) ** 2; st += (act[i] - mn) ** 2; } return { rmse: r4(Math.sqrt(se / n)), r2: r4(st > 0 ? 1 - se / st : 0) }; };
    const pr = (m, r) => { const base = dot(m.row(r), m.beta), shift = m.sp.catEB ? (m.cs[r.category] || 0) : 0; return { total: base + shift, base, shift }; };
    const ev = (sp) => {
      const lo = peers.map((p, i) => pr(fitValFold(peers.filter((_, j) => j !== i), sp), p).total), c5 = new Array(n);
      for (let f = 0; f < 5; f++) { const m = fitValFold(peers.filter((_, j) => j % 5 !== f), sp); for (let j = f; j < n; j += 5) c5[j] = pr(m, peers[j]).total; }
      const a = sc(lo), b = sc(c5);
      return { loo_rmse: a.rmse, loo_r2: a.r2, cv5_rmse: b.rmse, cv5_r2: b.r2, res: act.map((v, i) => v - lo[i]) };
    };
    const st = sc(peers.map((p) => Math.log(Math.max(1, 0.25 * p.tvl_usd * (1 + cl(p.change_7d ?? 0, -50, 100) / 200) * (0.8 + 0.4 * Math.min(1, (p.age_days ?? 180) / 730))))));
    let sp = { catEB: false, growth: false, age: false, chains: false }, best = ev(sp);
    const ablation = [{ label: 'Starter (0.25*TVL*g*age)', term: 'starter', loo_rmse: st.rmse, loo_r2: st.r2, cv5_rmse: st.rmse, cv5_r2: st.r2, kept: false }, { label: 'Base OLS: ln(TVL)', term: 'base', loo_rmse: best.loo_rmse, loo_r2: best.loo_r2, cv5_rmse: best.cv5_rmse, cv5_r2: best.cv5_r2, kept: true }];
    for (const [k, label] of [['catEB', '+ Category EB (k=8)'], ['growth', '+ 7d TVL Growth'], ['age', '+ Age ln(1+days)'], ['chains', '+ Chain Breadth']]) {
      const t = { ...sp, [k]: true }, e = ev(t), kept = e.loo_rmse < best.loo_rmse - 1e-4 && e.cv5_rmse < best.cv5_rmse - 1e-4;
      ablation.push({ label, term: k, loo_rmse: e.loo_rmse, loo_r2: e.loo_r2, cv5_rmse: e.cv5_rmse, cv5_r2: e.cv5_r2, kept });
      if (kept) { sp = t; best = e; }
    }
    const fit = fitValFold(peers, sp), sR = best.res.slice().sort((a, b) => a - b), q10 = qnt(sR, 0.1), q90 = qnt(sR, 0.9);
    const cR = Object.create(null), allR = peers.map((p) => { const rt = p.mcap_usd / p.tvl_usd; (cR[p.category] ||= []).push(rt); return rt; }), gM = med(allR);
    return {
      spec: sp, beta: fit.beta.map(r4), conformal_q10: r4(q10), conformal_q90: r4(q90), conformal_mult_lo: r4(Math.exp(q10)), conformal_mult_hi: r4(Math.exp(q90)), peer_count: n, global_median_ratio: r4(gM), loo_rmse: best.loo_rmse, loo_r2: best.loo_r2, cv5_rmse: best.cv5_rmse, cv5_r2: best.cv5_r2, ablation,
      predict(rec) { const o = pr(fit, rec), imp = cl(Math.round(Math.exp(o.total)), 1, 1e14), cp = cR[rec.category] || []; return { implied_value_usd: imp, implied_p10_usd: Math.max(1, Math.round(Math.exp(o.total + q10))), implied_p90_usd: Math.max(imp, Math.round(Math.exp(o.total + q90))), base_tvl_value_usd: Math.max(1, Math.round(Math.exp(o.base))), category_mult: r4(Math.exp(o.shift)), peer_count: cp.length, peer_median_ratio: r4(cp.length ? med(cp) : gM) }; }
    };
  }

  // Model B: Separate Token-Launch Odds (L2 Logistic Regression + Dual-CV Gate)
  const sig = (z) => (z > 30 ? 1 - 1e-13 : z < -30 ? 1e-13 : 1 / (1 + Math.exp(-z)));
  function clsScore(ys, ps) {
    let br = 0, ll = 0, pos = 0, neg = 0, rs = 0;
    ys.forEach((y, i) => { const p = cl(ps[i], 1e-6, 1 - 1e-6); br += (y - p) ** 2; ll -= y * Math.log(p) + (1 - y) * Math.log(1 - p); });
    const pr = ys.map((y, i) => [ps[i], y]).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < pr.length;) { let j = i; while (j < pr.length && pr[j][0] === pr[i][0]) j++; const av = (i + 1 + j) / 2; for (let k = i; k < j; k++) if (pr[k][1]) { pos++; rs += av; } else neg++; i = j; }
    return { brier: r4(br / ys.length), logloss: r4(ll / ys.length), auc: r4(pos && neg ? (rs - pos * (pos + 1) / 2) / (pos * neg) : 0.5) };
  }

  function fitLogitFold(tr, sp) {
    const n = tr.length, cP = Object.create(null), cC = Object.create(null), ages = []; let pT = 0;
    for (const s of tr) { if (s.rec.age_days !== null) ages.push(s.rec.age_days); pT += s.y; cP[s.rec.category] = (cP[s.rec.category] || 0) + s.y; cC[s.rec.category] = (cC[s.rec.category] || 0) + 1; }
    const aM = med(ages) || 365, prior = cl(pT / Math.max(1, n), 0.05, 0.95), pL = Math.log(prior / (1 - prior)), cLO = Object.create(null);
    for (const c of Object.keys(cC)) { const pr = cl((cP[c] + K * prior) / (cC[c] + K), 0.05, 0.95); cLO[c] = Math.log(pr / (1 - pr)) - pL; }
    const feats = ['age', 'tvl', 'growth', 'catEB', 'chains'].filter((k) => sp[k]);
    const raw = (r) => feats.map((f) => f === 'age' ? Math.log(1 + (r.age_days ?? aM)) : f === 'tvl' ? Math.log(Math.max(1, r.tvl_usd)) : f === 'growth' ? cl(r.change_7d ?? 0, -50, 100) / 100 : f === 'catEB' ? (cLO[r.category] || 0) : Math.log(1 + Math.max(1, r.chains.length)));
    const p = feats.length, rX = tr.map((s) => raw(s.rec));
    const mn = Array.from({ length: p }, (_, j) => rX.reduce((s, r) => s + r[j], 0) / n);
    const sd = Array.from({ length: p }, (_, j) => Math.sqrt(rX.reduce((s, r) => s + (r[j] - mn[j]) ** 2, 0) / n) || 1);
    const X = rX.map((rv) => [1].concat(rv.map((v, j) => (v - mn[j]) / sd[j]))), d = p + 1, w = new Array(d).fill(0), lam = 0.5;
    w[0] = pL;
    for (let it = 0; it < 12; it++) {
      const g = new Array(d).fill(0), H = Array.from({ length: d }, () => new Array(d).fill(0));
      for (let i = 0; i < n; i++) { const xr = X[i], pr = sig(dot(xr, w)), e = pr - tr[i].y, wt = Math.max(1e-5, pr * (1 - pr)); for (let j = 0; j < d; j++) { g[j] += e * xr[j]; for (let k = j; k < d; k++) H[j][k] += wt * xr[j] * xr[k]; } }
      for (let j = 0; j < d; j++) { if (j > 0) { g[j] += lam * w[j]; H[j][j] += lam; } else H[0][0] += 1e-6; for (let k = 0; k < j; k++) H[j][k] = H[k][j]; }
      const st = solve(H, g); let mx = 0; for (let j = 0; j < d; j++) { w[j] -= st[j]; mx = Math.max(mx, Math.abs(st[j])); }
      if (mx < 1e-6) break;
    }
    return { w, feats, mn, sd, prior, raw };
  }

  function fitOddsModel(samples) {
    const n = samples.length, ys = samples.map((s) => s.y);
    const pred = (m, r) => {
      const rv = m.raw(r); let z = m.w[0];
      const drivers = m.feats.map((feature, j) => { const d = r4(m.w[j + 1] * ((rv[j] - m.mn[j]) / m.sd[j])); z += d; return { feature, delta_logit: d }; });
      const prob = sig(z), pct = cl(Math.round(prob * 100), 1, 99);
      return { prob, pct, tier: pct >= 65 ? 'High' : pct >= 40 ? 'Moderate' : 'Early', drivers };
    };
    const ev = (sp) => {
      const c5 = new Array(n), lo = samples.map((s, i) => pred(fitLogitFold(samples.filter((_, j) => j !== i), sp), s.rec).prob);
      for (let f = 0; f < 5; f++) { const m = fitLogitFold(samples.filter((_, i) => i % 5 !== f), sp); for (let i = f; i < n; i += 5) c5[i] = pred(m, samples[i].rec).prob; }
      const a = clsScore(ys, lo), b = clsScore(ys, c5), isP = !sp.age && !sp.tvl && !sp.growth && !sp.catEB && !sp.chains;
      return { loo_logloss: a.logloss, loo_brier: a.brier, loo_auc: isP ? 0.5 : a.auc, cv5_logloss: b.logloss, cv5_brier: b.brier, cv5_auc: isP ? 0.5 : b.auc };
    };
    let sp = { age: false, tvl: false, growth: false, catEB: false, chains: false }, best = ev(sp);
    const ablation = [{ label: 'Base Rate Prior', term: 'prior', ...best, kept: true }];
    for (const [k, label] of [['age', '+ Age ln(1+days)'], ['tvl', '+ Scale ln(TVL)'], ['growth', '+ 7d TVL Growth'], ['catEB', '+ Category EB (k=8)'], ['chains', '+ Chain Breadth']]) {
      const t = { ...sp, [k]: true }, e = ev(t), kept = e.loo_logloss < best.loo_logloss - 5e-4 && e.cv5_logloss < best.cv5_logloss - 5e-4;
      ablation.push({ label, term: k, ...e, kept }); if (kept) { sp = t; best = e; }
    }
    const fit = fitLogitFold(samples, sp);
    return { spec: sp, sample_count: n, live_count: samples.filter((s) => s.y === 1).length, pre_count: samples.filter((s) => s.y === 0).length, prior_pct: r2(fit.prior * 100), ...best, ablation, predict: (r) => pred(fit, r) };
  }

  // Concrete Farm Playbook Generator
  const TPL = {
    cur: (c, p, ch, g) => [`Deposit ${c} ${p} in top curated vault on ${ch} (${g}, ~10 min) for points + yield.`, `Rebalance into a second vault or roll receipts every 14d (~5 min, ${g}) for multipliers.`],
    dex: (c, p, ch, g) => [`Provide ${c} ${p} to deep LP on ${ch} + run 3-5 swaps (${g} + 0.05-0.3% fee, ~12 min).`, `Run 2-3 weekly swaps and re-range LP every 10-14d (~6 min/wk, ${g}) for volume cutoffs.`],
    lend: (c, p, ch, g) => [`Supply ${c} ${p} collateral on ${ch} and borrow 30-45% LTV stables (${g}, ~10 min).`, `Keep health >1.8 weekly and cycle partial repay/reborrow every 14d (~5 min, ${g}).`],
    perp: (c, p, ch, g) => [`Post ${c} margin on ${ch} with 1-2x maker limit orders + vault LP (${g} + 2-5 bps, ~15 min).`, `Keep weekly maker volume across 2-3 pairs for 6-8 weeks (~15 min/wk, ~$3-$12 fees).`],
    rwa: (c, p, ch, g) => [`Complete allowlist if required and mint/hold ${c} RWA receipt on ${ch} (${g}, ~15-20 min).`, `Hold across 2-3 monthly epochs and pair 20% in an integrated pool (~5 min/mo, ${g}).`],
    yld: (c, p, ch, g) => [`Deposit ${c} ${p} into auto-compounding vault or yield-split on ${ch} (${g}, ~10 min).`, `Roll maturing epochs or shift 25% into new vaults every 14-21d (~5 min, ${g}).`],
    pred: (c, p, ch, g) => [`Fund ${c} on ${ch} and place hedged limit orders on liquid markets (${g}, ~10 min).`, `Hold 3-5 active positions weekly and claim settled markets every 7d (~10 min/wk, ${g}).`]
  };
  const CMAP = { 'Risk Curators': 'cur', 'Onchain Capital Allocator': 'cur', Dexs: 'dex', 'Liquidity Manager': 'dex', Lending: 'lend', CDP: 'lend', 'CDP Manager': 'lend', Derivatives: 'perp', 'Basis Trading': 'perp', RWA: 'rwa', Yield: 'yld', 'Yield Aggregator': 'yld', 'Leveraged Farming': 'yld', 'Prediction Market': 'pred' };

  function buildFarmPlan(rec, oddsPct) {
    let ch = rec.chains[0] || 'Ethereum', pr = CHAINS[ch] || DEF_CH;
    for (const c of rec.chains) { const p = CHAINS[c] || DEF_CH; if (p[0] < pr[0]) { ch = c; pr = p; } }
    const [gas, tier, conf, br, pair] = pr, lg = rec.tvl_usd >= 300e6, md = rec.tvl_usd >= 50e6 && !lg;
    const capUsd = lg ? 5000 : md ? 2000 : 750, cap = lg ? '$5,000-$15,000' : md ? '$1,500-$5,000' : '$500-$1,500';
    const gasRT = r2(gas * 4 + br), gS = gas < 0.5 ? `~$${gas.toFixed(2)}/tx` : `~$${Math.round(gas)}/tx`;
    const txR = `$${Math.max(1, Math.round(gasRT))}-$${Math.max(3, Math.round(gasRT * 2.5))}`, setup = rec.category === 'RWA' ? 20 : 12, hor = oddsPct >= 65 ? 45 : oddsPct >= 40 ? 60 : 90;
    const fn = TPL[CMAP[rec.category]];
    const [s2, s3] = fn ? fn(cap, pair, ch, gS) : [`Deposit ${cap} ${pair} into core ${rec.category} pool on ${ch} (${gS}, ~10 min) for TVL weight.`, `Run one claim or compound every 14d (~5 min, ${gS}) across 6+ weeks for retention.`];
    const nC = rec.chains.length, ageP = rec.age_days === null ? 'Unreported age' : `${rec.age_days}d runway`, c7 = rec.change_7d;
    const s1 = `Route ${cap} onto ${ch} (${tier}: ${gS}, ${conf}; est. ${txR} gas+bridge, ~5 min) — cheapest of ${nC} chain${nC === 1 ? '' : 's'}.`;
    const s4 = oddsPct >= 65 ? `${ageP}, High ${oddsPct}% odds: qualify over 30-45d ahead of potential TGE snapshot (~5 min/wk, $0).` : oddsPct >= 40 ? `${ageP}, Moderate ${oddsPct}% odds: build weight over 45-75d while tracking points (~5 min/wk, $0).` : `${ageP}, lower category odds (${oddsPct}%): farm for native yield over 60-90d; token is optionality (~3 min/wk, $0).`;
    const s5 = c7 !== null && c7 > 5 ? `Risk & exit: +${c7.toFixed(1)}% 7d inflow signals dilution — cap at 5-10% of stack, keep ${gS} exit gas (~5 min).` : c7 !== null && c7 < -5 ? `Risk & exit: ${c7.toFixed(1)}% 7d outflow — test a $50 withdrawal (${gS}, ~3 min) before scaling to ${cap}.` : `Risk & exit: verify instant vs queued exit before deploying ${cap}, keep ${gS} gas buffer, hold 2+ epochs (~5 min, $0).`;
    return { farm_steps: [s1, s2, s3, s4, s5], farm_meta: { primary_chain: ch, chain_tier: tier, est_gas_usd: gasRT, gas_range_label: txR, rec_capital_usd: capUsd, rec_capital_label: cap, setup_mins: setup, horizon_days: hor, step_tags: [{ tag: 'Route', cost: txR, time: '~5 min' }, { tag: 'Deploy', cost: gS, time: `~${setup} min` }, { tag: 'Cadence', cost: gS, time: '~5-10m/2wk' }, { tag: 'Horizon', cost: '$0', time: `${hor}d target` }, { tag: 'Exit & Risk', cost: gS, time: '~5 min' }] } };
  }

  function buildRadar(snap) {
    const part = partitionUniverse(snap), vM = fitValueModel(part.valuePeers), oM = fitOddsModel(part.oddsSamples);
    const rows = part.cohorts.watchlist.concat(part.cohorts.early).map((rec) => {
      const val = vM.predict(rec), odd = oM.predict(rec), farm = buildFarmPlan(rec, odd.pct);
      return { slug: rec.slug, name: rec.name, rank: 0, cohort: rec.cohort, in_watchlist: rec.in_watchlist, category: rec.category, chains: rec.chains, tvl_usd: rec.tvl_usd, change_7d: rec.change_7d, listed_at: rec.listed_at, age_days: rec.age_days, ...val, token_odds_pct: odd.pct, odds_tier: odd.tier, odds_drivers: odd.drivers, odds_weighted_ev_usd: Math.round(val.implied_value_usd * odd.pct / 100), farm_steps: farm.farm_steps, farm_meta: farm.farm_meta };
    }).sort((a, b) => b.implied_value_usd - a.implied_value_usd || b.tvl_usd - a.tvl_usd || (a.slug < b.slug ? -1 : 1));
    rows.forEach((r, i) => { r.rank = i + 1; });
    const setAside = part.cohorts.parent_inferred.concat(part.cohorts.excluded).sort((a, b) => a.cohort !== b.cohort ? (a.cohort === 'parent_inferred' ? -1 : 1) : b.tvl_usd - a.tvl_usd);
    const liveBench = part.cohorts.live.slice().sort((a, b) => (b.mcap_usd || 0) - (a.mcap_usd || 0) || b.tvl_usd - a.tvl_usd);
    const { predict: _v, ...valEv } = vM, { predict: _o, ...oddEv } = oM;
    return {
      meta: { as_of: snap.as_of, floor_usd: snap.floor_usd, total_protocols: part.total, counts: { watchlist: part.cohorts.watchlist.length, early: part.cohorts.early.length, ranked: rows.length, parent_inferred: part.cohorts.parent_inferred.length, excluded: part.cohorts.excluded.length, set_aside: setAside.length, live: part.cohorts.live.length, live_valued: part.cohorts.live.filter((x) => x.mcap_usd > 0).length, live_peers: part.valuePeers.length } },
      model_evidence: { value: valEv, odds: oddEv }, rows, set_aside: setAside, live_benchmarks: liveBench,
      scatter_peers: part.valuePeers.map((p) => ({ slug: p.slug, name: p.name, symbol: p.symbol, category: p.category, tvl_usd: p.tvl_usd, mcap_usd: p.mcap_usd, ratio: r4(p.mcap_usd / p.tvl_usd) }))
    };
  }

  function simulateWhatIf(data, opts) {
    const { slopeDelta = 0, catWeight = 1, growthTilt = 0, ageTilt = 0 } = opts || {}, { beta: [b0, b1], conformal_q10: q10, conformal_q90: q90 } = data.model_evidence.value;
    const out = data.rows.map((r) => {
      const lnT = Math.log(Math.max(1, r.tvl_usd)), g = cl(r.change_7d ?? 0, -50, 100) / 100, a = Math.log(1 + (r.age_days ?? 365)) - Math.log(366);
      const pr = b0 + b1 * lnT + slopeDelta * (lnT - Math.log(50e6)) + Math.log(Math.max(0.05, r.category_mult)) * catWeight + growthTilt * g + ageTilt * a, val = Math.max(1, Math.round(Math.exp(pr)));
      return { slug: r.slug, name: r.name, category: r.category, base_rank: r.rank, base_val: r.implied_value_usd, sim_val: val, sim_p10: Math.max(1, Math.round(Math.exp(pr + q10))), sim_p90: Math.max(val, Math.round(Math.exp(pr + q90))), delta_pct: r2(((val - r.implied_value_usd) / r.implied_value_usd) * 100) };
    }).sort((a, b) => b.sim_val - a.sim_val || a.base_rank - b.base_rank);
    out.forEach((o, i) => { o.sim_rank = i + 1; o.rank_shift = o.base_rank - o.sim_rank; });
    return out;
  }

  const api = { partitionUniverse, fitValueModel, fitOddsModel, buildFarmPlan, buildRadar, simulateWhatIf };
  root.RadarModel = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
