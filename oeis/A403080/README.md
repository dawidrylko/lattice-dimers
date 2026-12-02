# A403080

[OEIS A403080](https://oeis.org/draft/A403080): triangle of the tilings of the $2n \times 2n$ board of the triangular lattice by the number of diagonal pieces.

## Contribution

- The new entry with the b-file of rows 0..10, drafted 2 December 2026.

## Status

Proposed 2 December 2026, revision #6 of the draft.

## Files

| file | content |
| --- | --- |
| [A403080.txt](A403080.txt) | the full entry text as planned for the draft, with the data on one `%S` line and the link planned for the upload of the b-file as `b403080_1.txt` |
| [b403080.txt](b403080.txt) | rows 0..10, 341 terms; rows 0..8 are printed alike by the generators [`b403080.rs`](b403080.rs), [`b403080.py`](b403080.py) and [`b403080.js`](b403080.js), rows 9 and 10 come from the solvers of the site; its terms up to row 8 are checked against [`spec/cases/any-lattice-rectangle-polynomial-modular.json`](../../spec/cases/any-lattice-rectangle-polynomial-modular.json) |
| [A403080.gp](A403080.gp) | the program of the `%o` lines |
| [b403080.rs](b403080.rs) | the generator of the b-file in Rust |
| [b403080.py](b403080.py) | the generator of the b-file in Python |
| [b403080.js](b403080.js) | the generator of the b-file in JavaScript |

## Notes

The three generators are those of [A401673](../A401673/README.md) without the piece to the down-left neighbour. Row $n$ is a polynomial of degree $n(n-1)$ in $x^2$: they count the tilings of the $2n \times 2n$ board modulo primes by the dynamic programming of [`A403080.gp`](A403080.gp) with $x = j$ for $j = 0, \dots, n(n-1)$, and interpolate the polynomial through these values of $x^2 = j^2$. The primes are those of A401673, whose bound on the king's graph also bounds every coefficient here, plus one that checks each term.

The two comments of the entry carry their proofs, as the notebook [`04-rectangles-by-diagonal-pieces.md`](../../notes/triangular-lattice/04-rectangles-by-diagonal-pieces.md) does: the number of diagonal pieces is even by a checkerboard coloring, and at most $2n(n-1)$ because each of the $2n$ diagonal lines $j - i = d$ with $d$ odd has an odd number of cells, so it holds a cell covered by a domino, and a domino has one cell on such a line. The `%F` line on the last term of each row, $n!^2$ for even $n$ and $(n-1)!\,(n+1)!$ for odd $n$, is a conjecture checked on rows 1..10.

`node oeis/A403080/b403080.js 0 176`, rows 0..8, takes 18 s and `python3 -I oeis/A403080/b403080.py 0 176` 11 s on the 10 cores of an Apple M4 on 2 December 2026. CI runs the Rust generator up to $n = 176$, the end of row 8, and the Python and JavaScript ones up to $n = 119$, the end of row 7. These last terms are in [`spec/limits.json`](../../spec/limits.json), and `FULL_CASES=1` runs the whole b-file in all three, which has not been timed. Row 10 came from `js/solvers/any-lattice-rectangle-polynomial-modular.js -r 20 -c 20 --lattice triangular` and agrees with A401988 and A004003 as rows 0..9 do.
