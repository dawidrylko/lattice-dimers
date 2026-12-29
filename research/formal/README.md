# Lean proofs: the king entropy lower bound (pilot), A401673 and the triangular sign rule

A Lean 4 and Mathlib formalization of part of the lower bound in [`king-entropy/proofs/lower-bound.md`](../king-entropy/proofs/lower-bound.md), for one strip width, w = 6. It builds with Lean v4.36.0 and Mathlib v4.36.0, and every declaration uses only the axioms `propext`, `Classical.choice` and `Quot.sound`. `Axioms.lean` checks this for every declaration of every module under this directory. It walks the `.lean` files instead of reading a list. A new file cannot be left out. It skips only itself, the top `test` directory and hidden ones such as `.lake`. CI fails when a declaration depends on any other axiom, such as `sorryAx` from a `sorry` or the axiom `<theorem>._native.native_decide.ax_1_1` that `native_decide` adds in this Lean version. A `.lean` file that no library imports fails the gate on import. There is no `sorry` and no `native_decide`: every computation is checked by the kernel with `decide +kernel` or by `norm_num`.

## What is proved

| Module | Statement |
| --- | --- |
| `CollatzWielandt.lean` | §3 of the proof: for a nonnegative matrix A with c v ≤ A v, v ≤ C u and c ≥ 0, c^j v_i ≤ C (A^j u)_i (`cw_iterate`, `cw_lower`) |
| `Transfer.lean` | the row transfer T_w of the free king strip of width w: a state is the set of cells of the next row already covered from above, and a row is filled by horizontal, vertical and diagonal dominoes |
| `Certificate.lean` | written by `certificate.py 6`: v = T_6^24 e_0 in integers and c = 18345852/10^6 |
| `LowerBound.lean` | the kernel checks v = T^24 e_0 and 10^6 c v ≤ 10^6 T v entrywise; `transfer_growth`: c^j v_0 ≤ (T^(j+24))_{00} for every j |
| `Matchings.lean` | `pmCount K w`, the number of perfect matchings of the K x w king board by matching the first free cell; it gives 1, 3 and 280 on the 0 x 0, 2 x 2 and 4 x 4 boards (A239273), equals (T_w^K)_{00} for w = 2, 3, 4, 6 and K up to 8, 6, 5, 3, and satisfies pmCount(K, w)^k ≤ pmCount(K, wk) for w = 2, K ≤ 4 and for w = 6, K ≤ 2, with k ≤ 2 |
| `Entropy.lean` | `entropy_lower`: for any function Z satisfying `htr` and `hsup` (below) and every ε > 0 there is K_0 such that log Z(K, 6k) / (6kK) ≥ log(c)/6 − ε for K ≥ K_0 and k ≥ 1; `bound_lt_log_c_div_w`: log(c)/6 > 12/25, from exp(1) < 2.7182818286 in Mathlib |

Together, given `htr` and `hsup` below: log Z(K, 6k) / (6kK) > 12/25 − ε = 0.48 − ε on every board K x 6k with K ≥ K_0, from log(c)/6 = 0.484900583317..., against 0.484900586451 for w = 6 in `king-entropy/out/out_bounds.txt`. The passage to s itself (§5 of the proof, widths L that are not multiples of 6) is not formalized.

## What is assumed

`entropy_lower` takes two hypotheses about the counting function Z(K, L):

- `htr`: Z(K, 6) = (T_6^K)_{00}, the transfer identity of §2 (`king-entropy/proofs/upper-bound.md` §4 with z = 0). With Z = `pmCount`, the kernel checks this hypothesis only for K ≤ 3. The same identity at widths 2, 3 and 4 (K ≤ 8, 6, 5) tests the definition of `transfer`, not `htr`.
- `hsup`: Z(K, 6)^k ≤ Z(K, 6k), the superadditivity of §1 with r = 0, stated for every K. With Z = `pmCount`, checked only for K ≤ 2 and k ≤ 2. The check at width 2 (K ≤ 4) is the same inequality at another width.

