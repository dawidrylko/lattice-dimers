# Triangular lattice: tilings of the 2n × 2n board

A notebook: every code cell below runs when the site is built, and its output is printed under it. On GitHub only the code is shown; the [rendered page](https://dawidrylko.github.io/lattice-dimers/notes/triangular-lattice/rectangles.html) has the results. It counts the perfect matchings of the triangular lattice on the $2n \times 2n$ board and on $h \times w$ rectangles, boards with no glued edges. The project counts this lattice for comparison with [dominoes](../dominoes/01-rectangles.md) and [domicules](../domicules/01-rectangles.md) on the same boards. The notebooks on [cylinders](02-cylinders.md) and [tori](03-tori.md) glue the edges.

## The problem

The triangular lattice [1] is the square lattice with one diagonal in every square face, here the one that runs down to the right. A tiling uses dominoes and diagonal pieces in that one direction, so it lies between a domino tiling, which has no diagonal piece, and a domicule tiling, which may use both diagonals. The $2 \times 2$ board has 2 tilings, one fewer than with domicules, whose third tiling uses both diagonals, and the $8 \times 8$ board has 1,848,358,752. The drawings show 4 of them, spread over a numbering by a table of completion counts of the [cell-by-cell scan](#the-bigint-solver), as the [domicule rectangles](../domicules/01-rectangles.md#numbering) are numbered without the down-left move.

```js run
const { drawTilings } = require('./site/notes.js');
const { svgs, total } = drawTilings({ rowCount: 8, colCount: 8, lattice: 'triangular', spread: 4 });

figure(svgs, `4 of the ${total} tilings of the triangular lattice on the 8 × 8 board.`);
```

## The Modular solver

The [cell-by-cell scan](#the-bigint-solver) only adds counts, so it can run modulo a prime $p < 2^{31}$. [`any-lattice-rectangle-modular.js`](../../js/solvers/any-lattice-rectangle-modular.js) counts modulo several primes in parallel worker threads, rebuilds the exact count with the Chinese remainder theorem, and checks it against one more prime. The number of primes comes from the Kahn-Lovász bound of the king's graph, as in the [domicule solver](../domicules/01-rectangles.md#the-modular-solver): the triangular lattice is a subgraph of the king's graph, so its count is below that bound too. The same algorithm is in Rust, [`any-lattice-rectangle-modular.rs`](../../rust/solvers/src/bin/any-lattice-rectangle-modular.rs), and in Python, [`any_lattice_rectangle_modular.py`](../../python/lattice_dimers/solvers/any_lattice_rectangle_modular.py). `--lattice` chooses the square lattice, the triangular lattice or the king's graph. The Rust implementation also counts modulo [wide primes](../domicules/01-rectangles.md#wide-primes), the primes below $2^{61}$.

```math
r_i \equiv \bigl(T_{hw-1} \cdots T_1 T_0\bigr)_{\emptyset,\emptyset} \pmod{p_i}, \qquad a = \sum_{i=1}^{m} r_i\, M_i \bigl(M_i^{-1} \bmod p_i\bigr) \bmod M, \qquad M_i = \frac{M}{p_i}, \quad M = p_1 \cdots p_m
```

The matrices $T_c$ are those of the [BigInt solver](#the-bigint-solver) with their entries taken modulo the prime $p_i$, and $a$ is the number of tilings. The primes $p_1, \dots, p_m$ are enough for the bound, and one more prime $p_{m+1}$ checks that $a \equiv r_{m+1} \pmod{p_{m+1}}$.

## The BigInt solver

[`any-lattice-rectangle-bigint.js`](../../js/solvers/any-lattice-rectangle-bigint.js) goes cell by cell in row-major order, the transfer by cells of the [domicule solver](../domicules/01-rectangles.md#the-bigint-solver). A free cell is matched with a later cell: its right, down or down-right neighbour on the triangular lattice, also its down-left neighbour on the king's graph, and only right or down on the square lattice. The farthest cell a state has to remember lies $w + 1$ places ahead, so a state has $w + 2$ bits. The counts are `BigInt`, and so are those of its Rust and Python implementations, [`any-lattice-rectangle-bigint.rs`](../../rust/solvers/src/bin/any-lattice-rectangle-bigint.rs) and [`any_lattice_rectangle_bigint.py`](../../python/lattice_dimers/solvers/any_lattice_rectangle_bigint.py). In every language this solver is the reference of the modular one.

```math
a = \bigl(T_{hw-1} \cdots T_1 T_0\bigr)_{\emptyset,\emptyset}, \qquad (T_c)_{t,s} = \begin{cases} 1 & 0 \in s \text{ and } t = \sigma(s), \\ \#\{\, o \in M_c : o \notin s,\ \sigma(s \cup \{o\}) = t \,\} & 0 \notin s, \end{cases}
```

Here $w$ is the shorter side and $h$ the longer one, and a state $s \subseteq \{0, \dots, w\}$ is the set of the cells ahead of the current cell $c$ that are already covered, as offsets in row-major order. $\sigma(s) = \{ j - 1 : j \in s,\ j \geq 1 \}$ moves the window to the next cell. The set $M_c$ of the moves of a free cell holds $1$ when it is not in the last column, $w$ when it is not in the last row, and $w + 1$ when it is in neither.

## Numbering

Up to $14 \times 14$ the gallery numbers every tiling with the table of completion counts of the [cell-by-cell scan](#the-bigint-solver), as it numbers the [domicule tilings](../domicules/01-rectangles.md#numbering), without the down-left neighbour. Drawing the number at random gives an exactly uniform tiling.

### Sampling with a Markov chain

From $16 \times 16$ to $20 \times 20$ the gallery runs the Markov chain of the [domicule tilings](../domicules/01-rectangles.md#sampling-with-a-markov-chain) with the six neighbours of the triangular lattice. Its moves along 4-cycles do not connect all tilings here: they join 14 of the 15 tilings of the $3 \times 4$ board and 50 of the 56 of the $4 \times 4$ board. Half of the steps therefore go along a 6-cycle: from $a$, its partner $b$, a neighbour $c$ of $a$ and its partner $d$, a neighbour $e$ of $d$ and its partner $f$, the pairs $ab$, $cd$ and $ef$ become $ac$, $de$ and $fb$ when $f$ and $b$ are neighbours and the six cells are distinct. The move back arises from the same number of choices, so the uniform distribution stays stationary, and on the boards checked, $2 \times 3$, $3 \times 4$, $4 \times 5$ and $5 \times 4$, the two kinds of moves together connect all tilings. A chain run for finitely many steps is only approximately uniform, and the gallery labels its samples as such; each sample gets its number from the same backward scan as a domicule sample.

## The counts

The `BigInt` and the modular solver count the boards up to $12 \times 12$ and must agree, the modular one alone continues to $18 \times 18$, and the last two rows are read from [`spec/cases/any-lattice-rectangle-modular.json`](../../spec/cases/any-lattice-rectangle-modular.json), where the Rust, Python and JavaScript solvers agree on them. Every computed count is compared with that file too. The counts of the $2n \times 2n$ board are the entry [OEIS A401988](https://oeis.org/A401988) [2], approved on 23 November 2026; the OEIS was searched by terms on 11 November 2026 and had no earlier entry for them. Every row is also compared with the terms of the entry, the b-file [`oeis/A401988/b401988.txt`](../../oeis/A401988/b401988.txt), and the last column names what each row was compared with: the two rows read from `spec/cases/` are checked against the b-file alone. The chart draws the entropy per cell, $\ln a(n) / (2n)^2$, against the side of the board, with the dashed line at the entropy per site $s$ of the triangular lattice [1].

```js run
const reference = require('./js/solvers/any-lattice-rectangle-bigint.js');
const modular = require('./js/solvers/any-lattice-rectangle-modular.js');
const stored = require('./js/core/cases')
  .testCasesOf('any-lattice-rectangle-modular')
  .filter(({ lattice, rowCount, colCount }) => lattice === 'triangular' && rowCount === colCount);
const bFile = require('fs')
  .readFileSync(require('path').join(nb.context.root, 'oeis/A401988/b401988.txt'), 'utf-8')
  .trim()
  .split('\n')
  .map(line => line.split(' ')[1]);
const rows = [];

nb.counts = [];

for (let n = 0; n <= 11; n++) {
  const side = 2 * n;
  const board = { rowCount: side, colCount: side, lattice: 'triangular' };
  const expected = stored.find(t => t.rowCount === side)?.expectedResult;
  const count = n <= 9 ? await modular.calculateTotalTilingCombinations(board) : BigInt(expected);

  if (n <= 6 && reference.calculateTotalTilingCombinations(board) !== count) {
    throw new Error(`the two solvers differ on the ${side}×${side} board`);
  }

  if (expected !== String(count)) {
    throw new Error(`the ${side}×${side} board differs from spec/cases/`);
  }

  if (bFile[n] !== String(count)) {
    throw new Error(`the ${side}×${side} board differs from the b-file of A401988`);
  }

  nb.counts.push(count);
  rows.push([
    n,
    `${side}×${side}`,
    String(count),
    String(count).length,
    n <= 9 ? 'modular solver' : 'spec/cases/',
    [n <= 6 && 'BigInt solver', n <= 9 && 'spec/cases/', 'A401988 b-file'].filter(Boolean).join(', '),
  ]);
}

table(['n', 'board', 'a(n)', 'digits', 'solver', 'checked against'], rows);

const validate = require('fs').readFileSync(require('path').join(nb.context.root, 'research/king-entropy/out/out_validate.txt'), 'utf-8');

nb.entropy = Number(validate.match(/Kasteleyn Bloch average, 64x64 grid: s_tri = ([0-9.]+)/)[1]);

chart({
  title: 'The entropy per cell of the 2n × 2n board against its side',
  x: { label: 'side 2n of the board', min: 0, max: 24, ticks: [0, 4, 8, 12, 16, 20, 24] },
  y: { label: 'ln a(n) / (2n)²', min: 0.1, max: 0.45, ticks: [0.1, 0.2, 0.3, 0.4] },
  reference: { y: nb.entropy },
  series: [
    {
      name: 'ln a(n) / (2n)²',
      color: 'var(--ordinal-1)',
      points: nb.counts.slice(1).map((count, i) => [2 * (i + 1), nb.context.logCount(count) / (2 * (i + 1)) ** 2]),
    },
  ],
  describe: ([side, ratio]) => `${side}×${side} board, ln a(n) / (2n)² = ${ratio.toFixed(6)}`,
});
```

### Rectangles

`T(h, w)` counts the tilings of an $h \times w$ board. Swapping rows and columns maps the diagonal that runs down to the right onto itself, so the table is symmetric, and its diagonal of even sides is $a(n)$. Its row $h = 4$ is [OEIS A309117](https://oeis.org/A309117), and its row $h = 3$ at even $w$ is [OEIS A011900](https://oeis.org/A011900) [2]; the cell checks both, the first against [`oeis/A309117/b309117.txt`](../../oeis/A309117/b309117.txt) and the second against the recurrence of the entry. It also counts every board with the modular solver, and compares the boards that [`spec/cases/any-lattice-rectangle-bigint.json`](../../spec/cases/any-lattice-rectangle-bigint.json) stores with their counts. The last column names, row by row, what the counts of the row were compared with, and the stored boards of a row are listed by their $w$.

```js run
const { calculateTotalTilingCombinations } = require('./js/solvers/any-lattice-rectangle-bigint.js');
const modular = require('./js/solvers/any-lattice-rectangle-modular.js');
const sides = [1, 2, 3, 4, 5, 6, 7, 8];
const count = (h, w) => calculateTotalTilingCombinations({ rowCount: h, colCount: w, lattice: 'triangular' });
const stored = require('./js/core/cases')
  .testCasesOf('any-lattice-rectangle-bigint')
  .filter(({ lattice, rowCount, colCount }) => lattice === 'triangular' && sides.includes(rowCount) && sides.includes(colCount));
const checked = Object.fromEntries(sides.map(h => [h, ['modular solver']]));

for (const h of sides) {
  for (const w of sides) {
    if ((await modular.calculateTotalTilingCombinations({ rowCount: h, colCount: w, lattice: 'triangular' })) !== count(h, w)) {
      throw new Error(`the modular solver differs from the BigInt solver on the ${h}×${w} board`);
    }
  }
}

for (const h of sides) {
  const cases = stored.filter(({ rowCount }) => rowCount === h);

  if (cases.some(({ colCount, expectedResult }) => String(count(h, colCount)) !== expectedResult)) {
    throw new Error(`a count of the row h = ${h} differs from spec/cases/`);
  }

  if (cases.length) {
    checked[h].push(`spec/cases/ (w = ${cases.map(({ colCount }) => colCount).join(', ')})`);
  }
}
const a309117 = require('fs')
  .readFileSync(require('path').join(nb.context.root, 'oeis/A309117/b309117.txt'), 'utf-8')
  .trim()
  .split('\n')
  .map(line => line.split(' ')[1]);
const a011900 = [1n, 3n];

while (a011900.length <= sides.length / 2) {
  a011900.push(6n * a011900.at(-1) - a011900.at(-2) - 2n);
}

if (sides.some(w => String(count(4, w)) !== a309117[w])) {
  throw new Error('the row h = 4 differs from A309117');
}

if (a011900.slice(1).some((term, index) => count(3, 2 * (index + 1)) !== term)) {
  throw new Error('the row h = 3 differs from A011900 at even w');
}

checked[3].push('A011900 (even w)');
checked[4].push('A309117');

table(
  ['h \\ w', ...sides.map(String), 'checked against'],
  sides.map(h => [String(h), ...sides.map(w => String(count(h, w))), checked[h].join(', ')]),
);
```

## The entropy per site

The count grows as $e^{sL^2}$ times a factor of the boundary, where $L = 2n$ and $s$ is the entropy per site of the triangular lattice [1]. The counts cell reads $s$ from the Kasteleyn computation in `research/king-entropy/out/out_validate.txt`, and the cell below divides $\ln a(n)$ by $L^2$ as the chart does. The free edges cost a term proportional to $L$, so the ratio approaches $s$ from below, about as $1/L$.

```js run
const s = nb.entropy;
const rows = nb.counts.slice(1).map((count, i) => {
  const side = 2 * (i + 1);
  const ratio = nb.context.logCount(count) / side ** 2;

  if (!(ratio < s)) {
    throw new Error(`ln a(n) / L^2 reaches s on the ${side}×${side} board`);
  }

  return [`${side}×${side}`, ratio.toFixed(6), (s - ratio).toFixed(6), ((s - ratio) * side).toFixed(4)];
});

table(['board', 'ln a(n) / L²', 's − ratio', '(s − ratio) · L'], rows);
print(`s = ${s}`);
```

## PARI/GP

The counts follow also from Kasteleyn's theorem [3]: the board is a planar graph, every inner face is a triangle, and a sign on every edge that makes each triangle carry an odd number of clockwise edges turns the number of tilings into the Pfaffian of a skew-symmetric matrix $K$, so $a(n) = \sqrt{\det K}$. [`A401988.gp`](../../oeis/A401988/A401988.gp) builds $K$ with the sign $-1$ on the horizontal and vertical edges from the even rows and $+1$ elsewhere, where $K_{ab} = 1$ orients the edge from $a$ to $b$; with the rows drawn downwards and the columns to the right, every triangle then has one or three counterclockwise edges, the same condition in the mirror image ([Kasteleyn orientation](#kasteleyn-orientation) proves it). CI runs it on the boards up to $16 \times 16$ of `spec/cases/`, and [`harness/spec.test.js`](../../harness/spec.test.js) checks the parity of every triangle on boards up to $12 \times 12$, so the two methods are independent.

```js run
print(require('fs').readFileSync(require('path').join(nb.context.root, 'oeis/A401988/A401988.gp'), 'utf-8').trim());
```

### Kasteleyn orientation

The cell in row $x$ and column $y$ is drawn at the point $(y, -x)$, so the rows go down and the columns to the right. The diagonal from $(x, y)$ to $(x+1, y+1)$ cuts the unit square with top left corner $(x, y)$ into an upper triangle with corners $(x, y)$, $(x, y+1)$, $(x+1, y+1)$ and a lower one with corners $(x, y)$, $(x+1, y)$, $(x+1, y+1)$. These triangles are the bounded faces of an $h \times w$ board. Every edge is a step down, right or down-right out of a cell, and it points along that step when $K$ has $+1$ from the cell it leaves; the program gives $-1$ to the steps down and right out of a cell of an even row, so these two point back and every other edge points along its step.

The upper triangle, walked counterclockwise, goes from $(x, y)$ to $(x+1, y+1)$, to $(x, y+1)$ and back. The walk follows the step of the diagonal and goes against the steps of the vertical edge out of $(x, y+1)$ and of the horizontal edge out of $(x, y)$. The diagonal points along its step, so it points counterclockwise. The two other edges leave cells of row $x$: for even $x$ both point back, against their steps, so both point counterclockwise, and for odd $x$ neither does. The upper triangle has 3 or 1 counterclockwise edges.

The lower triangle, walked counterclockwise, goes from $(x, y)$ to $(x+1, y)$, to $(x+1, y+1)$ and back. The walk follows the steps of the vertical edge out of $(x, y)$ and of the horizontal edge out of $(x+1, y)$ and goes against the step of the diagonal, which therefore points clockwise. The vertical edge points counterclockwise when $x$ is odd, the horizontal one when $x + 1$ is odd, so exactly one of them does. The lower triangle has 1 counterclockwise edge.

So every bounded face has an odd number of counterclockwise edges. In the mirror image of the drawing these edges are the clockwise ones, and the board is a connected plane graph, so by Lemma 8.3.3 of [3] every tiling has the same sign in $\mathrm{Pf}\, K$: $\lvert \mathrm{Pf}\, K \rvert = a$ and $\det K = (\mathrm{Pf}\, K)^2 = a^2$ on every board, square or not. The argument uses only the parity of the row. `row_upper` and `row_lower` in [`TriangularKasteleyn.lean`](../../research/king-entropy/formal/TriangularKasteleyn.lean) check the two counts for every $x$ and $y$ in the Lean kernel; that the two lists of edges are the faces in counterclockwise order is the drawing above.

When the number of rows is odd, the Pfaffian solver of the [cylinders](02-cylinders.md) takes the same rule by columns: $-1$ on the steps down and right out of a cell of an even column. Then the vertical edge of the upper triangle leaves column $y + 1$ and its horizontal edge column $y$, so exactly one of them points counterclockwise, and with the diagonal the upper triangle has 2. Both edges of the lower triangle leave column $y$, so it has 0 or 2. Every triangle has an even number of counterclockwise edges, so an odd number of clockwise ones, and Lemma 8.3.3 applies to the drawing itself (`col_upper`, `col_lower`).

## Verification

Every count on this page is checked in more than one independent way:

- the `BigInt` and the modular solver agree, in Rust, Python and JavaScript, on every board of [`spec/cases/any-lattice-rectangle-bigint.json`](../../spec/cases/any-lattice-rectangle-bigint.json), the squares up to $16 \times 16$ and seven rectangles, the longest $2 \times 40$; the squares $18 \times 18$, $20 \times 20$ and $22 \times 22$ of [`spec/cases/any-lattice-rectangle-modular.json`](../../spec/cases/any-lattice-rectangle-modular.json) go through the modular solver alone, in the three languages;
- the same solvers on the square lattice and on the king's graph give the stored domino and domicule counts;
- a listing of every tiling agrees on the triangular boards of up to 40 cells;
- the Kasteleyn determinant of the PARI/GP program agrees up to $16 \times 16$ in CI, and the b-file that [`oeis/A401988/b401988.js`](../../oeis/A401988/b401988.js) builds from the same determinant agrees with the stored squares up to $22 \times 22$;
- the numbering of the drawings is checked against the count, and every numbered tiling for coverage and for the missing down-left diagonal;
- the Markov chain is checked with chi-squared tests on $2 \times 2$ and $4 \times 4$, and for reaching every tiling of the $2 \times 3$, $3 \times 4$, $4 \times 5$ and $5 \times 4$ boards;
- the modular solver checks every result against an extra prime.

The tests are in [`harness/`](../../harness), [`js/test/`](../../js/test), [`python/tests/`](../../python/tests) and [`rust/tests/`](../../rust/tests).

## Claims

The table lists each mathematical statement of this notebook with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| The cell-by-cell scan with a state of $w + 2$ bits counts the tilings. | checked | the `BigInt` and the modular solver agree in three languages on every board of [`any-lattice-rectangle-bigint.json`](../../spec/cases/any-lattice-rectangle-bigint.json), and a listing of every tiling agrees on the boards of up to 40 cells ([`harness/spec.test.js`](../../harness/spec.test.js)) | Lean: a combinatorial transfer identity |
| The count of a board is below the Kahn-Lovász bound of the king's graph, since the triangular lattice is a subgraph of it. | proved in writing | [The Modular solver](#the-modular-solver), with the bound of Alon and Friedland cited in the [domicule notebook](../domicules/01-rectangles.md#the-modular-solver) | none |
| `T(h, w) = T(w, h)`, since transposition maps the diagonal that runs down to the right onto itself. | proved in writing | [Rectangles](#rectangles) | none |
| The row $h = 4$ is A309117 and the row $h = 3$ at even $w$ is A011900. | checked | for $w \le 8$, against the b-file of A309117 and the recurrence of A011900 ([Rectangles](#rectangles)) | Lean: the transfers of height 3 and 4 have a fixed size |
| The moves along 4-cycles join only 14 of the 15 tilings of the $3 \times 4$ board and 50 of the 56 of the $4 \times 4$ board. | open | no check in the repository; an enumeration of 2 December 2026 found the classes 14 and 1, and 50, 3 and 3, but it is not stored | Lean, or a stored test: a finite statement about two boards |
| A move along a 4-cycle or a 6-cycle and its move back arise from the same number of choices, so the uniform distribution is stationary. | proved in writing | [Sampling with a Markov chain](#sampling-with-a-markov-chain) | none |
| The two kinds of moves together connect all tilings of the $2 \times 3$, $3 \times 4$, $4 \times 5$ and $5 \times 4$ boards. | checked | on these four boards, by sampling until every tiling is reached ([`js/test/render.test.js`](../../js/test/render.test.js)) | written proof: the chain runs on the boards from $16 \times 16$ to $20 \times 20$, where no argument shows that it connects all tilings |
| With the signs of `A401988.gp` every triangle has one or three counterclockwise edges, so $a(n) = \sqrt{\det K}$ on every board. | proved in writing | [Kasteleyn orientation](#kasteleyn-orientation) with Lemma 8.3.3 of [3]; the face counts for every row and column in Lean (`row_upper`, `row_lower` in [`TriangularKasteleyn.lean`](../../research/king-entropy/formal/TriangularKasteleyn.lean), no hypotheses beyond the triangle lying on the board); also the faces of every square board up to $12 \times 12$ in [`harness/spec.test.js`](../../harness/spec.test.js), and the determinant agrees with `spec/cases/` up to $16 \times 16$ in CI and [`b401988.js`](../../oeis/A401988/b401988.js) with the stored squares up to $22 \times 22$ | Lean: the face counts are there; the drawing and Lemma 8.3.3 need plane embeddings, which Mathlib lacks |
| The entropy per site of the triangular lattice is $s = 0.4285\ldots$ | cited | Fendley, Moessner and Sondhi [1]; the cell reads it from the Kasteleyn computation in [`out_validate.txt`](../../research/king-entropy/out/out_validate.txt) | none |
| $\ln a(n) / L^2$ never exceeds $s$. | proved in writing | the superadditivity argument of [Weighted counts](04-rectangles-by-diagonal-pieces.md#weighted-counts) at $x = 1$; the cell of [The entropy per site](#the-entropy-per-site) stops the build if a board up to $22 \times 22$ reaches $s$ | none |
| The gap $s - \ln a(n) / L^2$ shrinks about as $1/L$. | estimated | the column $(s - \text{ratio}) \cdot L$ of [The entropy per site](#the-entropy-per-site), $L \le 22$ | written proof: the surface term of the free board, not derived here |

## The OEIS entries

- [OEIS A401988](https://oeis.org/A401988): the tilings of the $2n \times 2n$ board, the counts of this notebook.
- [OEIS A309117](https://oeis.org/A309117): the row $h = 4$ of the table.
- [OEIS A011900](https://oeis.org/A011900): the row $h = 3$ at even $w$.

## References
1. P. Fendley, R. Moessner and S. L. Sondhi. Classical dimers on the triangular lattice. *Physical Review B* 66(21):214513, 2002. [doi:10.1103/PhysRevB.66.214513](https://doi.org/10.1103/PhysRevB.66.214513)
2. OEIS Foundation Inc. The On-Line Encyclopedia of Integer Sequences, entries [OEIS A309117](https://oeis.org/A309117), [OEIS A011900](https://oeis.org/A011900) and [OEIS A401988](https://oeis.org/A401988). [oeis.org](https://oeis.org)
3. L. Lovász and M. D. Plummer. Determinants and matchings. Chapter 8 of *Matching Theory*, North-Holland Mathematics Studies 121 and Annals of Discrete Mathematics 29, North-Holland, Amsterdam, pp. 307-355, 1986. Lemma 8.3.3 and Theorem 8.3.4, pp. 321-322. [doi:10.1016/S0304-0208(08)73644-2](https://doi.org/10.1016/S0304-0208%2808%2973644-2)
