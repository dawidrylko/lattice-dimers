# A403080

[OEIS A403080](https://oeis.org/A403080): triangle of the tilings of the $2n \times 2n$ board of the triangular lattice by the number of diagonal pieces.

## Contribution

- The new entry with the b-file of rows 0..10, drafted 2 December 2026.

## Status

Approved 23 December 2026, revision #15.

Revision #6 submits the entry. On review an editor extended the data with the first five terms of row 5, taken from the b-file (revision #7), and approved it (revision #8). The b-file was uploaded as `b403080_1.txt` and installed as `b403080.txt` on approval (revision #9). Revisions #10 to #15 are an edit by another contributor: a link and a note on the `%F` line of the conjecture. The Claims section below lists only the evidence of this repository.

## Files

| file | content |
| --- | --- |
| [A403080.txt](A403080.txt) | the full entry text as published, with the data on one `%S` line and without the keywords `new` and `changed` |
| [b403080.txt](b403080.txt) | rows 0..10, 341 terms, identical to the b-file the OEIS installed on 9 December 2026; rows 0..8 are printed alike by the generators [`b403080.rs`](b403080.rs), [`b403080.py`](b403080.py) and [`b403080.js`](b403080.js), rows 9 and 10 come from the solvers of the site; its terms up to row 8 are checked against [`spec/cases/any-lattice-rectangle-polynomial-modular.json`](../../spec/cases/any-lattice-rectangle-polynomial-modular.json) |
| [A403080.gp](A403080.gp) | the program of the `%o` lines |
| [b403080.rs](b403080.rs) | the generator of the b-file in Rust |
| [b403080.py](b403080.py) | the generator of the b-file in Python |
| [b403080.js](b403080.js) | the generator of the b-file in JavaScript |

## Claims

The table lists each mathematical statement of this entry and of this README with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| The number of diagonal pieces is even. | proved in writing | the checkerboard argument in the entry | none |
| A tiling has at most $2n(n-1)$ diagonal pieces. | proved in writing | the comment of the entry: each of the 2n lines $j - i = d$ with d odd has odd length and needs a cell under a grid edge, and each grid edge has exactly one cell on such a line | none |
| Conjecture: $T(n, n(n-1)) = n!^2$ for even n and $(n-1)!\,(n+1)!$ for odd n. | checked | for n ≤ 10 on the b-file: rows up to 8 agree with [`spec/cases/any-lattice-rectangle-polynomial-modular.json`](../../spec/cases/any-lattice-rectangle-polynomial-modular.json), rows 9 and 10 come from the solvers of the site alone | written proof: at the maximum the grid edges are forced, and the count splits into independent factors |
| Each coefficient is at most the matching coefficient of A401673, so its primes cover this triangle. | proved in writing | a tiling of the triangular lattice is a domicule tiling | none |

## Notes

The three generators are those of [A401673](../A401673/README.md) without the piece to the down-left neighbour. Row $n$ is a polynomial of degree $n(n-1)$ in $x^2$: they count the tilings of the $2n \times 2n$ board modulo primes by the dynamic programming of [`A403080.gp`](A403080.gp) with $x = j$ for $j = 0, \dots, n(n-1)$, and interpolate the polynomial through these values of $x^2 = j^2$. The primes are those of A401673, whose bound on the king's graph also bounds every coefficient here, plus one that checks each term.

The two comments of the entry carry their proofs, as the notebook [`04-rectangles-by-diagonal-pieces.md`](../../notes/triangular-lattice/04-rectangles-by-diagonal-pieces.md) does: the number of diagonal pieces is even by a checkerboard coloring, and at most $2n(n-1)$ because each of the $2n$ diagonal lines $j - i = d$ with $d$ odd has an odd number of cells, so it holds a cell covered by a domino, and a domino has one cell on such a line. The `%F` line on the last term of each row, $n!^2$ for even $n$ and $(n-1)!\,(n+1)!$ for odd $n$, is a conjecture checked on rows 1..10.

`node oeis/A403080/b403080.js 0 176`, rows 0..8, takes 18 s and `python3 -I oeis/A403080/b403080.py 0 176` 11 s on the 10 cores of an Apple M4 on 2 December 2026. CI runs the Rust generator up to $n = 176$, the end of row 8, and the Python and JavaScript ones up to $n = 119$, the end of row 7. These last terms are in [`spec/limits.json`](../../spec/limits.json), and `FULL_CASES=1` runs the whole b-file in all three, which has not been timed. Row 10 came from `js/solvers/any-lattice-rectangle-polynomial-modular.js -r 20 -c 20 --lattice triangular` and agrees with A401988 and A004003 as rows 0..9 do.
