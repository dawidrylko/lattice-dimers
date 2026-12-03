# A402693

[OEIS A402693](https://oeis.org/A402693): number of tilings of the $2n \times 2n$ cylinder on the triangular lattice.

## Contribution

- The new entry with the b-file of $n = 0, \dots, 36$, drafted 25 November 2026.

## Status

Approved 1 December 2026, revision #8.

## Files

| file | content |
| --- | --- |
| [A402693.txt](A402693.txt) | the full entry text as published, with the data on one `%S` line and without the keyword `new` |
| [b402693.txt](b402693.txt) | $n = 0, \dots, 36$, printed alike by the generators [`b402693.rs`](b402693.rs), [`b402693.py`](b402693.py) and [`b402693.js`](b402693.js); identical to the b-file the OEIS installed on 1 December 2026; its terms up to $n = 10$ are checked against [`spec/cases/any-lattice-cylinder-torus-modular.json`](../../spec/cases/any-lattice-cylinder-torus-modular.json) and [`spec/cases/any-lattice-cylinder-torus-polynomial-modular.json`](../../spec/cases/any-lattice-cylinder-torus-polynomial-modular.json) |
| [A402693.gp](A402693.gp) | the program of the `%o` lines |
| [b402693.rs](b402693.rs) | the generator of the b-file in Rust |
| [b402693.py](b402693.py) | the generator of the b-file in Python |
| [b402693.js](b402693.js) | the generator of the b-file in JavaScript |

## Claims

The table lists each mathematical statement of this entry and of this README with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| $\lim_{n\to\infty} \log a(n)/(4n^2) = \log(\mathrm{A247548})/2$. | open | no proof in this repository; the published entry states it without "Conjecture" | written proof: the momentum split along the seam and a Riemann sum, as for A399633 |
| Of the two seam signs, the larger $\lvert\det K\rvert$ is $a(n)^2$. | proved in writing | with the seam negated the program's signs are a Kasteleyn orientation of the annulus, and the other matrix gives the difference by the parity of the pieces across the seam: [The seam](../../notes/triangular-lattice/02-cylinders.md#the-seam), with the face counts in Lean ([`TriangularKasteleyn.lean`](../../research/king-entropy/formal/TriangularKasteleyn.lean)); also terms up to n = 10 agree with the stored cases of [`any-lattice-cylinder-torus-modular.json`](../../spec/cases/any-lattice-cylinder-torus-modular.json) and, for n = 1, 3, 4 and 5, of [`any-lattice-cylinder-torus-polynomial-modular.json`](../../spec/cases/any-lattice-cylinder-torus-polynomial-modular.json) | Lean: the face counts are there; the annulus drawing and the planar theorem need plane embeddings, which Mathlib lacks |
| Two primes above 36 keep a(1) exact although the Kahn-Lovász bound on the number of perfect matchings, proved by Alon and Friedland, fails at n = 1. | proved in writing | arithmetic in the Notes | none |

## Notes

Revision #2 is the saved draft before its b-file and links, revision #3 adds them, and revision #4 submits it unchanged. Revision #5 adds A399633, the $2n \times 2n$ torus, to the cross-references. Revision #6 submits it again. The b-file was uploaded as `b402693_1.txt` and installed as `b402693.txt` on approval (revision #8). The entry was approved at revision #7 with the text of #6.

The three generators are those of [A401988](../A401988/README.md), moved to the cylinder. They compute $\det K$ of the Kasteleyn matrix of the [PARI program](A402693.gp) modulo primes by banded elimination. They do it twice: once with the edges across the seam as they are, once with their signs flipped. The Chinese remainder theorem rebuilds both, and the larger one must be an exact square. The cylinder is planar, and with the seam negated the signs of the program are a Kasteleyn orientation ([proof](../../notes/triangular-lattice/02-cylinders.md#the-seam)), so that Pfaffian is the number of tilings up to sign. The other is the difference between the tilings with an even and with an odd number of pieces across the seam.

The cells are numbered row by row. An edge across the seam then joins cells at most $2n - 1$ apart, so the band of A401988 holds it. On the cylinder of circumference 2 the two edges between the same cells add.

The primes are those of A401988: below $2^{26}$ in `b402693.js` for a product above Hadamard's bound, and the primes of `rust/core` and `python/lattice_dimers/core` below $2^{31}$ under the Kahn-Lovasz bound, plus one that checks the result, in `b402693.rs` and `b402693.py`. The Kahn-Lovasz bound does not hold for the doubled edges of the cylinder of circumference 2: it gives 24, while $a(1)^2 = 36$. The list still has two primes, both above 36, so $a(1)$ comes out exact.

`buildBFiles.js` checks the terms up to $n = 10$ against `spec/cases/`. That folder also holds the $40 \times 40$ board, $a(20)$. The terms up to $n = 20$ agree with the Pfaffian solver of the site, [`any-lattice-cylinder-torus-pfaffian.js`](../../js/solvers/any-lattice-cylinder-torus-pfaffian.js). From $n = 6$ to $n = 19$ they also agree with a dense determinant in 64-bit floats, to $10^{-12}$ in the logarithm. CI runs the Rust generator over the whole b-file and the Python and JavaScript ones up to the last terms of [`spec/limits.json`](../../spec/limits.json). `rust/target/release/b402693 0 36` (after `cargo build --release` in `rust/`) printed the whole b-file in 29 s on 25 November 2026, in a Docker container limited to two cores of an Apple M4, and `b402693.js` printed the same terms for $n = 0, \dots, 37$, run on the same day as two processes of one core each. $a(36)$, the last term, has 953 digits; $a(37)$ has 1007, more than the 1000 digits a b-file line may hold.
