import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-board.ts';

interface CliOpts {
  input: string;
  output: string;
}

function parseArgs(argv: string[]): CliOpts {
  let input = '/input';
  let output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--input' && i + 1 < argv.length) {
      input = argv[++i]!;
    } else if (arg === '--output' && i + 1 < argv.length) {
      output = argv[++i]!;
    } else if (arg?.startsWith('--input=')) {
      input = arg.slice(8);
    } else if (arg?.startsWith('--output=')) {
      output = arg.slice(9);
    }
  }
  return { input, output };
}

function resolveSnapshotPath(inputArg: string): string {
  const full = resolve(inputArg);
  if (existsSync(full) && statSync(full).isDirectory()) {
    return join(full, 'snapshot.json');
  }
  return full;
}

function validateBoard(board: any, snapshot: any): void {
  const rows = board.rows;
  if (!Array.isArray(rows) || rows.length < 100 || rows.length > 4000) {
    throw new Error(`Invalid row count: ${Array.isArray(rows) ? rows.length : 'not array'}`);
  }
  const snapSlugs = new Set<string>(snapshot.protocols.map((p: any) => p.slug));
  const seen = new Set<string>();
  const uniqueVals = new Set<number>();
  let prevVal = Infinity;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!snapSlugs.has(r.slug)) throw new Error(`Unknown slug: ${r.slug}`);
    if (seen.has(r.slug)) throw new Error(`Duplicate slug: ${r.slug}`);
    seen.add(r.slug);
    if (r.rank !== i + 1) throw new Error(`Rank mismatch at ${i}: got ${r.rank}`);
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0 || r.implied_value_usd > 100_000_000_000_000) {
      throw new Error(`Invalid implied_value_usd for ${r.slug}: ${r.implied_value_usd}`);
    }
    if (r.implied_value_usd > prevVal) {
      throw new Error(`Non-monotonic implied_value_usd at rank ${r.rank}`);
    }
    prevVal = r.implied_value_usd;
    uniqueVals.add(r.implied_value_usd);
    if (!Array.isArray(r.farm_steps) || r.farm_steps.length < 3 || r.farm_steps.length > 12) {
      throw new Error(`Invalid farm_steps count for ${r.slug}`);
    }
    for (const s of r.farm_steps) {
      const t = typeof s === 'string' ? s.trim() : '';
      if (t.length < 20 || t.length > 600) {
        throw new Error(`Invalid farm_step length (${t.length}) for ${r.slug}`);
      }
      if (/\b(NaN|undefined|Infinity)\b/.test(t)) {
        throw new Error(`Invalid token in farm_step for ${r.slug}: ${t}`);
      }
    }
    for (const mk of ['tvl_base_usd', 'category_mult', 'growth_mult', 'maturity_mult', 'chain_mult', 'net_ev_usd', 'net_p10_usd', 'dollars_per_hr']) {
      if (typeof r[mk] !== 'number' || !Number.isFinite(r[mk])) {
        throw new Error(`Invalid numeric field ${mk} for ${r.slug}: ${r[mk]}`);
      }
    }
    if (!['FARM NOW', 'SIZE-CAPPED', 'WAIT — 7D OUTFLOW', 'GAS-GATED'].includes(r.verdict)) {
      throw new Error(`Invalid farm verdict for ${r.slug}: ${r.verdict}`);
    }
    if (!['CLEAN', 'SHARED-TGE', 'SINGLE-LP', 'WASH-SPIKE', 'DRAIN-TRAP'].includes(r.sybil_flag)) {
      throw new Error(`Invalid sybil_flag for ${r.slug}: ${r.sybil_flag}`);
    }
    if (typeof r.integrity_score !== 'number' || r.integrity_score < 0 || r.integrity_score > 100) {
      throw new Error(`Invalid integrity_score for ${r.slug}: ${r.integrity_score}`);
    }
  }
  if (uniqueVals.size < 2) throw new Error('All implied values are identical');
  for (const w of snapshot.watchlist) {
    if (!seen.has(w)) throw new Error(`Missing watchlist slug: ${w}`);
  }
  if (!board.meta?.self_check?.ok) {
    throw new Error('Radar self-check failed: universe conservation, zero-lookahead, or multiplicative value mismatch');
  }
  const ev = board.model_evidence;
  if (!Array.isArray(ev?.value?.bootstrap) || ev.value.bootstrap.length < 5 || !Array.isArray(ev?.value?.walk_forward) || ev.value.walk_forward.length < 3) {
    throw new Error('Missing walk-forward or 200x block-bootstrap evidence');
  }
  if (!Array.isArray(ev?.cohort_survival) || ev.cohort_survival.length !== 5 || !Array.isArray(ev?.falsification?.post_mortems) || ev.falsification.post_mortems.length < 5) {
    throw new Error('Missing cohort survival curve or adversarial falsification post-mortems');
  }
}

