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
| $\lim_{n\to\infty} \log a(n)/(4n^2) = \log(\mathrm{A247548})/2$. | open | a sketch in the Notes: each $\lvert\mathrm{Pf}_{ab}\rvert \le a(n) \le 2 \max \lvert\mathrm{Pf}_{ab}\rvert$ and a Riemann sum; the published entry states it without "Conjecture" | written proof: the Riemann sum of an analytic periodic function, with the zero modes of the four Pfaffians handled |
| Conjecture: $a(n) \sim 2 \cdot \mathrm{A247548}^{2n^2}$. | estimated | relative error $4 \cdot 10^{-8}$ at n = 6, at float precision from about n = 10 | written proof: first the signs of the four Pfaffians below, then the exponential convergence of the Riemann sums, since the triangular dimer model is not critical |
| a(n) is the largest of the half sums of the four Pfaffians with one of them negated. | checked | Kasteleyn's theorem for the torus [cited in the entry], with this orientation of the triangular lattice; terms up to n = 8 agree with [`spec/cases/any-lattice-cylinder-torus-modular.json`](../../spec/cases/any-lattice-cylinder-torus-modular.json) | written proof: every triangle of the torus has an odd number of counterclockwise edges under these signs, whatever the seam signs ([Triangles of the torus](../../notes/triangular-lattice/02-cylinders.md#triangles-of-the-torus), `row_upper` and `row_lower` in [`TriangularKasteleyn.lean`](../../research/king-entropy/formal/TriangularKasteleyn.lean)); what is left is the four-Pfaffian theorem of the torus for an orientation with these faces |
| The negated Pfaffian is $\mathrm{Pf}_{00}$ for even n and $\mathrm{Pf}_{10}$ for odd n, the only one whose sign differs, so $a(n)$ is half the sum of the four absolute values. | checked | for n ≤ 40, computed by the generators; not used by them | written proof: the sign of each Pfaffian as a product over the momenta in $\{\pm1\}^2$ |
| The Fourier split along the second seam reduces the Pfaffians to 2n × 2n determinants and Pfaffians. | checked | the three generators agree with each other and with the stored cases up to n = 8 | written proof: the block structure is standard, but no file writes it out |

## Notes

A399633 was a recycled number. Revision #119 allocated it for this entry, so the history of the draft counts on from the sequence it held before, revision #120 is the first save of this entry, revision #124 submits it, and revision #126 submits it again with the comment of the program corrected. The b-file was uploaded as `b399633_1.txt` and installed as `b399633.txt` on approval (revision #128). The entry was approved at revision #127 with the text of #126.

The Kasteleyn matrix is that of [A402693](../A402693/README.md), closed into a torus. Its four Pfaffians $\mathrm{Pf}_{ab}$ keep or negate the edges across each of the two seams. The signs give every triangle of the torus an odd number of counterclockwise edges, the triangles across the seams included ([proof](../../notes/triangular-lattice/02-cylinders.md#triangles-of-the-torus)), but that does not settle the torus. Two further facts are needed: the sign of a tiling in each Pfaffian depends only on the parities of its pieces across the two seams, and for one choice of the negated Pfaffian all four parity classes get the same sign. Kasteleyn's theorem for the torus gives both for a suitable orientation; for these signs they are not proved here (see Claims). Given the first, half of a sum of the four with exactly one of them negated counts every tiling once, with a sign of $+1$ or $-1$, so each such half sum is at most $a(n)$ in absolute value. Given the second, one of them equals $\pm a(n)$. The generators therefore return the largest of the four in absolute value, as the Pfaffian solver [`any-lattice-cylinder-torus-pfaffian.js`](../../js/solvers/any-lattice-cylinder-torus-pfaffian.js) does.

With this orientation the negated Pfaffian is $\mathrm{Pf}_{00}$ for even $n$ and $\mathrm{Pf}_{10}$ for odd $n$, and for every $n \le 40$ it is the only one whose sign differs from the other three. On these terms $a(n)$ is therefore also $(|\mathrm{Pf}_{00}| + |\mathrm{Pf}_{01}| + |\mathrm{Pf}_{10}| + |\mathrm{Pf}_{11}|)/2$. That second form is observed, not proved, and nothing here relies on it. The [PARI program](A399633.gp) takes the largest half sum in absolute value, as the generators do. PARI has no Pfaffian of its own, so the program computes it by eliminating two rows at a time, exactly over the rationals.

The generators take the Fourier transform along the second seam modulo primes $p \equiv 1 \pmod{4n}$. It splits the matrix into $2n \times 2n$ blocks, one for each root $z$ of $z^{2n} = \pm 1$. A block pairs with the block of $1/z$ and gives a determinant. A block with $z = \pm 1$ pairs with itself and gives a Pfaffian. Dividing by the determinant of the transform, a power of a Vandermonde determinant, gives each $\mathrm{Pf}_{ab}$ modulo $p$, and the Chinese remainder theorem rebuilds it with its sign. One more prime checks the result.

The number of primes comes from the Kahn-Lovasz bound on the perfect matchings of a 6-regular graph, plus 8 bits. For $n = 1$ the bound does not hold, since the parallel edges count twice: it gives 8.96, while $a(1) = 12$. The 8 added bits cover that.

The terms up to $n = 8$ agree with the transfer-matrix solver through `spec/cases/`, and those up to $n = 10$ and at $n = 20$ with the Pfaffian solver, a separate program. CI runs the Rust generator over the whole b-file and the Python and JavaScript ones up to the last terms of [`spec/limits.json`](../../spec/limits.json). On 25 November 2026, on an Apple M4, `b399633` printed the whole b-file in 0.8 s, `b399633.js` in 51 s on one core and `b399633.py` in about four minutes. $a(36)$, the last term, has 966 digits. $a(37)$ has 1020, more than the 1000 digits a b-file line may hold.

Each $|\mathrm{Pf}_{ab}|$ is at most $a(n)$, and $a(n)$ is at most twice the largest of them. With the bulk free energy of A247548 this sketches the limit in the FORMULA line; Claims lists it as open until the Riemann sums are bounded. The asymptotic $a(n) \sim 2 \cdot \mathrm{A247548}^{2n^2}$ is a conjecture checked on the b-file. Its relative error falls from $8 \cdot 10^{-2}$ at $n = 1$ to $4 \cdot 10^{-8}$ at $n = 6$, and from about $n = 10$ on it stays at the precision of the floating-point check.
