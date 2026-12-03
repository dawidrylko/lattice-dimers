# A004003

[OEIS A004003](https://oeis.org/A004003): number of domino tilings of the $2n \times 2n$ square.

## Contribution

- The formula $a(n) = (-1)^n \mathrm{Res}(P(x), P(-x))$, where $P(x^2) = U_{2n}(x/2)$, and its PARI program, submitted 15 October 2026.
- The cross-reference to A401673, whose column $k = 0$ is this sequence, submitted 11 November 2026.

## Status

Approved 11 November 2026, revision #172.

## Files

| file | content |
| --- | --- |
| [A004003.txt](A004003.txt) | the `%F`, `%o` and `%Y` lines contributed |
| [b004003.txt](b004003.txt) | $n = 0, \dots, 44$, printed alike by the generators [`b004003.rs`](b004003.rs), [`b004003.py`](b004003.py) and [`b004003.js`](b004003.js); identical to the published b-file of Alois P. Heinz on 1 November 2026, its independent check; `buildBFiles.js --check` also compares it with [`domino-rectangle-formula.js`](../../js/solvers/domino-rectangle-formula.js), which computes the same resultant |
| [A004003.gp](A004003.gp) | the program of the `%o` line |
| [b004003.rs](b004003.rs) | the generator of the b-file in Rust |
| [b004003.py](b004003.py) | the generator of the b-file in Python |
| [b004003.js](b004003.js) | the generator of the b-file in JavaScript |

## Claims

The table lists each mathematical statement of this entry and of this README with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| $a(n) = (-1)^n \mathrm{Res}(P(x), P(-x))$ with $P(x^2) = U_{2n}(x/2)$, P monic with the roots $4\cos^2(j\pi/(2n+1))$. | checked | the generators agree with the published entry and with [`domino-rectangle-formula.js`](../../js/solvers/domino-rectangle-formula.js), which computes the same resultant | written proof: it follows from the product formula of Kasteleyn and of Temperley and Fisher once the roots are paired, a step no README writes out |
| Column $k = 0$ of A401673 and of A403080 is this sequence. | proved in writing | by definition: a tiling without diagonal pieces is a domino tiling | none |

## Notes

The three generators run the same method in Rust, Python and JavaScript, each in its own code: they evaluate the resultant of [`A004003.gp`](A004003.gp) in exact integers as the determinant of the Sylvester matrix by fraction-free elimination. `rust/target/release/b004003 0 44` (after `cargo build --release` in `rust/`), `python3 -I oeis/A004003/b004003.py 0 44` and `node oeis/A004003/b004003.js 0 44` each print the whole b-file, in 1.5 s, 1.4 s and 0.6 s on an Apple M4 on 17 November 2026, so [`spec/limits.json`](../../spec/limits.json) gives each of the three the last term of the b-file, and CI compares their whole output with the b-file.

The b-file is not a contribution: it reproduces the published one from the formula. $a(45)$ has 1015 digits, more than a b-file line may hold.