function main(): void {
  const { input, output } = parseArgs(process.argv.slice(2));
  const rootDir = dirname(fileURLToPath(import.meta.url));
  const snapPath = resolveSnapshotPath(input);
  const outDir = resolve(output);

  const snapshot = JSON.parse(readFileSync(snapPath, 'utf8'));
  const require = createRequire(import.meta.url);
  const RadarModel = require(join(rootDir, 'dashboard', 'model.js'));

  const radar = RadarModel.buildRadar(snapshot);
  validateBoard(radar, snapshot);

  mkdirSync(outDir, { recursive: true });

  const boardPayload = {
    as_of: radar.meta.as_of,
    floor_usd: radar.meta.floor_usd,
    meta: radar.meta,
    model_evidence: radar.model_evidence,
    rows: radar.rows,
  };
  writeFileSync(join(outDir, 'board.json'), JSON.stringify(boardPayload, null, 2) + '\n', 'utf8');

  const dashSrc = join(rootDir, 'dashboard');
  const dashOut = join(outDir, 'dashboard');
  rmSync(dashOut, { recursive: true, force: true });
  cpSync(dashSrc, dashOut, { recursive: true });

  let dashBytes = 0;
  for (const name of ['index.html', 'app.css', 'model.js', 'app.js']) {
    const body = readFileSync(join(dashOut, name), 'utf8');
    dashBytes += Buffer.byteLength(body, 'utf8');
    if (/https?:\/\//i.test(body)) {
      throw new Error(`Disallowed network URL detected in dashboard/${name}`);
    }
  }
  if (dashBytes >= 64_900) {
    throw new Error(`Dashboard source exceeds safe untruncated budget: ${dashBytes} bytes`);
  }

  const uiData = {
    meta: radar.meta,
    model_evidence: radar.model_evidence,
    rows: radar.rows,
    set_aside: radar.set_aside,
    live_benchmarks: radar.live_benchmarks,
    scatter_peers: radar.scatter_peers,
  };
  writeFileSync(join(outDir, 'data.js'), `window.__RADAR_DATA__ = ${JSON.stringify(uiData)};\n`, 'utf8');

  const shotsSrc = join(rootDir, 'screenshots');
  const shotsOut = join(outDir, 'screenshots');
  if (existsSync(shotsSrc)) {
    rmSync(shotsOut, { recursive: true, force: true });
    cpSync(shotsSrc, shotsOut, { recursive: true });
  }

  const dossier = buildDossier(outDir, {
    text_max_bytes: 65_536,
    screenshots: { max: 4, max_bytes: 524_288 },
    dashboard: { max_files: 400, max_bytes: 4_194_304 },
  });
  if (dossier.length > 1_572_864) {
    throw new Error(`Dossier exceeds 1.5 MiB cap: ${dossier.length} bytes`);
  }
  const parsedDossier = JSON.parse(Buffer.from(dossier).toString('utf8'));
  if (parsedDossier.text.includes('[Cut at ')) {
    throw new Error('Dossier source text was truncated; keep dashboard/ under 64 KB');
  }
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

main();
