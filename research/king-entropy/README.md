# The dimer entropy of the king's graph

Scripts, data, outputs, proofs and papers behind the estimate and the rigorous bounds of the entropy per site $s = \lim \log Z / N$ of the perfect matchings of the king's graph. The results are summarised in the [root README](../../README.md#results) and on the [research page](https://dawidrylko.github.io/lattice-dimers/notes/research.html).

- Paper: [`paper/king-entropy.pdf`](paper/king-entropy.pdf), source [`paper/king-entropy.tex`](paper/king-entropy.tex); companion note [`paper/king-entropy-log-convexity.pdf`](paper/king-entropy-log-convexity.pdf).
- [`paper/NUMBERS.md`](paper/NUMBERS.md) maps every number of both papers to the output file and the script that wrote it.
- Proofs of the bounds: [`proofs/lower-bound.md`](proofs/lower-bound.md) and [`proofs/upper-bound.md`](proofs/upper-bound.md).
- Lean proofs of part of the lower bound, for width 6, of two diagonal counts of A401673 and of the face counts of the triangular sign rule: [`../formal/`](../formal/README.md).
- Release on Zenodo: [`release/ZENODO.md`](release/ZENODO.md).

The power iteration `src/power.py` and its files `data/power/power_*.json`, `logs/log_power_*.txt` and `logs/time_power_*.txt` were named `src/lean.py`, `data/lean/lean_*.json` and `logs/*_lean_*.txt` until November 2026, so the published PDF of the paper and the `cmd` field and `# cmd` line of the runs made before then still give the old names. The outputs of `log-convexity/` lay beside their scripts until December 2026, and the paper names them there, as in the tag `king-entropy-v1.0.0` that it cites.

