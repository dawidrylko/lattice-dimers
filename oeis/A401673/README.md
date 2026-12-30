# A401673

[OEIS A401673](https://oeis.org/A401673): triangle of the domicule tilings of the $2n \times 2n$ square by the number of diagonal pieces.

## Contribution

- The new entry with the b-file of rows 0..10, submitted 1 November 2026.
- An edit, submitted 2 December 2026: the proved `%F` lines, the link to the Lean proof and the notebook link.
- An edit, submitted 29 December 2026: the cross-reference to A403080, the same triangle on the triangular lattice.

## Status

Approved 29 December 2026, revision #16.

The edit of 2 December 2026, approved the same day at revision #12, replaced the conjecture of the `%F` line, proved in Lean (see Notes), by two lines, `T(n,n^2) = 1.` and `T(n,n^2-1) = A011379(n) = n^2*(n+1) for n >= 1.`; the bound $n \ge 1$ is the hypothesis of `T_top_sub_one`, since row 0 has no $k = -1$. It moved the notebook link to `notes/domicules/rectangles-by-diagonal-pieces.html`, the page that `notes/diagonals.html` redirects to, and added a link to [`A401673.lean`](../../research/formal/A401673.lean) pinned to the commit of #186. The comment on how rows 0..10 were computed stays, the author's choice, and keeps its row of `ACCEPTED` in [`editorRules.js`](../editorRules.js) under `comment-provenance`.

## Files

| file | content |
| --- | --- |
| [A401673.txt](A401673.txt) | the full entry text as published, with the data on one `%S` line and without the keywords `new` and `changed` |
| [b401673.txt](b401673.txt) | rows 0..10, 396 terms, printed alike by the generators [`b401673.rs`](b401673.rs), [`b401673.py`](b401673.py) and [`b401673.js`](b401673.js); identical to the published b-file on 11 November 2026; its terms up to row 10 are checked against [`spec/cases/domicule-rectangle-polynomial-modular.json`](../../spec/cases/domicule-rectangle-polynomial-modular.json) |
| [A401673.gp](A401673.gp) | the program of the `%o` lines |
| [b401673.rs](b401673.rs) | the generator of the b-file in Rust |
| [b401673.py](b401673.py) | the generator of the b-file in Python |
| [b401673.js](b401673.js) | the generator of the b-file in JavaScript |

## Claims

The table lists each mathematical statement of this entry and of this README with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| The number of diagonal pieces is even. | proved in writing | the checkerboard argument in the entry | none |
| $T(n, n^2) = 1$ and, for $n \ge 1$, $T(n, n^2 - 1) = n^2(n + 1)$. | proved in Lean | `T_top` and `T_top_sub_one` of [`A401673.lean`](../../research/formal/A401673.lean), with no hypothesis beyond $n \ge 1$ for the second; the entry carries it as two `%F` lines since the edit approved 2 December 2026, revision #12 (see [Status](#status)) | none |
| On the 2m × 2n board, $2 \cdot$ (tilings with exactly two straight pieces) $= mn(m + n + 2)$. | proved in Lean | `count_two` of [`A401673.lean`](../../research/formal/A401673.lean) | none |
| Row n is a polynomial of degree $n^2$ in $x^2$, recovered by interpolation at $n^2 + 1$ points modulo primes above $n^2$. | proved in writing | standard interpolation, each coefficient at most A239273(n) | none |

## Notes

The three generators run the same method in Rust, Python and JavaScript, each in its own code. Row $n$ is a polynomial of degree $n^2$ in $x^2$. They count the tilings of the $2n \times 2n$ board modulo primes by the dynamic programming of [`A401673.gp`](A401673.gp) with $x = j$ for $j = 0, \dots, n^2$, and interpolate the polynomial through these values of $x^2 = j^2$. A coefficient is at most the row sum $A239273(n)$. The Kahn-Lovasz bound on that sum sets the number of primes, plus one that checks each term.

`rust/target/release/b401673 0 395` (after `cargo build --release` in `rust/`) prints the whole b-file in 316 s, `python3 -I oeis/A401673/b401673.py 0 395` (after `python3 -m pip install -e python`) in 1307 s and `node oeis/A401673/b401673.js 0 395` in 1564 s, all three on the 10 cores of an Apple M4 on 17 November 2026. So CI runs the Rust generator up to $n = 212$, the end of row 8, and the Python and JavaScript ones up to $n = 147$, the end of row 7. These last terms are in [`spec/limits.json`](../../spec/limits.json), and `FULL_CASES=1` runs every term in all three.

The two statements that the `%F` line gave as a conjecture until 2 December 2026, $T(n, n^2) = 1$ for every $n$ and $T(n, n^2 - 1) = n^2 (n + 1)$ for $n \ge 1$, are proved in Lean, together with the count $mn(m + n + 2)/2$ of tilings with exactly two dominoes on the $2m \times 2n$ rectangle: [`research/formal/A401673.lean`](../../research/formal/A401673.lean), described in its [README](../../research/formal/README.md).

The b-file was uploaded as `b401673_1.txt` and installed as `b401673.txt` on approval.
