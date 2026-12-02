# Dominoes: tilings of the 2n × 2n board

A notebook: every code cell below runs when the site is built, and its output is printed under it. On GitHub only the code is shown; the [rendered page](https://dawidrylko.github.io/lattice-dimers/notes/dominoes/rectangles.html) has the results. It counts the domino tilings of the $2n \times 2n$ board, [OEIS A004003](https://oeis.org/A004003) [1], says how the gallery numbers and samples them, and how every number is checked. The notebooks on [cylinders](02-cylinders.md) and [tori](03-tori.md) count dominoes on boards with glued edges, and the same boards are counted on the [triangular lattice](../triangular-lattice/01-rectangles.md).

## The problem

A domino covers two cells that share a side, and a tiling lays dominoes on the board so that every cell is covered exactly once. The dimer drawing turns each cell into a vertex and each domino into an edge between two of them, which makes a tiling a perfect matching of the grid graph. The questions are how many tilings a board of $h \times w$ cells has, what the tiling with a given number looks like, and how to draw a tiling uniformly at random when there are too many to number. The $8 \times 8$ board has 12,988,816 tilings, the value $a(4)$ in the table below, and the drawing shows 4 of them, spread over the numbering.

```js run
const { drawTilings } = require('./site/notes.js');
const { svgs, total } = drawTilings({ rowCount: 8, colCount: 8, spread: 4 });

figure(svgs, `4 of the ${total} domino tilings of the 8 × 8 board, numbered as in the gallery.`);
```

## The Formula solver

The solver evaluates a closed form. Kasteleyn [2] and Fisher [3] found in 1961 that a $2n \times 2n$ board has

```math
a(n) = \prod_{j=1}^{n} \prod_{k=1}^{n} \left( 4\cos^2\frac{j\pi}{2n+1} + 4\cos^2\frac{k\pi}{2n+1} \right)
```

tilings. Evaluated with floating-point cosines the product loses its last digits from $12 \times 12$ on, so [`domino-rectangle-formula.js`](../../js/solvers/domino-rectangle-formula.js) evaluates it exactly, and so do its Rust and Python implementations, [`domino-rectangle-formula.rs`](../../rust/solvers/src/bin/domino-rectangle-formula.rs) and [`domino_rectangle_formula.py`](../../python/lattice_dimers/solvers/domino_rectangle_formula.py). The numbers $x_j = 4\cos^2(j\pi/(2n+1))$, $j = 1, \dots, n$, are the roots of a monic integer polynomial $P$ of degree $n$, and the double product over $x_j + x_k$ is, up to sign, the resultant of $P(x)$ and $P(-x)$:

```math
a(n) = (-1)^n \mathrm{Res}\bigl(P(x), P(-x)\bigr), \qquad P(x^2) = U_{2n}(x/2)
```

where $U_{2n}$ is the Chebyshev polynomial of the second kind. The resultant is the determinant of the Sylvester matrix, an integer matrix of size $2n$, and fraction-free Bareiss elimination [4] keeps every intermediate value an integer. Neither square roots nor floating point are involved, and $20 \times 20$ takes milliseconds. The same formula is a one-line PARI/GP program in [`oeis/A004003/A004003.gp`](../../oeis/A004003/A004003.gp).

### Why the product needs exact arithmetic

The closed form as a floating-point product, next to the exact value. The relative error stays below $10^{-14}$ on these boards, but once the count has more than 16 digits the last ones are wrong.

```js run
const formula = require('./js/solvers/domino-rectangle-formula.js');
const product = n => {
  let value = 1;
  for (let j = 1; j <= n; j++) {
    for (let k = 1; k <= n; k++) {
      value *= 4 * Math.cos((j * Math.PI) / (2 * n + 1)) ** 2 + 4 * Math.cos((k * Math.PI) / (2 * n + 1)) ** 2;
    }
  }
  return value;
};

table(
  ['n', 'rounded float product', 'exact a(n)', 'difference'],
  [4, 5, 6, 7, 8].map(n => {
    const rounded = BigInt(Math.round(product(n)));
    const exact = formula.calculateTotalTilingCombinations({ rowCount: 2 * n, colCount: 2 * n });

    return [n, String(rounded), String(exact), String(rounded - exact)];
  }),
);
```

### The polynomial behind the resultant

$P$ is monic of degree $n$ with integer coefficients, and its roots are $4\cos^2(j\pi/(2n+1))$. The Sylvester matrix of $P(x)$ and $P(-x)$ has size $2n$.

```js run
const { createRootPolynomial, calculateResultant } = require('./js/solvers/domino-rectangle-formula.js');

for (let n = 1; n <= 5; n++) {
  const p = createRootPolynomial(n);
  const terms = p
    .map((c, i) => [c, i])
    .reverse()
    .filter(([c]) => c !== 0n)
    .map(([c, i]) => `${c < 0n ? '- ' : '+ '}${c < 0n ? -c : c}${i ? (i === 1 ? 'x' : `x^${i}`) : ''}`)
    .join(' ')
    .replace(/^\+ /, '')
    .replace(/\b1x/g, 'x');
  const resultant = calculateResultant(p, p.map((c, i) => (i % 2 ? -c : c)));
  print(`n = ${n}: P(x) = ${terms};  Res(P(x), P(-x)) = ${resultant};  a(n) = ${n % 2 ? -resultant : resultant}`);
}
```

## The BigInt solver

[`domino-rectangle-bigint.js`](../../js/solvers/domino-rectangle-bigint.js) counts tilings directly with a transfer by rows. It scans the board row by row and keeps, for every bitmask of the cells of the current row that a vertical domino from the row above already covers, the number of ways to reach it. A row is filled by a depth-first search that places horizontal dominoes in free pairs and starts vertical ones into the next row. The table has $2^{w}$ entries per row, so the cost grows with the shorter side and the solver turns the board so that it is the row width. Named after the JavaScript type, it keeps the counts as integers of any size, and its Rust and Python implementations, [`domino-rectangle-bigint.rs`](../../rust/solvers/src/bin/domino-rectangle-bigint.rs) and [`domino_rectangle_bigint.py`](../../python/lattice_dimers/solvers/domino_rectangle_bigint.py), do the same. [`domino-rectangle-float.js`](../../js/solvers/domino-rectangle-float.js) runs the same scan with JavaScript numbers and is exact only while they stay below $2^{53}$ (up to $10 \times 10$); [`domino-rectangle-float.rs`](../../rust/solvers/src/bin/domino-rectangle-float.rs) and [`domino_rectangle_float.py`](../../python/lattice_dimers/solvers/domino_rectangle_float.py) use the same doubles and round to the same values.

In formulas the scan is a power of a transfer matrix $T$ whose rows and columns are the sets $S$ of cells of a row covered from above:

```math
a(h, w) = \bigl(T^{h}\bigr)_{\varnothing,\varnothing}, \qquad T_{S,S'} = \begin{cases} 1 & \text{if } S \cap S' = \varnothing \text{ and the cells outside } S \cup S' \text{ form runs of even length,} \\ 0 & \text{otherwise,} \end{cases}
```

where $w$ is the shorter side, $S'$ is the set of cells of the row that start a vertical domino into the next row, and the runs outside $S \cup S'$ are filled by horizontal dominoes, in exactly one way. The count is the entry of the $h$-th power from the empty set to the empty set, and the solver keeps it as a `BigInt`.

## Numbering

To show tiling number $r$ without listing the ones before it, the gallery processes the board one cell at a time in row-major order. The state is the set of covered cells among the next $w$ cells, and a table of completion counts, `table[i][state]`, stores in how many ways the board can be finished from cell $i$ in that state. It has $(hw + 1) \cdot 2^{w}$ entries. Unranking walks the cells, tries a horizontal domino before a vertical one, and moves to the second choice after subtracting the number of tilings the first choice would cover. Every tiling of a board up to $16 \times 16$ can be shown this way in a browser.

The cell below shows tiling 1 and the last tiling of a $4 \times 4$ board, and the size of the table on the gallery boards.

```js run
const { createUnranker, unrankTiling, renderAscii } = require('./js/renderer');
const board = { rowCount: 4, colCount: 4 };
const unranker = createUnranker(board);

print(`#1 of ${unranker.total}:`);
print(renderAscii(unrankTiling(unranker, 0n), board));
print(`\n#${unranker.total} of ${unranker.total}:`);
print(renderAscii(unrankTiling(unranker, unranker.total - 1n), board));

table(
  ['board', 'table entries'],
  [8, 12, 14, 16, 18, 20].map(side => [`${side}×${side}`, ((side * side + 1) * 2 ** side).toLocaleString('en-US')]),
);
```

### Sampling with coupling from the past

The table for $18 \times 18$ would need about a gigabyte and the one for $20 \times 20$ several, so the gallery samples these boards instead. Domino tilings of a simply connected region form a distributive lattice under the rotation of two parallel dominoes in a $2 \times 2$ square, with a top and a bottom tiling. Monotone coupling from the past [5] runs the same random rotations from the top and the bottom tiling, starting further and further in the past, until both runs meet at time 0. The meeting point is an exactly uniform tiling. No table is needed.

The number of a sampled tiling needs no table either. A scan from the last cell back keeps one row of completion counts, `table[i + 1]`, and wherever the tiling takes a later choice it adds the counts of the earlier ones, as unranking subtracts them. The scan runs modulo primes below $2^{31}$ in `Uint32Array` rows, a few primes per browser worker, and the Chinese remainder theorem rebuilds the number from as many primes as the count of all tilings needs. The same scan ends with that count modulo every prime, which checks the prime against the count the gallery already holds.

## The counts

The formula solver evaluates the resultant, the two transfer solvers scan the board. The float solver is exact only while the count stays below $2^{53}$, and the `BigInt` transfer in JavaScript needs about 35 seconds at $18 \times 18$ and about four minutes at $20 \times 20$ (see the running time below), so this notebook runs it up to $14 \times 14$. Every value of the formula solver is compared with the b-file of A004003 [1], [`oeis/A004003/b004003.txt`](../../oeis/A004003/b004003.txt), and with the stored case of `spec/cases/`, and the column `checked against` names every source a row was compared with.

The chart draws the entropy per cell, $\ln a(n) / (2n)^2$, against the side of the board. The dashed line is its limit on the square lattice, $G/\pi \approx 0.29156$ ([OEIS A143233](https://oeis.org/A143233) [1], $G$ is Catalan's constant). The free edges cost a term proportional to the side, so the points stay below the line and rise towards it.

```js run
const formula = require('./js/solvers/domino-rectangle-formula.js');
const transfer = require('./js/solvers/domino-rectangle-bigint.js');
const number = require('./js/solvers/domino-rectangle-float.js');
const known = require('./js/core/cases').testCasesOf('domino-rectangle-formula');
const { logCount } = nb.context;

nb.bFile = require('fs')
  .readFileSync(require('path').join(nb.context.root, 'oeis/A004003/b004003.txt'), 'utf-8')
  .trim()
  .split('\n')
  .map(line => BigInt(line.split(' ')[1]));

const rows = [];
const points = [];

for (let n = 0; n <= 10; n++) {
  const side = 2 * n;
  const viaFormula = formula.calculateTotalTilingCombinations({ rowCount: side, colCount: side });
  const viaTransfer = n <= 7 ? transfer.calculateTotalTilingCombinations({ rowCount: side, colCount: side }) : null;
  const viaNumber = n <= 5 ? number.calculateTotalTilingCombinations({ rowCount: side, colCount: side }) : null;
  const expected = known.find(t => t.rowCount === side && t.colCount === side).expectedResult;
  const checks = ['A004003 b-file', 'spec/cases/', viaTransfer !== null && 'BigInt solver', viaNumber !== null && 'float solver'].filter(Boolean);
  const agree =
    viaFormula === nb.bFile[n] &&
    String(viaFormula) === expected &&
    (viaTransfer === null || viaTransfer === viaFormula) &&
    (viaNumber === null || BigInt(viaNumber) === viaFormula);

  if (!agree) {
    throw new Error(`a(${n}) disagrees with the b-file, spec/cases/ or another solver`);
  }

  if (n > 0) {
    points.push([side, logCount(viaFormula) / side ** 2]);
  }

  rows.push([n, `${side}×${side}`, String(viaFormula), String(viaFormula).length, 'formula', checks.join(', ')]);
}

table(['n', 'board', 'a(n)', 'digits', 'solver', 'checked against'], rows);

chart({
  title: 'Entropy per cell of the 2n × 2n board against its side',
  x: { label: 'side 2n of the board', min: 2, max: 20, ticks: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20] },
  y: { label: 'ln a(n) / (2n)²', min: 0.15, max: 0.3, ticks: [0.15, 0.2, 0.25, 0.3] },
  reference: { y: 0.915965594177219 / Math.PI },
  series: [{ name: 'board', color: 'var(--ordinal-1)', points }],
  describe: ([side, entropy]) => `${side}×${side} board, ln a / cells = ${entropy.toFixed(6)}`,
});
```

### Rectangles

`T(h, w)` counts the domino tilings of an $h \times w$ board. Swapping rows and columns maps a tiling to a tiling, so the table is symmetric, and its diagonal of even sides is $a(n)$. The `BigInt` solver counts every cell of the table. The cell compares each count with the modular solver `any-lattice-rectangle-modular.js` on the square lattice, an independent method that counts modulo primes, and names the other sources a row meets: the boards of `spec/cases/` that lie in the table, and the squares $h = w$ of even side, which it compares with the b-file of A004003.

```js run
const transfer = require('./js/solvers/domino-rectangle-bigint.js');
const modular = require('./js/solvers/any-lattice-rectangle-modular.js');
const known = require('./js/core/cases').testCasesOf('domino-rectangle-bigint');
const sides = [1, 2, 3, 4, 5, 6, 7, 8];
const rows = [];