All commands below run from this directory with Python 3.13, and paths in the notes and in `paper/NUMBERS.md` are relative to it. The license of each part is in the [root README](../../README.md#license).

## Layout

| directory | contents |
| --- | --- |
| [`src/`](src) | the scripts and `src/requirements.txt`; `src/paths.py` maps every file name to its directory |
| [`data/`](data) | JSON results: `data/eig/`, `data/sec/`, `data/zex/` and `data/power/` by file prefix, the rest at the top |
| [`out/`](out) | `out/out_*.txt`, the printed output of each script |
| [`logs/`](logs) | `logs/log_*.txt` progress logs and `logs/time_*.txt` wall time and peak RSS |
| [`proofs/`](proofs) | the proofs of the rigorous bounds |
| [`notes/`](notes) | laboratory notes on the Calkin-Wilf question ([`calkin-wilf.md`](notes/calkin-wilf.md)), on hypothesis (L) ([`log-convexity.md`](notes/log-convexity.md)) and on CTMRG ([`ctmrg.md`](notes/ctmrg.md)) |
| [`log-convexity/`](log-convexity) | the scripts of the experiments on (L); they print to `out/`, with run times in `logs/` |
| [`paper/`](paper) | both papers, sources and PDFs, the bibliography and `paper/NUMBERS.md` |
| [`release/`](release) | the Zenodo runbook and the OEIS draft as it stood before submission; the submitted text is [`oeis/A401669`](../../oeis/A401669/README.md) |
| [`replication/`](replication) | an independent recomputation written from scratch, with its own outputs; verdicts and commands in [`replication/REPORT.md`](replication/REPORT.md) |
| [`rerun/`](rerun) | the outputs of the step 0 rerun before the release, compared with the originals in [`rerun/2026-10/COMPARISON.md`](rerun/2026-10/COMPARISON.md) |

The tag `king-entropy-v0.1.0` predates this layout: there everything except `L/` and `paper/` sits directly in this directory. The commit SHAs in the outputs of that version point at code under the old names, and two outputs still print one: `logs/time_modes.txt` (`L/modes.py`) and `out/out_involution.txt` (`L-NOTE §3`, now `notes/log-convexity.md` §3).

```sh
python3 -m pip install -r src/requirements.txt
```

## Files

| file | what it does |
| --- | --- |
| `src/tm.py` | cell-by-cell row transfer; lattices `king`, `tri`, `sq`; boundary `free` (free strip) or `cyl` (periodic across the width); exact counts with `count(h, w, lattice, bc)` |
| `src/tmfast.py` | the same transfer with reshaped views (bit-identical to `src/tm.py`, ~17x faster); open-side weight `z` for `src/bounds.py`; counts mod p |
| `src/tm2.py` | float64 power iteration on `T^2` separately in each parity sector; writes `data/sec/sec_<lat>_<bc>_<w0>_<w1>.json` |
| `src/cylw.py` | one width and one sector per run with `src/tmfast.py`, convergence check, Collatz-Wielandt bracket, time and peak RSS; writes `data/eig/eig_<lat>_<bc>_w<w>_p<p>.json` |
| `src/summary.py` | reads the four `data/sec/sec_*.json`, prints estimators and bounds (first pass) |
| `src/fitsq.py` | fits on the exact L x L counts in `../../spec/cases/domicule-rectangle-bigint.json` |
| `src/validate.py` | brute force, repo data, square-lattice closed forms, triangular Kasteleyn, free-strip ratios |
| `src/crosscheck.py` | exact-integer ratios (w = 9, 11, 12, 13) and ARPACK on the full w = 20 transfer vs the power iteration |
| `src/bounds.py` | certified Fekete lower bounds, open-strip upper bounds, Kahn-Lovasz, Calkin-Wilf hypothesis checks |
| `src/cw.py` | Calkin-Wilf hypothesis: RP obstruction, spectral measure, exact log-convexity tests, limit form, conditional bounds (see `notes/calkin-wilf.md`) |
| `src/estimate.py` | first-pass estimate of s from all cylinders, the final value read from `data/errbar.json`, Z2 splitting table and decay length; writes `data/z2.json` |
| `src/timed.py` | runs a command and appends wall time and peak RSS (MiB on Linux and macOS) to stderr; `src/test_timed.py` checks the unit |
| `src/paths.py` | the directory of each file by its name, so the scripts read and write the right place from any working directory |
| `src/test_paths.py` | smoke test: `src/tm2.py`, `src/cylw.py`, `src/power.py`, `src/zexact.py` on tiny inputs from another directory write where `src/paths.py` says and record the commit; every `out_*`, `log_*` and `time_*` text file lies where `src/paths.py` says, outside `rerun/` and `replication/` |
| `src/test_regressions.py` | checks for fixed defects that no rerun of an output covers: 12-decimal bound strings of `src/bounds.py`, the x87 guard of `src/power.py` and `src/lcert.py`, and `replication/bfile_check.py` on the b-file in `oeis/A239264/` |
| `src/zexact.py` | exact Z(k, m), k <= K, by CRT over 60-bit primes; writes `data/zex/zex_*.json` |
| `src/power.py` | power iteration with two buffers, float64 or x87 extended precision; writes `data/power/power_*.json` |
| `src/audit_bounds.py` | exact audit of both strip bounds and of the float certificates (`proofs/*-bound.md`) |
| `src/errbar.py` | error budget of s on the extended-precision cylinders: Luscher main model, other models, predictive backtests, hidden-mode, gap and rounding terms; writes `data/errbar.json` |
| `src/hidden_oos.py` | out-of-sample check of the hidden mode against w = 27 from the independent code in `replication/` (not part of the budget) |
| `src/runweight.py` | run-weighted open-strip upper bound (schemes `3state`, `1bit`, `phi`); `--disk DIR` keeps the third vector in a memory-mapped file |
| `src/corner.py` | corner free energy kappa from the exact square counts, asymptotics of A239273, s from exact counts alone |
| `src/pfaff_rigor.py` | GF(2) certificate that king boards with both sides >= 3 and an even number of cells have no Pfaffian orientation, with planar controls |
| `src/surface.py` | surface free energy sigma from free strips |
| `src/lcert.py` | certified log-convexity tests of (L) at m = 25, 26 in extended precision with a rigorous error bound |
| `log-convexity/` | why (L) is not structural: J-symmetry and Krein signature (`log-convexity/symmetry.py`), partial sign-reversing involution (`log-convexity/involution.py`), (L_inf) tests at other weights (`log-convexity/linf.py`), the two modes and their crossing along equal diagonal weights (`log-convexity/modes.py`) |
| `log-convexity/kt.py` | row transfer of the free strip with explicit states and integer weights, the module that `log-convexity/symmetry.py`, `log-convexity/involution.py` and `log-convexity/linf.py` import |
| `log-convexity/levels.py` | the two finite-size modes and the parity splitting as levels of the cylinder transfer, plain and with a sign on the seam edges: rates, amplitudes, the gap m_v and xi = 1/m_v, the crossing x*; for small x the gaps at the domino point x = 0, m_v/x for x down to 0.08 and a crossing of twisted levels near x = 0.45; controls against `src/tm.py` counts, brute force and dense eigendecompositions |
| `log-convexity/strip26.py` | the second differences of the strip growth rates at equal diagonal weight 3/2 up to 2q = 24, from strips of width up to 26: a direct test of the prediction of `log-convexity/levels.py`, confirmed numerically at 2q = 22 and 24 |
| `src/ctmrg.py` | independent float64 CTMRG check of s with triangular and square controls; sigma and kappa only to about 2e-8 and 3e-6 (`python3 src/timed.py python3 src/ctmrg.py > out/out_ctmrg.txt 2> logs/time_ctmrg.txt`, about 2 to 5 min; see `notes/ctmrg.md`) |
| `src/ltest.py` | exact (L) tests and Hankel (moment) tests on all `data/zex/zex_*.json` |
| `src/lparity.py`, `src/lspec.py`, `src/lweight.py` | path-parity form of (L), spectral obstructions, (L) under diagonal weights |
| `src/repro.py` | re-runs `src/estimate.py`, `src/cw.py`, `src/bounds.py 16` and `src/cylw.py king cyl 20 0` from a clean export of HEAD and compares outputs |
| `src/derived.py` | numbers of the paper that are simple functions of committed outputs; writes `out/out_derived.txt` |
| `paper/king-entropy-log-convexity.tex` | companion note on the log-convexity (L), shares `paper/refs.bib` |

## Reproduce

Sector eigenvalues up to w = 19 (the four runs are independent, run them in parallel):

```sh
python3 src/timed.py python3 src/tm2.py king cyl 3 13  > logs/log_king_cyl_3_13.txt  2> logs/time_king_cyl_3_13.txt
python3 src/timed.py python3 src/tm2.py king cyl 14 19 > logs/log_king_cyl_14_19.txt 2> logs/time_king_cyl_14_19.txt
python3 src/timed.py python3 src/tm2.py king free 1 18 > logs/log_king_free_1_18.txt 2> logs/time_king_free_1_18.txt
python3 src/timed.py python3 src/tm2.py tri cyl 3 18   > logs/log_tri_cyl_3_18.txt   2> logs/time_tri_cyl_3_18.txt
python3 src/summary.py > out/out_summary.txt
python3 src/fitsq.py   > out/out_fitsq.txt
```

Wide cylinders, one process per width and sector (odd w: one sector is enough):

```sh
for a in "20 0" "20 1" "21 1" "22 0" "22 1" "23 1" "24 0" "24 1" "25 1"; do
  set -- $a; python3 src/cylw.py king cyl $1 $2 > logs/log_eig_king_cyl_w$1_p$2.txt
done
```

Checks, bounds, estimate:

```sh
python3 src/timed.py python3 src/validate.py   > out/out_validate.txt   2> logs/time_validate.txt
python3 src/timed.py python3 src/crosscheck.py > out/out_crosscheck.txt 2> logs/time_crosscheck.txt
python3 src/timed.py python3 src/bounds.py 24  > out/out_bounds.txt     2> logs/time_bounds.txt
python3 src/timed.py python3 src/runweight.py 3state $(seq 2 23) > out/out_runweight_3state.txt 2> logs/time_runweight_3state.txt
python3 src/timed.py python3 src/runweight.py 3state 24 --disk /tmp 2> logs/time_runweight_3state_w24.txt | tail -1 >> out/out_runweight_3state.txt
python3 src/errbar.py > out/out_errbar.txt       # needs data/power/power_king_cyl_w*_p*_longdouble.json
python3 src/hidden_oos.py > out/out_hidden_oos.txt   # needs the same and replication/out/eig_summary.json
python3 src/estimate.py > out/out_estimate.txt   # needs data/errbar.json
python3 src/timed.py python3 src/cw.py > out/out_cw.txt 2> logs/time_cw.txt   # needs data/bounds.json and data/z2.json
```

Peak memory: about 1.1 GiB at w = 22, 2.2 GiB at w = 23, 4.3 GiB at w = 24
and 8.4 GiB at w = 25 per `src/cylw.py` process (`out/out_estimate.txt`, cost table).

Audit, error bar and (L) (each writes `out/out_<name>.txt`; `src/zexact.py`/`src/power.py` runs as listed in `paper/NUMBERS.md`):

```sh
python3 src/audit_bounds.py > out/out_audit_bounds.txt
python3 src/pfaff_rigor.py > out/out_pfaff.txt
python3 src/surface.py > out/out_surface.txt
python3 src/corner.py > out/out_corner.txt       # needs data/errbar.json, data/surface.json and the zex counts to 24 x 24
python3 log-convexity/modes.py > out/out_modes.txt
python3 src/timed.py python3 log-convexity/levels.py > out/out_levels.txt 2> logs/time_levels.txt
python3 src/timed.py python3 log-convexity/strip26.py > out/out_strip26.txt 2> logs/time_strip26.txt
python3 src/ltest.py > out/out_ltest.txt
python3 src/lparity.py > out/out_lparity.txt
python3 src/lspec.py > out/out_lspec.txt
python3 src/lweight.py > out/out_lweight.txt; python3 src/lweight.py big > out/out_lweight_big.txt
python3 src/repro.py > out/out_repro.txt
python3 src/test_paths.py
python3 src/test_timed.py
python3 src/test_regressions.py
```

Paper (needs a TeX distribution with `latexmk`, e.g. TeX Live with
`texlive-latex-extra`):

```sh
python3 src/derived.py > out/out_derived.txt
cd paper && latexmk -pdf king-entropy.tex && latexmk -pdf king-entropy-log-convexity.tex
```


## Claims

The table lists each mathematical statement of the two papers, [`proofs/`](proofs/), [`notes/`](notes/) and [`../formal/`](../formal/) with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status. The paper is [`paper/king-entropy.tex`](paper/king-entropy.tex) and the companion note on log-convexity is [`paper/king-entropy-log-convexity.tex`](paper/king-entropy-log-convexity.tex). By the decision of 30 October 2026, (L∞), (O), the sector bracket and a closed form of s get no proof attempt without a new idea.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| The entropy s exists and equals $\lim_k a_k/k = \sup_k a_k/k$, with $a_k = \log\lambda_k$ the growth rate of the free strip of width k. | proved in writing | paper §2.1, from superadditivity of the strips and the lower bound of §4 | none |
| For KL even, the K × L king board has a Pfaffian orientation if and only if $\min(K, L) \le 2$ (Theorem 2.1); cylinders of circumference at least 3 with at least 3 rows, and the tori, have none. | proved in writing | paper §2.5: the conformal subgraph B(3, 4) and its inconsistent GF(2) system of 23 equations, re-derived in [`replication/REPORT.md`](replication/REPORT.md) | Lean: the GF(2) system is a finite computation that is easy to get wrong by hand |
| No nonzero complex edge weights make one Pfaffian count the matchings of B(K, L) for KL even and $\min(K, L) \ge 3$. | cited | B(3, 4) is a brick other than the Petersen graph, Norine and Thomas, Lemma 3.5 (paper §2.5) | none |
| The genus of the K × L king's graph is at least $((K-3)(L-3)-1)/6$, and the known Pfaffian method for such graphs uses $4^g$ Pfaffians; whether fewer suffice is not claimed. | proved in writing | Euler's formula in paper §2.5, with Galluccio and Loebl, and Tesler, cited for the $4^g$ formula | none |
| The transfer identity: $Z(K, w) = e_0^T T_w^K e_0$ for the free strip, and its weighted and cylinder forms. | checked | argued in [`proofs/upper-bound.md`](proofs/upper-bound.md) §4; agrees with brute force on 90 boards (king, triangular, square, w = 3 to 5 with h = 1 to 4, and w = 6 with h = 1 to 3) | Lean: the bijection between perfect matchings and transfer paths discharges `htr` of the Lean pilot, `H1` of `Reductions.EntropyLowerW6` |
| Theorem 4.1: $0.545343749727 \le \underline{s} \le \bar{s} \le 0.582767477484$. | certified | the lemmas of paper §4 and [`proofs/`](proofs/), the float Collatz-Wielandt certificate of `src/bounds.py` with its rounding analysis, reproduced in exact and directed-rounding arithmetic in [`replication/`](replication/); rests on the transfer identity above | Lean: the transfer identity and the strip inequalities are the combinatorial part not yet checked by a kernel |
| Superadditivity $Z(K, L) \ge Z(K, w)^k$ for $L = kw + r$ and K even (Lemma 4.2). | proved in writing | paper §4; [`proofs/lower-bound.md`](proofs/lower-bound.md) §1 | Lean: discharges `hsup` of the pilot, `H2` of `Reductions.EntropyLowerW6` |
| The Collatz-Wielandt lemmas, lower and upper (Lemmas 4.3 and 4.8). | proved in writing | paper §4; the lower one also proved in Lean, `cw_iterate` and `cw_lower` of [`../formal/KingEntropy/CollatzWielandt.lean`](../formal/KingEntropy/CollatzWielandt.lean), with no hypothesis beyond its statement | none |
| The cut identity, the crossing-matching bounds $M(A, B) \le F_{n+1}$ and their run form, and the strip inequality $Z(K, kw) \le W(K, w)^k$ (Lemmas 4.4 to 4.7). | proved in writing | paper §4; [`proofs/upper-bound.md`](proofs/upper-bound.md) §2 to §3 | Lean: finite combinatorics whose cases are easy to miss by hand |
| The run-weighted transfer computes $W_h(K, w)$. | checked | paper §4 and `src/runweight.py`, tested against brute force on small boards | Lean, with the transfer identity |
| The lower bound on boards K × 6k: given `htr` and `hsup`, for every ε > 0, $\log Z(K, 6k)/(6kK) \ge \log(c)/6 - \varepsilon$ for large K, and $\log(c)/6 > 12/25$. | proved in Lean | `entropy_lower` and `bound_lt_log_c_div_w` of [`../formal/`](../formal/README.md), under the hypotheses `htr` and `hsup`; for Z = `pmCount` the reduction `Reductions.EntropyLowerW6.main` proves the target `Statements.EntropyLowerW6` from `H1` (`htr`) and `H2` (`hsup`); `pmCount` is not proved to count perfect matchings, and §5 of [`proofs/lower-bound.md`](proofs/lower-bound.md) (widths that are not multiples of 6) is not formalized | Lean: prove `htr`, `hsup` and that `pmCount` counts perfect matchings |
| $s = 0.5655119110413253 \pm 6 \cdot 10^{-16}$. | estimated | paper §3: odd cylinders to w = 25 in extended precision with an extrapolation model and a heuristic error budget; CTMRG agrees to $6.2 \cdot 10^{-16}$ ([`notes/ctmrg.md`](notes/ctmrg.md)) | stays open: no route to rigorous digits beyond Theorem 4.1 |
| On even cylinders $f^{(1)}_w < s < f^{(0)}_w$ (the sector bracket), and on odd cylinders $f_w < s$. | estimated | paper §2.3 and §3 for w up to 25, compared with the estimate of s; open problem in paper §8 | stays open by the decision of 30 October 2026 |
| The surface free energy $\sigma = 0.242017935766251 \pm 9 \cdot 10^{-15}$ and the corner term $\kappa = 0.36319625605 \pm 3 \cdot 10^{-10}$, with $\log Z(K, L) = sKL - 2\sigma(K + L) + \kappa + o(1)$. | estimated | paper §5: extrapolation of exact counts; $a_{25}$ and $a_{26}$ are float64 brackets without a rounding analysis; the form of the expansion is assumed | stays open: an asymptotic of a non-solvable model |
| A239273: $a(n) \sim C d^{n^2} f^{-n}$ with $C = e^\kappa$, $d = e^{4s}$, $f = e^{8\sigma}$. | estimated | paper §5: relative error $-2.0 \cdot 10^{-9}$ at n = 12 | stays open: no closed form of σ is known |
| The parity splitting $\Delta_w \approx A e^{-w/\xi} w^{-1/2}$ with $\xi = 1/m_v = 1.236091 \pm 10^{-6}$, the inverse of a gap of the cylinder transfer with a $\mathbb{Z}_2$ flux. | estimated | paper §6: ARPACK to L = 22; neither the limit nor the identification with the decay of $\Delta_w$ is proved | stays open |
| The finite-size corrections of the king model are exponentially small. | estimated | paper §3 and §6, against the algebraic corrections of the square lattice | stays open |
| The transfer code reproduces the exactly known entropies of the square and triangular lattices. | checked | paper §7, against Kasteleyn and the triangular Pfaffian | none |
| Conjecture 8.1, (L∞): $q \mapsto a_{2q}$ is convex. | open | second differences positive for 2q = 2 to 24 in extended precision ($a_{25}$, $a_{26}$ in float64); only 2q ≥ 22 is needed for the conditional bound ([`proofs/lower-bound.md`](proofs/lower-bound.md) §6) | stays open by the decision of 30 October 2026 |
| Conjecture 8.1, (O): $a_{k+1} - a_k \ge s$ for every odd k. | open | margin $5.9 \cdot 10^{-12}$ at k = 23, compared with the estimate of s, so not certified even at one k | stays open by the decision of 30 October 2026 |
| Proposition 8.2: (L∞) implies $s \ge 0.565511911035$ and (O) implies $s \le 0.565511911049$. | proved in writing | paper §8, with certified $\log\lambda_{22}$, $\log\lambda_{24}$ | none |
| For large k, (L∞) and (O) reduce to the sign C > 0 of the weight of one cylinder level and to $r_- < \rho$. | estimated | paper §8: true for L ≤ 22, no bound on the remainder | stays open |
| For a bipartite graph G and a 2-lift H of it, $\mathrm{pm}(H) \le \mathrm{pm}(G)^2$, where pm counts the perfect matchings. | cited | Csikvári's inequality, quoted from He, arXiv:2607.28810, Corollary 2.5 (paper §8) | none |
| The inequality fails without bipartiteness. | proved in writing | paper §8: the hexagon is a 2-lift of the triangle and has 2 perfect matchings, the triangle none | none |
| Reflection positivity fails: the gluing form is indefinite. | proved in writing | paper §8 by hand at m = 3, with eigenvalue indices in float | none |
| (L): $Z(2q, m)^2 \le Z(2q-2, m) Z(2q+2, m)$ for the king's graph. | checked | 1453 cases in the companion note, 1425 in exact integers ([`out/out_ltest.txt`](out/out_ltest.txt)) and 28 with a rigorous rounding bound ([`out/out_lcert_m25.txt`](out/out_lcert_m25.txt), [`out/out_lcert_m26.txt`](out/out_lcert_m26.txt)): free m ≤ 24, cylinders m ≤ 22, extended precision at m = 25, 26; open for all m and q | stays open by the decision of 30 October 2026 |
| (L) fails on triangular free strips from m = 5 and for unequal diagonal weights. | proved in writing | explicit counterexamples, for example $210560^2 - 6475 \cdot 6842465 > 0$, companion note §3 | none |
| The Krein form $T = HM$ with $H = H^T = JHJ$, and its consequences for the visible levels (the lemma of companion note §3). | proved in writing | companion note §3, checked exactly for m ≤ 7 with five weight sets | none |
| The Hankel matrices of $q \mapsto Z(2q, m)$ have negative minors for every free width $3 \le m \le 24$ and every circumference $7 \le m \le 18$. | checked | exact Bareiss determinants in [`out/out_ltest.txt`](out/out_ltest.txt); none found at circumference 19 to 22 up to size 8 | none |
| For equal diagonal weights x ≥ 3/2, (L∞) as stated fails, and the crossing lies in $x^* \in (1.9823, 1.9830)$ if the classes of L mod 4 keep bracketing. | estimated | companion note §4, float second differences and levels to L = 22 | stays open |
| At equal diagonal weight x = 3/2 the second differences of $q \mapsto a_{2q}$ are positive at 2q = 22 and 24; for 2q ≥ 26 the cylinder levels predict the same. | estimated | [`out/out_strip26.txt`](out/out_strip26.txt), float64 power iteration; companion note §4 | stays open: a proof needs a bound on the levels and their weights |
| The path-parity identity for $Z(2q-2)Z(2q+2) - Z(2q)^2$. | checked | sketched in [`notes/log-convexity.md`](notes/log-convexity.md), checked pair by pair up to $3.4 \cdot 10^6$ pairs | written proof: the sketch has to be completed before it can carry a claim |
| The Calkin-Wilf inequalities at finite m. | estimated | [`notes/calkin-wilf.md`](notes/calkin-wilf.md): no violation above $10^{-12}$ in 1678 float cases | stays open |
