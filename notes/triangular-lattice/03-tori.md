# Triangular lattice: tilings of the 2n × 2n torus

A notebook: every code cell below runs when the site is built, and its output is printed under it. On GitHub only the code is shown; the [rendered page](https://dawidrylko.github.io/lattice-dimers/notes/triangular-lattice/tori.html) has the results. It counts the perfect matchings of the triangular lattice on tori, boards whose opposite edges are glued in both directions. The project counts this lattice for comparison with [dominoes](../dominoes/03-tori.md) and [domicules](../domicules/03-tori.md) on the same boards; the notebook on domicules on tori divides the counts of all three lattices by $e^{sL^2}$. The [cylinders notebook](02-cylinders.md) glues only the left and right edges, and the [rectangles notebook](01-rectangles.md) none.

## The problem

The triangular lattice [1] is the square lattice with one diagonal in every square face, here the one that runs down to the right, so a tiling uses dominoes and diagonal pieces in that one direction. On a torus a piece may cross the column seam, between the last and the first column, or the row seam, between the last and the first row. A piece that crosses a seam is drawn cut, with one half on each side, and the glued edges are marked, one pair with one tick and the other with two. The drawings show 4 tilings of the $8 \times 8$ torus, spread over the numbering.

```js run
const { drawTilings } = require('./site/notes.js');
const { svgs, total } = drawTilings({ rowCount: 8, colCount: 8, lattice: 'triangular', surface: 'torus', spread: 4 });

figure(svgs, `4 of the ${total} tilings of the triangular lattice on the 8 × 8 torus.`);
```

## The Pfaffian solver

[`any-lattice-cylinder-torus-pfaffian.js`](../../js/solvers/any-lattice-cylinder-torus-pfaffian.js) counts in polynomial time: it eliminates matrices of $wh \times wh$ entries. A torus is not planar, so Kasteleyn's theorem gives no single Pfaffian. Fendley, Moessner and Sondhi [1] count the triangular lattice on a torus with four, one per pair of signs on the edges across the two seams: the count is half of the sum of three of them minus the fourth.

Which one is subtracted depends on the choice of the signs, so the solver forms all four such combinations. Each adds the numbers of tilings in four classes, by the parities of the pieces across the two seams, with a sign per class. In one combination the four signs agree, so the solver returns the largest absolute value; [The four Pfaffians](#the-four-pfaffians) proves it.

```math
a = \max_{u, v \in \{0, 1\}} \frac{1}{2} \Bigl\lvert \sum_{u', v' \in \{0, 1\}} \mathrm{Pf}\, K_{u'v'} - 2\, \mathrm{Pf}\, K_{uv} \Bigr\rvert
```

Here $K_{uv}$ is the skew-symmetric matrix of the edge signs of the board, $wh \times wh$ entries with $K_{ij} = -K_{ji}$ the sum of the signs $\pm 1$ of the edges from cell $i$ to cell $j$ (one edge, except on a side of 2), where the signs of the edges across the row seam are flipped when $u = 1$ and those across the column seam when $v = 1$. $\mathrm{Pf}$ is the Pfaffian, and $a$ is the number of tilings.

Inside the board it uses the signs of [`A401988.gp`](../../oeis/A401988/A401988.gp), alternating by rows or, when the number of rows is odd, by columns. The solver counts modulo primes. They are below $2^{31}$ in Rust and Python and below $2^{26}$ in JavaScript, where a sum of two products of residues has to stay exact in a double. The Chinese remainder theorem rebuilds the count, and one more prime checks it.

A board has at most 1600 cells. That is a limit of memory, because every thread keeps a whole matrix. The same algorithm is in Rust, [`any-lattice-cylinder-torus-pfaffian.rs`](../../rust/solvers/any-lattice-cylinder-torus-pfaffian.rs), and in Python, [`any_lattice_cylinder_torus_pfaffian.py`](../../python/lattice_dimers/solvers/any_lattice_cylinder_torus_pfaffian.py).

## The Modular solver

[`any-lattice-cylinder-torus-modular.js`](../../js/solvers/any-lattice-cylinder-torus-modular.js) goes cell by cell with a state of the next $w + 2$ cells. A torus is a sum over the sets $S$ of first-row cells covered from the last row. Each run starts from $S$ and must end with $S$. Rotating the columns maps the runs of $S$ onto those of its rotations, so one run per rotation class is enough. Mirroring the columns does the same on the square lattice and the king's graph, so there one run also stands for a class and its mirror image. The triangular lattice keeps the rotations only, because a mirror image would turn its diagonals the other way. The solver counts modulo primes below $2^{31}$. The Chinese remainder theorem rebuilds the count, and one more prime checks it. The same algorithm is in Rust, [`any-lattice-cylinder-torus-modular.rs`](../../rust/solvers/any-lattice-cylinder-torus-modular.rs), and in Python, [`any_lattice_cylinder_torus_modular.py`](../../python/lattice_dimers/solvers/any_lattice_cylinder_torus_modular.py). The Rust implementation also counts modulo [wide primes](../domicules/01-rectangles.md#wide-primes), the primes below $2^{61}$.

```math
r_i \equiv \sum_{S} \bigl(T_{hw-1} \cdots T_1 T_0\bigr)_{S,S} \pmod{p_i}, \qquad a = \sum_{i=1}^{m} r_i\, M_i \bigl(M_i^{-1} \bmod p_i\bigr) \bmod M, \qquad M_i = \frac{M}{p_i}, \quad M = p_1 \cdots p_m
```

The sum runs over the sets $S$ of cells of the first row covered from the last row. The matrix $T_c$ is the step over the cell $c$ of the [rectangles notebook](01-rectangles.md#the-bigint-solver), with a state of the next $w + 2$ cells and the moves of a free cell $c$ in column $j$: the next cell of the row when $j < w - 1$, the last cell of the row when $j = 0$, and the cell below and the cell below and to the right, which in the last row lie in the first row. The entries are taken modulo the prime $p_i$, and one more prime checks the result.

## The BigInt solver

[`any-lattice-cylinder-torus-bigint.js`](../../js/solvers/any-lattice-cylinder-torus-bigint.js) goes row by row. For every set of cells of a row already covered from the row below, it lists the ways to finish the row. The torus count is then the trace of the $h$-th power of this row transfer matrix. The same algorithm is in Rust, [`any-lattice-cylinder-torus-bigint.rs`](../../rust/solvers/any-lattice-cylinder-torus-bigint.rs), and in Python, [`any_lattice_cylinder_torus_bigint.py`](../../python/lattice_dimers/solvers/any_lattice_cylinder_torus_bigint.py).

```math
a = \mathrm{tr}\, R^{h}, \qquad R_{S,S'} = \#\bigl\{\text{coverings of the cells } \{0, \dots, w - 1\} \setminus S \text{ by pairs } \{c, c + 1\} \text{ and by sends } c \to c + \delta,\ \delta \in \{0, 1\},\ \text{whose targets are } S' \bigr\}
```

The sets $S$ and $S'$ are sets of columns, and the cells are numbered modulo $w$, so the pair $\{w - 1, 0\}$ crosses the seam. A send $c \to c + \delta$ puts the cell $c$ on the cell of the next row in the column $c + \delta$, straight down for $\delta = 0$ and down to the right for $\delta = 1$, the targets of all sends are distinct, and the row after the last is the first. $R_{S,S'}$ counts the ways to finish a row whose cells in $S$ are already covered from the row below, and $S'$ is the set of the cells of the next row they cover.

## Numbering

The gallery numbers the tilings of the tori up to $10 \times 10$ with the cell-by-cell scan of the modular solver, as it numbers the [domino tilings of tori](../dominoes/03-tori.md#numbering): the tilings are ordered by $S$ and then by the scan, and one table per rotation class gives every count. The Random button draws a uniformly random number, so the sample is exact.

## The counts

For $n = 1$ the torus has multiple edges, because on a $2 \times 2$ torus a cell meets its right and its left neighbour in the same cell, and each edge counts as a separate piece. Boards up to $8 \times 8$ go through all three solvers, $10 \times 10$ and $12 \times 12$ through the modular and the Pfaffian one, and $14 \times 14$ to $20 \times 20$ through the Pfaffian one alone. Every count is compared with the one `spec/cases/` stores: the modular solver counted the stored tori up to $16 \times 16$, and the tori $18 \times 18$ and $20 \times 20$ have no count here but the Pfaffian one, which The OEIS entries compares with the b-file of A399633. The last column of the table names, row by row, what the Pfaffian count was compared with. The chart draws the entropy per cell, $\ln a / (2n)^2$, against the side of the torus, with the dashed line at the entropy per site $s$ of the triangular lattice [1], read from `research/king-entropy/out/out_validate.txt`. The ratio falls towards $s$ from above on these boards. The OEIS was searched by terms and by name on 30 October 2026 and by terms again on 1 November 2026. A search by the terms 1, 12, 1920, 10045824 on 25 November 2026 still found no entry for the $2n \times 2n$ tori, and the same day these counts became the draft A399633, approved on 1 December 2026 [2].

```js run
const reference = require('./js/solvers/any-lattice-cylinder-torus-bigint.js');
const modular = require('./js/solvers/any-lattice-cylinder-torus-modular.js');
const pfaffian = require('./js/solvers/any-lattice-cylinder-torus-pfaffian.js');
const { testCasesOf } = require('./js/core/cases');
const stored = side =>
  ['any-lattice-cylinder-torus-modular', 'any-lattice-cylinder-torus-pfaffian']
    .flatMap(algorithm => testCasesOf(algorithm).map(t => ({ ...t, algorithm })))
    .find(t => t.lattice === 'triangular' && t.torus && !t.twisted && t.rowCount === side && t.colCount === side);
const rows = [];
const entropies = [];

for (let n = 1; n <= 10; n++) {
  const side = 2 * n;
  const board = { rowCount: side, colCount: side, lattice: 'triangular', torus: true };
  const count = await pfaffian.calculateTotalTilingCombinations(board);
  const expected = stored(side);

  if (n <= 6 && (await modular.calculateTotalTilingCombinations(board)) !== count) {
    throw new Error(`the modular and the Pfaffian solver differ on the ${side}×${side} torus`);
  }

  if (n <= 4 && reference.calculateTotalTilingCombinations(board) !== count) {
    throw new Error(`the BigInt and the Pfaffian solver differ on the ${side}×${side} torus`);
  }

  if (!expected || expected.expectedResult !== String(count)) {
    throw new Error(`the ${side}×${side} torus differs from spec/cases/`);
  }

  rows.push([
    n,
    `${side}×${side}`,
    String(count),
    String(count).length,
    'Pfaffian solver',
    [
      n <= 4 && 'BigInt solver',
      n <= 6 && 'modular solver',
      expected.algorithm.endsWith('modular') ? 'spec/cases/ (modular)' : 'spec/cases/ (stored Pfaffian count)',
    ]
      .filter(Boolean)
      .join(', '),
  ]);
  entropies.push([side, nb.context.logCount(count) / side ** 2]);
}

table(['n', 'board', 'count', 'digits', 'solver', 'checked against'], rows);

const validate = require('fs').readFileSync(require('path').join(nb.context.root, 'research/king-entropy/out/out_validate.txt'), 'utf-8');

chart({
  title: 'The entropy per cell of the 2n × 2n torus against its side',
  x: { label: 'side 2n of the torus', min: 0, max: 22, ticks: [0, 4, 8, 12, 16, 20] },
  y: { label: 'ln a / (2n)²', min: 0.4, max: 0.65, ticks: [0.4, 0.45, 0.5, 0.55, 0.6, 0.65] },
  reference: { y: Number(validate.match(/Kasteleyn Bloch average, 64x64 grid: s_tri = ([0-9.]+)/)[1]) },
  series: [{ name: 'ln a / (2n)²', color: 'var(--ordinal-1)', points: entropies }],
  describe: ([side, ratio]) => `${side}×${side} torus, ln a / (2n)² = ${ratio.toFixed(6)}`,
});
```

## PARI/GP

[`oeis/A399633/A399633.gp`](../../oeis/A399633/A399633.gp) counts the $2n \times 2n$ torus from the four Pfaffians of $K$, with and without the sign on each seam. Half of a sum of the four with one of them negated counts every tiling with a sign, and one of the four half sums is plus or minus the count ([The four Pfaffians](#the-four-pfaffians)), so the program takes the largest of them in absolute value. CI checks the program against the square triangular tori of the test data up to $16 \times 16$.

```js run
print(require('fs').readFileSync(require('path').join(nb.context.root, 'oeis/A399633/A399633.gp'), 'utf-8').trim());
```

### The four Pfaffians

This section proves two statements: the largest half sum of [The Pfaffian solver](#the-pfaffian-solver) is the count on every torus the solver takes, and on a torus with both sides even the count is half the sum of the four absolute values. The steps taken from the literature are results of Cimasoni and Reshetikhin [3], cited in the numbering of the arXiv version, math-ph/0608070.

Let $h$ or $w$ be even, with the row rule for even $h$ and the column rule for odd $h$. The triangles are the faces of a cellular decomposition of the torus. On a side of 2 the graph has parallel edges. The setting of [3] admits them: the entry of its Kasteleyn matrix (Section 5.1) is a sum over all edges between two vertices. By [Triangles of the torus](02-cylinders.md#triangles-of-the-torus) each triangle has an odd number of counterclockwise edges under the row rule and an odd number of clockwise ones under the column rule, for all four $K_{uv}$. An odd number of clockwise edges on every face is the definition of a Kasteleyn orientation in [3]. So the four orientations are Kasteleyn orientations, under the row rule after a mirror image of the torus. The squares of the [domino boards](02-cylinders.md#squares-of-the-domino-boards) have an odd number of edges pointing either way, so what follows up to the formula of the solver holds on the square lattice as well.

The four are pairwise inequivalent in the sense of [3]. Reversing the edges at one vertex keeps the parity of the edges that point along a given closed walk. Flipping the signs on one seam changes that parity on a loop that crosses this seam once and the other seam never. A torus has four classes (Corollary 3.3 of [3]), so the $K_{uv}$ represent each of them once.

Theorem 5.3 of [3] then gives $a = \frac12 \sum_{u,v} \alpha_{uv}\, \varepsilon_{uv}\, \mathrm{Pf}\, K_{uv}$. Here $\varepsilon_{uv}$ is the sign in $\mathrm{Pf}\, K_{uv}$ of one fixed tiling, and $\alpha_{uv} = \pm 1$ is the Arf invariant of the quadratic form that the class and the fixed tiling determine, normalized to $\pm 1$ as in the proof of that theorem. The four classes give the four quadratic forms once each (Corollary 4.3 of [3]). In genus one three of them have the invariant $1$ and the last one $-1$ (the count after Lemma 5.2 of [3]). Take as the fixed tiling one with no piece across a seam, which exists because a side is even. The seam signs do not touch it, so $\varepsilon_{uv}$ is the same for all four. Hence $\pm a$ is one of the four half sums.

No half sum exceeds $a$ in absolute value. By Theorem 5.1 of [3], $\varepsilon_{uv}\, \mathrm{Pf}\, K_{uv}$ is the sum of the numbers of tilings in the four classes of seam parities, each with a sign. The signs of one class in the four Pfaffians are $\pm(1, 1, 1, 1)$, $\pm(1, 1, -1, -1)$, $\pm(1, -1, 1, -1)$ or $\pm(1, -1, -1, 1)$, since flipping a seam multiplies by the parity across it. Half of the sum of such a row with one entry negated is $\pm 1$. So each half sum counts every tiling once with a sign. This proves the formula of the solver.

Now let $h$ and $w$ both be even, with the row rule. Write $\sigma = (-1)^u$ and $\tau = (-1)^v$ for the signs of the row seam and the column seam, and number the cells column by column. Another numbering multiplies all four Pfaffians by the same sign.

**Splitting the columns.** For $\lvert \omega \rvert = 1$ with $\omega^w = \tau$, the matrix $K_{uv}$ maps $g(x)\, \omega^y$ to $(K(\omega) g)(x)\, \omega^y$. The $h \times h$ matrix $K(\omega)$ has the entry $d_x + \omega$ from row $x$ to row $x + 1$, the entry $-(d_x + \omega^{-1})$ back, and $d_x(\omega - \omega^{-1})$ on the diagonal, where $d_x = -1$ for even $x$ and $d_x = 1$ for odd $x$. The two entries between rows $h - 1$ and $0$ carry the factor $\sigma$. At $h = 2$ the two entries at the same place add.

Pass to the orthonormal basis of the functions of $y$ made of $\cos \theta y$ and $\sin \theta y$ for each pair $\omega^{\pm 1} = e^{\pm i\theta}$ and of one real vector for each $\omega = \pm 1$. The change of basis on the board is $O \otimes I_h$ with an orthogonal $O$. Its determinant is $(\det O)^h = 1$, because $h$ is even, so the Pfaffian does not change. It becomes a product of one factor per real $\omega$ and one per pair.

**The factor of a pair.** Write $K(\omega) = A + iB$ with a real skew-symmetric $A$ and a real symmetric $B$. The block of the pair is $\begin{pmatrix} A & B \\ -B & A \end{pmatrix}$. Its determinant is $\det(A + iB) \det(A - iB)$. The two factors are equal, since $(A + iB)^T = -(A - iB)$ and $h$ is even. So the Pfaffian of the block is $\det(A + iB)$ up to a sign, and the sign is the same for all $A$ and $B$, because both sides are polynomials in their entries. At $A = 0$, $B = I$ the Pfaffian is $(-1)^{h(h-1)/2} = (-1)^{h/2}$ and the determinant is $i^h = (-1)^{h/2}$. So the factor of a pair is $\det K(\omega)$.

**This determinant is positive.** Let $\zeta = e^{ip}$ with $\zeta^h = \sigma$, and $\omega = e^{iq}$. Since $d_x \zeta^x = -(-\zeta)^x$, the matrix $K(\omega)$ maps the span of $\zeta^x$ and $(-\zeta)^x$ to itself. The number $-\zeta$ is again a solution, because $h$ is even. On this span its matrix is

```math
\begin{pmatrix} 2i \sin(p + q) & 2\cos p - 2i \sin q \\ -2\cos p - 2i \sin q & -2i \sin(p + q) \end{pmatrix}
```

and its determinant is

```math
P(p, q) = 4\bigl(\cos^2 p + \sin^2 q + \sin^2(p + q)\bigr).
```

If $\cos p = \sin q = 0$, then $\sin^2(p + q) = 1$. So $P > 0$ everywhere, and $\det K(\omega)$, the product of $P(p, q)$ over the pairs $\pm\zeta$, is positive.

**The real factors.** For $\tau = -1$ no real $\omega$ solves $\omega^w = \tau$, since $w$ is even. Every factor belongs to a pair, so $\mathrm{Pf}\, K_{u1} > 0$. For $\tau = 1$ both $\omega = 1$ and $\omega = -1$ occur. $K(1)$ has the entry $2$ from $x$ to $x + 1$ for odd $x$ and $0$ for even $x$, so it has a single matching. The entry across the seam is $2\sigma$ from $h - 1$ to $0$, and the pairing $\{0, h-1\}, \{1, 2\}, \dots, \{h-3, h-2\}$ has no crossing. This gives $\mathrm{Pf}\, K(1) = -\sigma\, 2^{h/2}$. $K(-1)$ has the entry $-2$ from $x$ to $x + 1$ for even $x$ and $0$ for odd $x$, so $\mathrm{Pf}\, K(-1) = (-2)^{h/2}$. Hence

```math
\mathrm{sgn}\, \mathrm{Pf}\, K_{u0} = -(-1)^{u + h/2}, \qquad \mathrm{sgn}\, \mathrm{Pf}\, K_{u1} = 1 .
```

Exactly one Pfaffian is negative in this numbering: $\mathrm{Pf}\, K_{00}$ when $h/2$ is even and $\mathrm{Pf}\, K_{10}$ when it is odd. None is zero. The half sum that negates this one is half the sum of the absolute values, up to a sign. It is the largest possible and at most $a$, and $a$ is one of the half sums, so

```math
a = \frac{1}{2} \sum_{u, v \in \{0, 1\}} \lvert \mathrm{Pf}\, K_{uv} \rvert .
```

### The asymptotic

Since $(\mathrm{Pf}\, K_{uv})^2 = \det K_{uv}$ is the product of $\det K(\omega)$ over all $\omega$, and each pair $\pm\zeta$ gives one factor $P$,

```math
\log \lvert \mathrm{Pf}\, K_{uv} \rvert = \frac{1}{4} \sum_{\zeta^h = \sigma} \sum_{\omega^w = \tau} \log P(p, q) .
```

This is a Riemann sum of $\log P$ on a shifted grid. $P$ is $6 + 2\cos 2p - 2\cos 2q - 2\cos(2p + 2q)$. With $\mu = 2p$ and $\nu = 2q + \pi$ it is $6 + 2\cos\mu + 2\cos\nu + 2\cos(\mu + \nu)$, the function under the logarithm in the integral of [OEIS A247548](https://oeis.org/A247548). So with

```math
F = \frac{1}{16\pi^2} \int_{-\pi}^{\pi}\!\int_{-\pi}^{\pi} \log P(p, q)\, dp\, dq
```

the constant is $\mathrm{A247548} = e^{2F}$. Wu [4] gives $2F$ as the entropy per dimer of the triangular lattice: equation (24) with all three weights equal to 1 is this integral, and Table 1 lists $e^{2F} = 2.356527353$. A dimer covers two sites, so $F$ is the entropy per site $s$ of [The counts](#the-counts).

On real arguments $P \ge 3$, because $\cos\mu + \cos\nu + \cos(\mu + \nu) \ge -\frac32$. Give $p$ and $q$ imaginary parts of at most $0.14$ in absolute value. A cosine changes by at most $e^c - 1$ when its argument moves by $ic$, so $P$ changes by at most $4(e^{0.28} - 1) + 2(e^{0.56} - 1) < 2.8$. The real part of $P$ stays positive, and $\log P$ is analytic and bounded on this strip. Its Fourier coefficients $c_{jk}$ satisfy $\lvert c_{jk} \rvert \le C e^{-0.14(\lvert j \rvert + \lvert k \rvert)}$. The mean of $\log P$ over the grid differs from the integral mean by the sum of $\pm c_{hj, wk}$ over $(j, k) \ne (0, 0)$. With $m = \min(h, w)$ this is $O(e^{-0.14 m})$, for all four grids. Therefore

```math
\lvert \mathrm{Pf}\, K_{uv} \rvert = e^{hwF} \bigl(1 + O(hw\, e^{-0.14 m})\bigr)
```

as long as $hw\, e^{-0.14 m}$ stays bounded. With the formula for $a$ and $h = w = 2n$,

```math
a(n) = 2\, e^{4n^2 F} \bigl(1 + O(n^2 e^{-0.28 n})\bigr) \sim 2 \cdot \mathrm{A247548}^{2n^2},
\qquad \lim_{n\to\infty} \frac{\log a(n)}{4n^2} = F = \frac{\log \mathrm{A247548}}{2} .
```

For large $n$ the ratio $\log a(n) / (4n^2)$ falls towards $F$ from above. Its excess is $\log 2 / (4n^2)$ plus an exponentially small error, and one step of $n$ lowers the first term by about $\log 2 / (2n^3)$, which outweighs that error. The rate $0.28$ is what this short estimate gives and is not claimed to be sharp. The cell evaluates the two formulas in floating point: the count from the four products of $P$, and its ratio to $2\, e^{4n^2F}$.

```js run
const { testCasesOf } = require('./js/core/cases');
const cases = ['any-lattice-cylinder-torus-modular', 'any-lattice-cylinder-torus-pfaffian']
  .flatMap(testCasesOf)
  .filter(t => t.lattice === 'triangular' && t.torus && !t.twisted);
const logP = (p, q) => Math.log(4 * (Math.cos(p) ** 2 + Math.sin(q) ** 2 + Math.sin(p + q) ** 2));
const logPfaffian = (side, u, v) => {
  let sum = 0;

  for (let j = 0; j < side; j++) {
    for (let k = 0; k < side; k++) {
      sum += logP((Math.PI * (2 * j + u)) / side, (Math.PI * (2 * k + v)) / side);
    }
  }

  return sum / 4;
};
const F = logPfaffian(200, 0, 0) / 200 ** 2;
const rows = [];

for (let n = 1; n <= 8; n++) {
  const side = 2 * n;
  const bulk = side ** 2 * F;
  const ratio = [[0, 0], [0, 1], [1, 0], [1, 1]].reduce((sum, [u, v]) => sum + Math.exp(logPfaffian(side, u, v) - bulk), 0) / 4;
  const stored = cases.find(t => t.rowCount === side && t.colCount === side);
  const difference = Math.log(2 * ratio) + bulk - nb.context.logCount(BigInt(stored.expectedResult));

  if (Math.abs(difference) > 1e-10) {
    throw new Error(`the product formula differs from the count of the ${side}×${side} torus`);
  }

  rows.push([n, `${side}×${side}`, (ratio - 1).toExponential(2)]);
}

table(['n', 'board', 'a(n) / (2 exp(4n²F)) − 1'], rows);
```

## Verification

The three cylinder and torus solvers agree with each other up to $8 \times 8$, the modular and the Pfaffian one up to $16 \times 16$, and both check every result against an extra prime. The Pfaffian solver also agrees with the eleven tori in Table I of Fendley, Moessner and Sondhi [1], boards of $L_x \times 2L_y$ cells with $L_x$ from 3 to 6 and $2L_y$ from 4 to 12, which [`spec/cases/any-lattice-cylinder-torus-pfaffian.json`](../../spec/cases/any-lattice-cylinder-torus-pfaffian.json) holds. `FULL_CASES=1 node --test js/test/conformance.test.js` runs the triangular tori of [`spec/cases/any-lattice-cylinder-torus-bigint.json`](../../spec/cases/any-lattice-cylinder-torus-bigint.json) through all three solvers, those of `spec/cases/any-lattice-cylinder-torus-modular.json` through the modular and the Pfaffian one, and those of the Pfaffian file, up to the $40 \times 40$ torus, through the Pfaffian one.

## Claims

The table lists each mathematical statement of this notebook with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| On the triangular lattice torus with the orientation of Fendley, Moessner and Sondhi, the count is half of the sum of three of the four Pfaffians minus the fourth. | cited | Fendley, Moessner and Sondhi [1] | none |
| With the signs of `A401988.gp` inside the board, one of the four combinations gives the four classes of seam parities the same sign, so $a$ is the largest absolute value. | proved in writing | [The four Pfaffians](#the-four-pfaffians) with Theorems 5.1 and 5.3 of [3]; the face counts in Lean (`row_upper`, `row_lower`, `col_upper` and `col_lower` in [`TriangularKasteleyn.lean`](../../research/formal/TriangularKasteleyn.lean)); also the Pfaffian and the modular solver agree up to $16 \times 16$, and the Pfaffian solver with the eleven tori of Table I of [1] ([Verification](#verification)) | Lean: the face counts are there; the theorem of [3] is not formalized here |
| On a torus with both sides even, $a = \frac12 \sum_{u,v} \lvert \mathrm{Pf}\, K_{uv} \rvert$, and exactly one of the four Pfaffians differs in sign from the other three. | proved in writing | [The four Pfaffians](#the-four-pfaffians) | Lean: linear algebra, apart from the theorem of [3] |
| $a(n) \sim 2 \cdot \mathrm{A247548}^{2n^2}$ on the $2n \times 2n$ torus, with relative error $O(n^2 e^{-0.28n})$. | proved in writing | [The asymptotic](#the-asymptotic); also the ratio of its cell for $n \le 8$, in floating point | none |
| The torus count is the trace of the $h$-th power of the row transfer, and the cell-by-cell scan gives it with one run per rotation class, weighted by its size; mirror images are not used, since they turn the diagonals. | checked | the three solvers agree up to $8 \times 8$, the modular and the Pfaffian one up to $16 \times 16$ ([Verification](#verification)) | Lean: a combinatorial transfer identity |
| $\ln a / (2n)^2$ tends to $s$, and for all large enough $n$ it falls towards $s$ from above. | proved in writing | [The asymptotic](#the-asymptotic): the difference is $(\log 2 + O(n^2 e^{-0.28n})) / (2n)^2$ | none |
| $\ln a / (2n)^2$ falls from board to board and stays above $s$ for $2n \le 20$. | estimated | the chart of [The counts](#the-counts), in floating point, with $s$ from [`out_validate.txt`](../../research/king-entropy/out/out_validate.txt) | written proof: explicit constants in [The asymptotic](#the-asymptotic) |

## The OEIS entries

- [OEIS A399633](https://oeis.org/A399633): the $2n \times 2n$ tori.

The b-file of the entry, $n = 0, \dots, 36$, is [`oeis/A399633/b399633.txt`](../../oeis/A399633/b399633.txt). The cell checks it against the Pfaffian solver from $2 \times 2$ to $20 \times 20$ and at $40 \times 40$.

```js run
const bFile = require('fs')
  .readFileSync(require('path').join(nb.context.root, 'oeis/A399633/b399633.txt'), 'utf-8')
  .trim()
  .split('\n')
  .map(line => BigInt(line.split(' ')[1]));
const { calculateTotalTilingCombinations } = require('./js/solvers/any-lattice-cylinder-torus-pfaffian.js');
const sides = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 40];
const differs = [];

for (const side of sides) {
  if ((await calculateTotalTilingCombinations({ rowCount: side, colCount: side, lattice: 'triangular', torus: true })) !== bFile[side / 2]) {
    differs.push(side);
  }
}

if (differs.length) {
  throw new Error(`the 2n × 2n tori differ from A399633 at 2n = ${differs.join(', ')}`);
}

table(['board', 'OEIS', 'solver', 'checked at'], [['2n × 2n torus', 'A399633', 'Pfaffian', `2n = ${sides.join(', ')}`]]);
```

## References

1. P. Fendley, R. Moessner and S. L. Sondhi. Classical dimers on the triangular lattice. *Physical Review B* 66(21):214513, 2002. [doi:10.1103/PhysRevB.66.214513](https://doi.org/10.1103/PhysRevB.66.214513)
2. OEIS Foundation Inc. The On-Line Encyclopedia of Integer Sequences, entry [OEIS A399633](https://oeis.org/A399633). [oeis.org](https://oeis.org)
3. D. Cimasoni and N. Reshetikhin. Dimers on surface graphs and spin structures. I. *Communications in Mathematical Physics* 275(1):187-208, 2007. Section 5.1, Corollaries 3.3 and 4.3, Lemma 5.2, Theorems 5.1 and 5.3, in the numbering of the arXiv version. [doi:10.1007/s00220-007-0302-7](https://doi.org/10.1007/s00220-007-0302-7), [arXiv:math-ph/0608070](https://arxiv.org/abs/math-ph/0608070)
4. F. Y. Wu. Dimers on two-dimensional lattices. *International Journal of Modern Physics B* 20(32):5357-5371, 2006. Equation (24) and Table 1, in the numbering of the arXiv version. [doi:10.1142/S0217979206036478](https://doi.org/10.1142/S0217979206036478), [arXiv:cond-mat/0303251](https://arxiv.org/abs/cond-mat/0303251)