That `pmCount` counts the perfect matchings of the king board is not formalized either: it rests on the values 1, 3 and 280 of A239273 and on its agreement with `transfer`.

So the pilot proves the analytic half of the argument and the certificate, and leaves the two combinatorial facts as hypotheses. Proving them for every K and w means defining perfect matchings of the king board in Mathlib's `SimpleGraph` and a bijection with transfer paths.

## Reductions

A reduction states an open step as a target in `Statements/`, a file with no proofs, and proves in `Reductions/` that a few named hypotheses imply it. The target is a `def ... : Prop`, and the theorem `main` names it in its type, so a proof of the target can only have that exact type.

| Target | Statement | Hypotheses | Reduction |
| --- | --- | --- | --- |
| `Statements.EntropyLowerW6` | for every ε > 0 there is K_0 such that log pmCount(K, 6k) / (6kK) ≥ log(18345852/10^6)/6 − ε for K ≥ K_0 and k ≥ 1 | `H1`: pmCount(K, 6) = (T_6^K)_{00} for every K. `H2`: pmCount(K, 6)^k ≤ pmCount(K, 6k) for every K and k | `Reductions.EntropyLowerW6.main : H1 → H2 → EntropyLowerW6`, from `entropy_lower` with Z = `pmCount` |

`H1` and `H2` are `htr` and `hsup` above, stated for the real count instead of an arbitrary Z. The kernel checks `H1` only for K ≤ 3 and `H2` only for K ≤ 2 and k ≤ 2. That `pmCount` counts the perfect matchings of the king board stays unformalized, as above.

`Axioms.lean` also checks the shape. Every declaration of a `Statements` module must be a `Prop` definition, so no proof sits there. Every `Reductions` module must have a `main` whose conclusion is such a definition. It must have 2 to 4 hypotheses, each a distinct `Prop` definition of the same module. No hypothesis may use the target, directly or through other definitions of this directory, so an alias of the target or "target or not target" fails. The check is syntactic: a hypothesis that copies the body of the target without naming it is not caught.

## Limits

The kernel check at w = 8 (256 states, n = 32) ran out of the 5.3 GiB of the Docker VM; w = 6 (64 states) takes about 25 s. The bounds for larger w in the paper stay with the float certificate of `king-entropy/src/bounds.py` and its audit.

## The two top diagonal counts of A401673

`A401673.lean` proves, for every board 2m x 2n with m, n ≥ 0, how many domicule tilings have no straight piece and how many have exactly two. A tiling is a function f on the cells with f (f x) = x whose every value is a king neighbour of x; diagonal pieces may cross.

| Theorem | Statement |
| --- | --- |
| `count_zero` | exactly one tiling has only diagonal pieces |
| `count_two` | 2 · (number of tilings with exactly two horizontal or vertical pieces) = m n (m + n + 2) |
| `T_top`, `T_top_sub_one` | with T(n, k) the number of tilings of the 2n x 2n square with 2k diagonal pieces, as in A401673: T(n, n²) = 1 and, for n ≥ 1, T(n, n² − 1) = n²(n + 1) |

The proof has three steps. Coloring the rows alternately, a horizontal piece covers two cells of one color and every other piece one of each, so 4 divides the number of cells under horizontal pieces (`four_dvd_hCount`). Two straight pieces are therefore both vertical or both horizontal, and transposition (`card_transpose`) reduces the second case to the first.

Without horizontal pieces, rows 2k and 2k + 1 match each other (`row_partner`), so each such band is a permutation σ of the columns with |σ(j) − j| ≤ 1. Read from the left, a band is a sequence of vertical pieces and crossed pairs (`step`, `reach`). So a band with no vertical piece is all crossed pairs (`band_zero`), no band has exactly one (`band_one`), and the two vertical pieces of a band stand at an even and an odd column (`band_two`).

The tilings with two vertical pieces are then the boards `Ψ (k, s, t)` with s ≤ t < n, vertical pieces at columns 2s and 2t + 1 of band k, which gives m · n(n + 1)/2 of them.

