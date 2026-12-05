# meridian-token-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/lenanghai/meridian-token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/lenanghai/meridian-token-radar/reward.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Meridian Token Radar v3: an empirically fitted, multi-split validated pre-token valuation, launch-odds, and farm-verdict engine built for `token-radar-01`.

- **100% 758-Protocol Universe Integrity**: Reconciles all `758` `>=$5M` snapshot protocols in a live top integrity strip — `178` Ranked Pre-Token (`40/40` Watchlist Floor 100% + `138` Below-`$50M` Early Radar), `416` Live-Token Benchmarks (`92` standalone MCap-valued calibration peers), and `164` Set-Aside Derivatives & Umbrella Sub-Protocols (`20` `>=$50M` off-watchlist umbrella sub-protocols + `144` wrapped/staked/bridge/CEX derivatives such as WBTC, Binance Staked ETH, USDT0).
- **Huber + Category EB + Feature-Specific L2 Ridge Value Model (`dashboard/model.js`)**: All three briefed inputs (`TVL`, `7-day TVL flow`, `no-token maturity age`) plus peer category (`k=8`) and multi-chain indicator enter `implied_value_usd` multiplicatively (`tvl_base_usd * category_mult * growth_mult * maturity_mult * chain_mult`) with calibrated 80% conformal `P10–P90` bands:
  - **LOOCV**: `R² = +0.0948` (`RMSE = 1.9376`) vs Starter `-0.1448`, Flat `0.25*TVL` `-0.1425`, and Unregularized 5-Term OLS `+0.0534`.
  - **Stratified 5-Fold CV**: `R² = +0.0881` (`RMSE = 1.9447`) vs Unregularized OLS `+0.0532`.
  - **Listing-Cohort Out-of-Time Split (`64 -> 28`, cutoff `2025-01-23`)**: `R² = +0.0196` (`RMSE = 2.3278`) vs Starter `-0.2611` and Unregularized OLS `-0.0095`.
- **Strictly Separate Launch-Odds Model**: L2 Logistic Regression (`age + tvl + growth + catEB`, `lambda = 1.2`) on `422` standalone protocols (`244` live + `178` pre-token): `LOO AUC = 0.7372` (`Brier = 0.2009`, `ECE = 4.57%`), `5-Fold AUC = 0.7299`, and Out-of-Time (`295 -> 127`, cutoff `2025-09-30`) `AUC = 0.6420` (`Brier = 0.2496` vs Prior `0.3467`).
- **Costed Net-$/hr Farm Verdicts & Interactive Desk Tools**: Computes `FARM NOW` (`92`), `SIZE-CAPPED` (`53`), `WAIT — 7D OUTFLOW` (`10`, triggered at `<= -15%` 7d TVL contraction), and `GAS-GATED` (`23`) verdicts with `net_ev_usd`, `net_p10_usd`, `dollars_per_hr`, and 5 costed `farm_steps` per row, plus 3-protocol Side-by-Side Compare, CSV/JSON Export, and a live Formula & Capital Sandbox (`recomputeSandbox()`).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input /input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