for (const h of sides) {
  const checks = ['modular solver'];
  const counts = [];

  for (const w of sides) {
    const count = transfer.calculateTotalTilingCombinations({ rowCount: h, colCount: w });
    const stored = known.find(t => t.rowCount === h && t.colCount === w);

    if (count !== (await modular.calculateTotalTilingCombinations({ rowCount: h, colCount: w, lattice: 'square' }))) {
      throw new Error(`the BigInt and the modular solver differ on the ${h}×${w} board`);
    }

    if (stored) {
      if (stored.expectedResult !== String(count)) {
        throw new Error(`the ${h}×${w} board differs from spec/cases/`);
      }

      checks.includes('spec/cases/') || checks.push('spec/cases/');
    }

    if (h === w && h % 2 === 0) {
      if (count !== nb.bFile[h / 2]) {
        throw new Error(`the ${h}×${h} board differs from the b-file of A004003`);
      }

      checks.push('A004003 b-file');
    }

    counts.push(String(count));
  }

  rows.push([String(h), ...counts, checks.join(', ')]);
}

table(['h \\ w', ...sides.map(String), 'checked against'], rows);
```

## Running time

Average time of the count inside each solver, without the start of its process, from the newest complete benchmark run in [`benchmarks/results`](../../benchmarks/results).

```js run
const { formatTime } = nb.context;

