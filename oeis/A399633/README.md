# A399633

[OEIS A399633](https://oeis.org/A399633): number of tilings of the $2n \times 2n$ torus on the triangular lattice.

## Contribution

- The new entry with the b-file of $n = 0, \dots, 36$, drafted 25 November 2026.

## Status

Approved 1 December 2026, revision #128.

## Files

| file | content |
| --- | --- |
| [A399633.txt](A399633.txt) | the full entry text as published, with the data on one `%S` line and without the keyword `new` |
| [b399633.txt](b399633.txt) | $n = 0, \dots, 36$, printed alike by the generators [`b399633.rs`](b399633.rs), [`b399633.py`](b399633.py) and [`b399633.js`](b399633.js); identical to the b-file the OEIS installed on 1 December 2026; its terms up to $n = 8$ are checked against [`spec/cases/any-lattice-cylinder-torus-modular.json`](../../spec/cases/any-lattice-cylinder-torus-modular.json), and the [triangular tori notebook](../../notes/triangular-lattice/03-tori.md) checks those up to $n = 10$ and at $n = 20$ against the Pfaffian solver |
| [A399633.gp](A399633.gp) | the program of the `%o` lines |
| [b399633.rs](b399633.rs) | the generator of the b-file in Rust |
| [b399633.py](b399633.py) | the generator of the b-file in Python |
| [b399633.js](b399633.js) | the generator of the b-file in JavaScript |

## Claims

The table lists each mathematical statement of this entry and of this README with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| $\lim_{n\to\infty} \log a(n)/(4n^2) = \log(\mathrm{A247548})/2$. | proved in writing | [The asymptotic](../../notes/triangular-lattice/03-tori.md#the-asymptotic); the published entry states it without "Conjecture" | none |
| $a(n) \sim 2 \cdot \mathrm{A247548}^{2n^2}$; the published entry still calls it a conjecture. | proved in writing | [The asymptotic](../../notes/triangular-lattice/03-tori.md#the-asymptotic), with relative error $O(n^2 e^{-0.28n})$; also relative error $4 \cdot 10^{-8}$ at n = 6, at float precision from about n = 10 | none |
| a(n) is the largest of the half sums of the four Pfaffians with one of them negated. | proved in writing | [The four Pfaffians](../../notes/triangular-lattice/03-tori.md#the-four-pfaffians), with the theorem of Cimasoni and Reshetikhin for the torus cited there; the face counts in Lean ([`TriangularKasteleyn.lean`](../../research/formal/TriangularKasteleyn.lean)); also terms up to n = 8 agree with [`spec/cases/any-lattice-cylinder-torus-modular.json`](../../spec/cases/any-lattice-cylinder-torus-modular.json) | Lean: the face counts are there; the cited theorem is not formalized here |
| The negated Pfaffian is $\mathrm{Pf}_{00}$ for even n and $\mathrm{Pf}_{10}$ for odd n, the only one whose sign differs, so $a(n)$ is half the sum of the four absolute values. | proved in writing | [The four Pfaffians](../../notes/triangular-lattice/03-tori.md#the-four-pfaffians); also computed for n ≤ 40 by the generators, which do not use it | Lean: linear algebra, apart from the cited theorem |
| The Fourier split along the second seam reduces the Pfaffians to 2n × 2n determinants and Pfaffians. | checked | the three generators agree with each other and with the stored cases up to n = 8 | written proof: [The four Pfaffians](../../notes/triangular-lattice/03-tori.md#the-four-pfaffians) writes out the blocks over the complex numbers; the version modulo a prime is not written out |

## Notes

A399633 was a recycled number. Revision #119 allocated it for this entry, so the history of the draft counts on from the sequence it held before, revision #120 is the first save of this entry, revision #124 submits it, and revision #126 submits it again with the comment of the program corrected. The b-file was uploaded as `b399633_1.txt` and installed as `b399633.txt` on approval (revision #128). The entry was approved at revision #127 with the text of #126.

The Kasteleyn matrix is that of [A402693](../A402693/README.md), closed into a torus. Its four Pfaffians $\mathrm{Pf}_{ab}$ keep or negate the edges across the two seams: $a = 1$ negates those across the seam between the last row and the first, $b = 1$ those across the seam between the last column and the first. The signs give every triangle of the torus an odd number of counterclockwise edges, the triangles across the seams included ([proof](../../notes/triangular-lattice/02-cylinders.md#triangles-of-the-torus)). By the theorem of Cimasoni and Reshetikhin for such orientations, one of the half sums of the four with exactly one of them negated is $\pm a(n)$, and none is larger in absolute value ([proof](../../notes/triangular-lattice/03-tori.md#the-four-pfaffians)). The generators therefore return the largest of the four in absolute value, as the Pfaffian solver [`any-lattice-cylinder-torus-pfaffian.js`](../../js/solvers/any-lattice-cylinder-torus-pfaffian.js) does.

With this orientation the negated Pfaffian is $\mathrm{Pf}_{00}$ for even $n$ and $\mathrm{Pf}_{10}$ for odd $n$, and it is the only one whose sign differs from the other three. So $a(n)$ is also $(|\mathrm{Pf}_{00}| + |\mathrm{Pf}_{01}| + |\mathrm{Pf}_{10}| + |\mathrm{Pf}_{11}|)/2$. The same section proves this second form; the generators do not rely on it. The [PARI program](A399633.gp) takes the largest half sum in absolute value, as the generators do. Its comment, published in the `%o` lines, credits the statement about the half sums to Kasteleyn's theorem for the torus. The proof here rests on the theorem of Cimasoni and Reshetikhin instead. PARI has no Pfaffian of its own, so the program computes it by eliminating two rows at a time, exactly over the rationals.

The generators take the Fourier transform along the second seam modulo primes $p \equiv 1 \pmod{4n}$. It splits the matrix into $2n \times 2n$ blocks, one for each root $z$ of $z^{2n} = \pm 1$. A block pairs with the block of $1/z$ and gives a determinant. A block with $z = \pm 1$ pairs with itself and gives a Pfaffian. Dividing by the determinant of the transform, a power of a Vandermonde determinant, gives each $\mathrm{Pf}_{ab}$ modulo $p$, and the Chinese remainder theorem rebuilds it with its sign. One more prime checks the result.

The number of primes comes from the Kahn-Lovasz bound on the perfect matchings of a 6-regular graph, plus 8 bits. For $n = 1$ the bound does not hold, since the parallel edges count twice: it gives 8.96, while $a(1) = 12$. The 8 added bits cover that.

The terms up to $n = 8$ agree with the transfer-matrix solver through `spec/cases/`, and those up to $n = 10$ and at $n = 20$ with the Pfaffian solver, a separate program. CI runs the Rust generator over the whole b-file and the Python and JavaScript ones up to the last terms of [`spec/limits.json`](../../spec/limits.json). On 25 November 2026, on an Apple M4, `b399633` printed the whole b-file in 0.8 s, `b399633.js` in 51 s on one core and `b399633.py` in about four minutes. $a(36)$, the last term, has 966 digits. $a(37)$ has 1020, more than the 1000 digits a b-file line may hold.

Each $|\mathrm{Pf}_{ab}|$ is the exponential of a Riemann sum of an analytic periodic function, whose integral is that of A247548. The four agree up to an exponentially small relative error, which gives the limit and the asymptotic $a(n) \sim 2 \cdot \mathrm{A247548}^{2n^2}$ of the FORMULA lines ([proof](../../notes/triangular-lattice/03-tori.md#the-asymptotic)). On the b-file the relative error falls from $8 \cdot 10^{-2}$ at $n = 1$ to $4 \cdot 10^{-8}$ at $n = 6$, and from about $n = 10$ on it stays at the precision of the floating-point check.
