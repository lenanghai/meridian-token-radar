# meridian-token-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/lenanghai/meridian-token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/lenanghai/meridian-token-radar/reward.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Meridian Token Radar: an empirically fitted, dual-CV validated pre-token launch radar and static DeFi intelligence dashboard built for `token-radar-01`.

- **Complete 758-Protocol Partition**: 40 Watchlist + 138 Early Pre-Token (<$50M) = 178 ranked rows, 20 Parent-Inferred (>=$50M set-aside) + 144 Structural Exclusions audited by rule, and 416 Live Benchmarks (92 standalone calibration peers).
- **Dual-CV Fitted Value Model (`dashboard/model.js`)**: `OLS ln(TVL) + Category EB Shrinkage (k=8)` validated on both LOOCV (`R² +0.0910` vs Starter `-0.1448`) and 5-Fold CV (`R² +0.0412`), with calibrated 80% Conformal `P10–P90` bands.
- **Separate Launch-Odds Model**: L2 Logistic Regression (`age + tvl + growth + catEB`, LOO AUC `0.7372`) kept strictly separate from `implied_value_usd`.
- **Actionable Farm Playbooks**: 5 chain- and category-specific steps per protocol with exact USD gas/capital cost and setup/cadence time, plus interactive breakeven calculator and peer valuation scatter plots.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input /input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