table(
  ['board', 'formula, Rust', 'formula, Python', 'formula, JavaScript', 'BigInt, Rust', 'BigInt, Python', 'BigInt, JavaScript'],
  nb.context.benchmark.map(r => [
    `${r.rowCount}×${r.colCount}`,
    ...[r.languages.rs, r.languages.py, r.formula, r.bigintLanguages.rs, r.bigintLanguages.py, r.bigint].map(formatTime),
  ]),
);
print(`Run: ${nb.context.benchmarkRun}`);
```

## PARI/GP

The same formula in [`oeis/A004003/A004003.gp`](../../oeis/A004003/A004003.gp), checked in CI against A004003 up to $20 \times 20$.

```js run
print(require('fs').readFileSync(require('path').join(nb.context.root, 'oeis/A004003/A004003.gp'), 'utf-8').trim());
```

## Verification

Every count on this page is checked in more than one independent way:

- the formula and `BigInt` solvers agree with each other and with A004003 up to $20 \times 20$, the float solver up to $10 \times 10$;
- the PARI/GP program runs in CI against the same data;
- unranking is checked against an enumeration of every tiling of the small boards, and every unranked tiling is checked for coverage;
- coupling from the past is checked with chi-squared tests on $2 \times 2$ and $4 \times 4$.

The tests are in [`harness/`](../../harness), [`js/test/`](../../js/test), [`python/tests/`](../../python/tests) and [`rust/tests/`](../../rust/tests), the known values in [`spec/cases/`](../../spec/cases).

## Claims

The table lists each mathematical statement of this notebook with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| The $2n \times 2n$ board has $a(n) = \prod_{j=1}^{n} \prod_{k=1}^{n} \bigl( 4\cos^2\frac{j\pi}{2n+1} + 4\cos^2\frac{k\pi}{2n+1} \bigr)$ domino tilings. | cited | Kasteleyn [2] and Fisher [3]; the formula solver agrees with the b-file of A004003 for $2n \le 20$ ([The counts](#the-counts)) | none |
| $a(n) = (-1)^n \mathrm{Res}\bigl(P(x), P(-x)\bigr)$, where $P$ is monic in $\mathbb{Z}[x]$ of degree $n$ with $P(x^2) = U_{2n}(x/2)$ and roots $4\cos^2(j\pi/(2n+1))$. | checked | for $2n \le 20$: the formula solver against the b-file of A004003 ([The counts](#the-counts)) and [`A004003.gp`](../../oeis/A004003/A004003.gp) against A004003 in CI | written proof: the resultant is the product of $P(-x_j)$ over the roots, a few lines |
| The row transfer counts the tilings: $a(h, w) = (T^{h})_{\varnothing,\varnothing}$. | checked | the `BigInt` solver agrees with the formula solver for $2n \le 14$ ([The counts](#the-counts)) and with the modular solver on every board of [Rectangles](#rectangles) | Lean: a combinatorial identity whose hand proof is easy to get wrong |
| Unranking by completion counts is a bijection from $\{0, \dots, N - 1\}$ onto the tilings, so a uniformly random number gives an exactly uniform tiling. | checked | against an enumeration of every tiling of the small boards in [`js/test/`](../../js/test) | written proof: the usual ranking argument, short |
| The domino tilings of a simply connected region form a distributive lattice under the rotation of two parallel dominoes in a $2 \times 2$ square. | open | no reference of this notebook proves it: [5] is cited for coupling from the past | written proof, by citing it: E. Rémila, Theoretical Computer Science 322(2), 2004, doi:10.1016/j.tcs.2004.03.020, once its record is in `harness/references.json` |
| Monotone coupling from the past on that lattice returns an exactly uniform tiling. | cited | Propp and Wilson [5]; chi-squared tests on $2 \times 2$ and $4 \times 4$ in [`js/test/render.test.js`](../../js/test/render.test.js) | none |
| $\ln a(n) / (2n)^2$ never exceeds its limit $G/\pi$. | proved in writing | the superadditivity argument of [Weighted counts](../triangular-lattice/04-rectangles-by-diagonal-pieces.md#weighted-counts) at $x = 0$; the limit from Kasteleyn [2] | none |
| `T(h, w) = T(w, h)`. | proved in writing | [Rectangles](#rectangles): swapping rows and columns maps a tiling to a tiling | none |

## The OEIS entries

- [OEIS A004003](https://oeis.org/A004003): the domino tilings of the $2n \times 2n$ board, the counts of this notebook.
- [OEIS A143233](https://oeis.org/A143233): $G/\pi$, the entropy per cell of the square lattice, the dashed line of the chart.

## References
1. OEIS Foundation Inc. The On-Line Encyclopedia of Integer Sequences, entries [OEIS A004003](https://oeis.org/A004003) and [OEIS A143233](https://oeis.org/A143233). [oeis.org](https://oeis.org)
2. P. W. Kasteleyn. The statistics of dimers on a lattice. *Physica* 27(12):1209-1225, 1961. [doi:10.1016/0031-8914(61)90063-5](https://doi.org/10.1016/0031-8914%2861%2990063-5)
3. M. E. Fisher. Statistical mechanics of dimers on a plane lattice. *Physical Review* 124(6):1664-1672, 1961. [doi:10.1103/PhysRev.124.1664](https://doi.org/10.1103/PhysRev.124.1664)
4. E. H. Bareiss. Sylvester's identity and multistep integer-preserving Gaussian elimination. *Mathematics of Computation* 22(103):565-578, 1968. [doi:10.1090/S0025-5718-1968-0226829-0](https://doi.org/10.1090/S0025-5718-1968-0226829-0)
5. J. G. Propp and D. B. Wilson. Exact sampling with coupled Markov chains and applications to statistical mechanics. *Random Structures and Algorithms* 9(1-2):223-252, 1996. [doi:10.1002/(SICI)1098-2418(199608/09)9:1/2<223::AID-RSA14>3.0.CO;2-O](https://doi.org/10.1002/%28SICI%291098-2418%28199608/09%299:1/2%3C223::AID-RSA14%3E3.0.CO;2-O)