`check_a401673.py` counts the same tilings independently, by a transfer over the cells in row order that keeps the number of straight pieces up to 2: `python3 -I check_a401673.py 12` checks all 144 boards up to 24 x 24 in about 11 s on an Apple M4, and the `Lean` job of CI runs it.

## The triangular sign rule

`TriangularKasteleyn.lean` checks the face counts of the written proof in [Kasteleyn orientation](../../notes/triangular-lattice/01-rectangles.md#kasteleyn-orientation), [The seam](../../notes/triangular-lattice/02-cylinders.md#the-seam) and [The four Pfaffians](../../notes/triangular-lattice/03-tori.md#the-four-pfaffians): that the signs of [`A401988.gp`](../../oeis/A401988/A401988.gp) and of the Pfaffian solver give every triangle an odd number of edges oriented one way around it. It imports nothing beyond the Lean core.

An edge is a cell (x, y) and a step k: 0 down to (x + 1, y), 1 right to (x, y + 1), 2 diagonal to (x + 1, y + 1). `rowRule` is true when the program puts +1 on the edge, so that it points along its step: every step except down and right from an even row. `colRule` is the same with the column in place of the row, the rule the solver takes when the number of rows is odd. `fwd` negates the edges across the row seam when `fr` is set and across the column seam when `fc` is set. A face is a list of its edges in counterclockwise order, each with a flag that is true when the counterclockwise walk follows the step, and `ccwCount` counts the edges that point counterclockwise. `upper w x y` and `lower h x y` are the two triangles of the unit square at (x, y), with the next column and row taken modulo w and h, and `hole w` is row 0 walked with y increasing.

| Theorem | Statement |
| --- | --- |
| `row_upper`, `row_lower` | under `rowRule` every triangle has an odd number of counterclockwise edges, for any seam signs |
| `col_upper`, `col_lower` | under `colRule` every triangle has an even number of counterclockwise edges, so an odd number of clockwise ones |
| `row_hole` | under `rowRule` row 0 has one edge pointing along y with the column seam negated and none without |
| `col_hole` | under `colRule`, with w even, row 0 has w/2 − 1 edges pointing along y with the column seam negated and w/2 without |

The hypotheses: `upper` lies on the board (y < w) and `lower` too (x < h). Each rule looks at one coordinate only, so `row_upper` holds for any w and `col_lower` for any h; `col_upper` needs y + 1 < w or w even, and `row_lower` x + 1 < h or h even, so that the pattern of period 2 closes across the seam the triangle crosses. `col_hole` needs w even and positive, `row_hole` w positive. These cover every triangle the solver builds, since it takes the row rule only when h is even and the column rule only when h is odd, where w must be even for a tiling to exist. A rectangle is the case where no triangle crosses a seam. Two steps stay in the written proof: that these lists are the faces of the board in counterclockwise order, and Lemma 8.3.3 of Lovász and Plummer, which turns the face counts into the Pfaffian.

## Build

```sh
lake exe cache get
lake build
lake env lean --run Axioms.lean
lake build AxiomFixture && python3 -I test_axioms.py
```

The last line checks the gate itself: `test/AxiomFixture.lean` holds a theorem proved by `sorry`, one by `native_decide`, a new `axiom` with a theorem that uses it, and one clean theorem, and `test_axioms.py` requires the gate to reject the first four and pass the last. Under `test/AxiomFixture/` it also holds a target, a statement module with a proof in it, and one reduction per rule of the shape check besides a correct one; the gate must reject each of them but the correct one. It also runs the gate on the whole formalization and compares the modules it found with the `.lean` files on disk. The fixture is a library outside `defaultTargets`, so `lake build` leaves it out. Lean is not installed on the host: the commands run in a container with elan (`ELAN_HOME` in a volume), or in the `Lean` job of CI. To write a certificate for another width, `python3 certificate.py <w> > KingEntropy/Certificate.lean`.
