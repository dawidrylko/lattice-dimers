const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIRECTORY = path.join(__dirname, '..');
const GLOSSARY = 'docs/glossary.md';
const DEFAULT_SCOPES = ['text'];

const NARROWED = [
  { term: 'domino, dominoes', phrase: 'Straight', scopes: ['switch'], reason: 'avoided as the name of a kind of tiling; a straight piece keeps the word' },
  { term: 'triangular lattice', phrase: 'Triangular', scopes: ['menu'], reason: 'avoided alone as a menu label' },
  { term: 'cylinder, cylinders', phrase: 'Tori and cylinders', scopes: ['title', 'menu', 'switch'], reason: 'avoided as the name of a notebook or a tab; a section on both surfaces may name both' },
  { term: 'torus, tori', phrase: 'Torus', scopes: ['menu'], reason: 'avoided as a menu label; the Surface switch names one torus' },
  { term: 'torus, tori', phrase: 'torus.html', scopes: ['page'], reason: 'avoided as a page; texts name it as a redirect' },
  { term: 'twisted', phrase: 'twisted', scopes: ['prose'], unless: 'cuts?|swaps?', reason: 'avoided in the prose of the notebooks and the site; the code and the research notes use it, and a twisted cut or swap is a term of its own; text that a notebook cell or a script of the site writes is not read, nor are the alt and meta content of a page' },
  { term: 'notebook title', phrase: 'The triangular lattice on tori', scopes: ['title'], reason: 'avoided as a title; a sentence may say it' },
  { term: 'notebook title', phrase: 'Dominoes on cylinders', scopes: ['title'], reason: 'avoided as a title; a benchmark table has this name' },
  { term: 'notebook skeleton', phrase: 'How the counts are made', scopes: ['heading'], reason: 'avoided as a section; notes/00-research.md is not read' },
  { term: 'checked against column', phrase: 'status', scopes: ['column'], reason: 'avoided as the header of a result table; notes/00-research.md is not read' },
  { term: 'checked against column', phrase: 'matches OEIS', scopes: ['cell'], reason: 'avoided as the value of a column; a sentence may say that a count matches OEIS A004003; a literal inside a template literal is not read; notes/00-research.md is not read' },
  { term: 'OEIS entries section', phrase: 'Related entries', scopes: ['heading'], reason: 'avoided as a heading; notes/00-research.md is not read' },
  { term: 'OEIS entries section', phrase: 'OEIS', scopes: ['heading'], reason: 'avoided alone as a heading; notes/00-research.md is not read' },
  { term: 'menu heading', phrase: 'Diagonal pieces', scopes: ['menu'], reason: 'avoided as an item of a menu' },
  { term: 'Gallery, Benchmarks', phrase: 'Benchmark', scopes: ['switch'], reason: 'avoided as the label of the tab' },
  { term: 'Count switch', phrase: 'Diagonal pieces', scopes: ['switch'], reason: 'avoided as the label of the switch' },
  { term: 'Count switch', phrase: 'Any number', scopes: ['switch', 'menu'], reason: 'avoided as a label, which the menus repeat' },
  { term: 'Count switch', phrase: 'Each number', scopes: ['switch', 'menu'], reason: 'avoided as a label, which the menus repeat' },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'Square', scopes: ['menu'], reason: 'avoided for the Rectangles item' },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'Board', scopes: ['menu'], reason: 'avoided for the Rectangles item' },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'rectangle.html', scopes: ['page'], reason: 'avoided as a page; texts name it as a redirect' },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'cylinder.html', scopes: ['page'], reason: 'avoided as a page; texts name it as a redirect' },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'torus.html', scopes: ['page'], reason: 'avoided as a page; texts name it as a redirect' },
  { term: 'algorithm', phrase: 'tiling', scopes: ['id'], reason: 'avoided in ids only; names of files and functions may use it' },
  { term: 'algorithm', phrase: 'periodic', scopes: ['id', 'program'], reason: 'avoided in names; comments use the word, and identifiers of the code are not read' },
  { term: 'wide prime', phrase: '61-bit prime', scopes: ['document'], reason: 'avoided in prose; the code may name the size' },
  { term: 'wide prime', phrase: 'big prime', scopes: ['text'], unless: 'factor|divisor', notAfter: 'into', reason: 'a big prime factor is no wide prime' },
  { term: 'narrow prime', phrase: 'small prime', scopes: ['text'], unless: 'factor|divisor', notAfter: 'into', reason: 'a small prime factor is no narrow prime' },
  { term: 'check prime', phrase: 'extra prime', scopes: ['text'], unless: 'factor|divisor', reason: 'an extra prime factor is no check prime' },
];

const LEFT_OUT = [
  { term: 'rectangle', phrase: 'board', reason: 'board is the right word for the grid on any surface; the example beside it is enforced' },
  { term: 'free strip', phrase: 'open strip', reason: 'the name of the strip of the upper bound; only the meaning tells the two apart' },
  { term: 'crossing sign', phrase: 'crossing sign', reason: 'the right name of the other sign; only the meaning tells the two apart' },
  { term: 'crossing sign', phrase: 'crossing', reason: 'the name of a field, which the cell explains' },
  { term: 'algorithm', phrase: 'js/tilingRenderer.js', reason: 'an example of a name the cell allows' },
  { term: 'implementation', phrase: 'reference implementation', reason: 'right for a program outside this repository' },
  { term: 'editor rule', phrase: 'style check', reason: 'right for a check of code style' },
  { term: '`Check`', phrase: 'the CI job', reason: 'right with the name of a job after it' },
  { term: 'copied count', phrase: 'known count', reason: 'the right name of a count a solver here checks' },
  { term: 'time of the count', phrase: 'wall-clock time', reason: 'the right name of the time of a whole process' },
  { term: 'generator', phrase: 'script', reason: 'the right word for other programs' },
  { term: 'generator', phrase: 'solver', reason: 'the right word for other programs' },
  { term: 'advice', phrase: 'warning', reason: 'the right word for what the float solvers print' },
  { term: '`power.py`', phrase: 'lean', reason: 'the name of the proof assistant' },
  { term: '`power.py`', phrase: 'research/formal/', reason: 'a path, which the cell explains' },
  { term: 'Lean proofs', phrase: 'verified', reason: 'right for a result with no open hypothesis' },
];

const UNQUOTED = [
  { term: "king's graph", text: 'also in a list next to the square and triangular lattices', reason: 'extends the phrases before it to lists; king alone is also the value of the lattice option' },
  { term: 'notebook', text: 'the method note was split into the notebooks on 2026-11-05', reason: 'history' },
  { term: 'notebook title', text: 'an OEIS number in a title', reason: 'site/test/site.test.js checks the titles' },
  { term: 'notebook content', text: 'a chart only where two things are compared', reason: 'harness/notebookContent.test.js requires the chart' },
  { term: 'notebook content', text: 'a formula of a solver left inline', reason: 'harness/notebookContent.test.js requires the math block' },
  { term: 'Claims section', text: 'claim register as a separate file', reason: 'describes a file' },
  { term: 'claim status', text: 'observed', reason: 'checkClaimStatuses takes only the words of the meaning cell' },
  { term: 'claim status', text: 'verified', reason: 'checkClaimStatuses takes only the words of the meaning cell' },
  { term: 'claim status', text: 'conjectured as a status', reason: 'checkClaimStatuses takes only the words of the meaning cell' },
  { term: 'reduction', text: 'conditional proof for a theorem with free hypotheses', reason: 'depends on what the theorem assumes' },
  { term: 'reduction', text: 'open step for a hypothesis', reason: 'depends on what the theorem assumes' },
  { term: 'menu group', text: 'a link on the group label itself', reason: 'describes a link' },
  { term: 'algorithm', text: 'a name per language', reason: 'harness/portCheck.js compares the ids with the files of each language' },
];

const EXPLANATION = /^(since|where|which) /;

const EXCLUDED = [
  { pattern: /^docs\/glossary\.md$/, reason: 'the glossary quotes every avoided phrase' },
  { pattern: /^harness\/(glossary(\.test)?|fixtures\/glossaryCases)\.js$/, reason: 'the check and its fixtures' },
  { pattern: /^harness\/REGRESSIONS\.md$/, reason: 'the history of defects quotes the old names' },
  { pattern: /^harness\/references\.json$/, reason: 'titles of cited works' },
  { pattern: /\.bib$/, reason: 'titles of cited works' },
  { pattern: /^oeis\/A\d{6}\/(A\d{6}|b\d{6})\.txt$/, reason: 'texts quoted as they stand on the OEIS' },
  { pattern: /^harness\/fixtures\/oeisRuleCases\.js$/, reason: 'quotes OEIS texts and the titles of linked pages' },
  { pattern: /^benchmarks\/results\//, reason: 'recorded output' },
  { pattern: /^research\/king-entropy\/(data|logs|out|replication\/out)\//, reason: 'recorded output' },
  { pattern: /^research\/king-entropy\/rerun\/(?!.*\.(md|sh)$)/, reason: 'recorded output; the reports and the script beside it are read' },
  { pattern: /^research\/crossing-polynomial\/out\//, reason: 'recorded output' },
];

const ACCEPTED = [
  { file: 'research/king-entropy/src/cw.py', phrase: 'king lattice', match: 'Every reflection line of the king lattice', reason: 'printed into out/out_cw.txt, which keeps it until the output is recomputed' },
  { file: 'oeis/editorRules.js', phrase: 'king graph', match: "label: 'King Graph'", reason: 'the title of a MathWorld page' },
  { file: 'oeis/editorRules.js', phrase: 'king graph', match: 'periods added after "King Graph</a>"', reason: 'quotes an edit of an OEIS entry' },
  { file: 'oeis/editorRules.js', phrase: 'king graph', match: "on the king's graph also King Graph.", reason: 'the title of a MathWorld page' },
  { file: 'oeis/editorRules.js', phrase: 'king graph', match: 'King Graph and Perfect Matching added', reason: 'quotes an edit of an OEIS entry' },
];

const DECISIONS = { narrowed: NARROWED, leftOut: LEFT_OUT, unquoted: UNQUOTED, excluded: EXCLUDED, accepted: ACCEPTED };

const SWITCH_ATTRIBUTES = ['data-tab=', 'data-pieces=', 'data-surface=', 'data-count=', 'class="label"'];
const WORD_BREAK = '(?:[-~]|\\s+|[ \\t]*\\n[ \\t]*(?:\\*|\\/\\/[/!]?|#|--|%|>)[ \\t]*)';
const blank = text => text.replace(/[^\n]/g, ' ');
const lineAt = (text, index) => text.slice(0, index).split('\n').length;
const isMarkdown = file => file.endsWith('.md');
const isNotebook = file => /^notes\/[^/]+\/\d{2}-[^/]+\.md$/.test(file);
const isExcluded = file => EXCLUDED.some(({ pattern }) => pattern.test(file));
const findEntry = (entries, term, phrase) => entries.find(entry => entry.term === term && entry.phrase === phrase);

function readRows(glossary) {
  const rows = [];
  let columns = null;

  for (const line of glossary.split('\n')) {
    if (!line.startsWith('|')) {
      columns = null;
      continue;
    }

    const cells = line.split(/(?<!\\)\|/).slice(1, -1).map(cell => cell.trim());

    if (!columns) {
      columns = cells;

      if (columns.join() !== 'term,meaning,where it is used,avoid') {
        throw new Error(`A table of ${GLOSSARY} has the columns ${columns.join(', ')}.`);
      }
    } else if (cells.length !== columns.length) {
      throw new Error(`The row "${cells[0]}" of ${GLOSSARY} has ${cells.length} cells instead of ${columns.length}.`);
    } else if (!cells.every(cell => /^-+$/.test(cell))) {
      rows.push({ term: cells[0], meaning: cells[1], avoid: cells[3] });
    }
  }

  return rows;
}

function readPhrases({ avoid }) {
  return [...avoid.matchAll(/"([^"]+)"|`([^`]+)`/g)].map(([, quoted, code]) => quoted ?? code);
}

function readUnquotedParts({ avoid }) {
  return avoid
    .replace(/"[^"]+"|`[^`]+`|\([^()]*\)/g, quoted => quoted.replace(/[,;]/g, ' '))
    .split(/[,;] /)
    .map(part => part.trim())
    .filter(part => part && !/["`]/.test(part) && !EXPLANATION.test(part));
}

function listRules(glossary) {
  return readRows(glossary).flatMap(row =>
    readPhrases(row)
      .filter(phrase => !findEntry(LEFT_OUT, row.term, phrase))
      .map(phrase => ({ scopes: DEFAULT_SCOPES, ...findEntry(NARROWED, row.term, phrase), term: row.term, phrase })),
  );
}

function checkDecisions(glossary, { narrowed, leftOut, unquoted, excluded, accepted } = DECISIONS) {
  const rows = readRows(glossary);
  const known = ({ term, phrase }) => rows.some(row => row.term === term && readPhrases(row).includes(phrase));
  const stale = [...narrowed, ...leftOut]
    .filter(entry => !known(entry))
    .map(({ term, phrase }) => `harness/glossary.js decides on "${phrase}" of "${term}", which ${GLOSSARY} does not avoid.`);
  const doubled = narrowed.filter(({ term, phrase }) => findEntry(leftOut, term, phrase)).map(
    ({ term, phrase }) => `harness/glossary.js both narrows and leaves out "${phrase}" of "${term}".`,
  );
  const silent = [...narrowed, ...leftOut, ...unquoted, ...excluded, ...accepted]
    .filter(({ reason }) => !reason)
    .map(({ term, phrase, text, pattern }) => `harness/glossary.js gives no reason for "${phrase ?? text ?? pattern}"${term ? ` of "${term}"` : ''}.`);
  const parts = rows.flatMap(row => readUnquotedParts(row).map(text => ({ term: row.term, text })));
  const same = (a, b) => a.term === b.term && a.text === b.text;
  const unread = parts
    .filter(part => !unquoted.some(entry => same(entry, part)))
    .map(({ term, text }) => `The avoid cell of "${term}" has "${text}", which quotes no phrase: quote it or list it in UNQUOTED of harness/glossary.js.`);
  const gone = unquoted.filter(entry => !parts.some(part => same(entry, part))).map(
    ({ term, text }) => `UNQUOTED of harness/glossary.js lists "${text}" of "${term}", which its avoid cell does not have.`,
  );

  return [...stale, ...doubled, ...silent, ...unread, ...gone];
}

function dropQuotations(file, text) {
  const linkless = text.replace(/https?:\/\/[^\s)>"'`]+/g, blank);

  if (!isMarkdown(file)) {
    return linkless;
  }

  return linkless.replace(/^## References\n[\s\S]*?(?=^## |(?![\s\S]))/gm, blank).replace(/^\*\*References[\s\S]*?(?=\n\n|(?![\s\S]))/gm, blank);
}

const dropFences = text => text.replace(/^```[\s\S]*?^```[ \t]*$/gm, blank);

function keepLabels(tag) {
  const labels = [...tag.matchAll(/\b(?:title|aria-label)="([^"]*)"/g)].map(match => ({ start: match.index + match[0].length - 1 - match[1].length, value: match[1] }));

  return labels.reduce((text, { start, value }) => text.slice(0, start) + value + text.slice(start + value.length), blank(tag));
}

function readTextSpots({ files }) {
  return Object.entries(files).flatMap(([file, text]) => [
    { file, text: dropQuotations(file, text) },
    { file, text: file, line: null, isPath: true },
    { file, text: file.replace(/_/g, ' '), line: null, isPath: true },
  ]);
}

function readDocumentSpots(tree) {
  return readTextSpots(tree).filter(({ file, isPath }) => !isPath && /\.(md|html|tex|cff|txt)$|(^|\/)\.?zenodo\.json$/.test(file));
}

function readProseSpots({ files }) {
  return Object.entries(files).flatMap(([file, text]) => {
    if (file.startsWith('notes/') && isMarkdown(file)) {
      return [{ file, text: dropFences(dropQuotations(file, text)).replace(/`[^`\n]*`/g, blank) }];
    }

    if (file.startsWith('site/') && file.endsWith('.html')) {
      return [{ file, text: text.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, blank).replace(/<[^>]*>/g, keepLabels) }];
    }

    return [];
  });
}

function readHeadingSpots({ files }) {
  return Object.entries(files)
    .filter(([file]) => isMarkdown(file))
    .flatMap(([file, text]) =>
      [...dropFences(text).matchAll(/^(#{1,6}) +(.+?)(?: +#+)?$/gm)].map(match => ({
        file,
        text: match[2],
        level: match[1].length,
        line: lineAt(text, match.index),
      })),
    );
}

function readSectionSpots(tree) {
  return readHeadingSpots(tree).filter(({ file, level }) => isNotebook(file) && level > 1);
}

function readTitleSpots(tree) {
  return readHeadingSpots(tree).filter(({ file, level }) => file.startsWith('notes/') && level === 1);
}

function readHeader(text, start) {
  let depth = 0;

  for (let at = start; at < text.length; at++) {
    depth += { '[': 1, ']': -1 }[text[at]] ?? 0;

    if (!depth) {
      return text.slice(start, at + 1);
    }
  }

  return text.slice(start);
}

function readLiterals(code) {
  return [...code.matchAll(/(['"`])(.*?)\1/g)].map(match => ({ value: match[2], index: match.index }));
}

function readColumnSpots({ files }) {
  return Object.entries(files)
    .filter(([file]) => isNotebook(file))
    .flatMap(([file, text]) =>
      [...text.matchAll(/\btable\(\s*(?=\[)/g)].flatMap(call =>
        readLiterals(readHeader(text, call.index + call[0].length)).map(({ value }) => ({ file, text: value, line: lineAt(text, call.index) })),
      ),
    );
}

function readCellSpots({ files }) {
  return Object.entries(files)
    .filter(([file]) => isNotebook(file))
    .flatMap(([file, text]) =>
      [...text.matchAll(/^```js run\n([\s\S]*?)^```/gm)].flatMap(cell =>
        readLiterals(cell[0].replace(/^```js run/, blank)).map(({ value, index }) => ({ file, text: value, line: lineAt(text, cell.index + index) })),
      ),
    );
}

function readSwitchSpots({ files }) {
  return Object.entries(files)
    .filter(([file]) => file.startsWith('site/') && file.endsWith('.html'))
    .flatMap(([file, text]) =>
      [...text.matchAll(new RegExp(`<(a|button|span|label)\\b[^>]*\\b(${SWITCH_ATTRIBUTES.join('|')})[^>]*>([\\s\\S]*?)</\\1>`, 'g'))].map(match => ({
        file,
        attribute: match[2],
        text: match[3].replace(/<[^>]*>/g, '').trim(),
        line: lineAt(text, match.index),
      })),
    );
}

function readMenuSpots({ nav }) {
  return nav
    .flatMap(({ label, lead, items = [] }) => [label, lead, ...items.flatMap(item => [item.label, item.heading])])
    .filter(Boolean)
    .map(text => ({ file: 'site/chrome.js', text, line: null }));
}

function readPageSpots({ files, nav }) {
  const slugs = nav.flatMap(entry => [entry, ...(entry.items ?? [])]).filter(({ slug }) => slug);

  return [
    ...slugs.map(({ slug }) => ({ file: 'site/chrome.js', text: `${path.basename(slug)}.html`, line: null })),
    ...Object.keys(files)
      .filter(isNotebook)
      .map(file => ({ file, text: path.basename(file).replace(/^\d{2}-(.+)\.md$/, '$1.html'), line: null })),
  ];
}

function readProgramSpots({ files }) {
  return Object.keys(files)
    .filter(file => /\.(js|py|rs)$/.test(file))
    .map(file => ({ file, text: path.basename(file).replace(/_/g, '-'), line: null }));
}

const SCOPES = {
  text: { read: readTextSpots, place: 'in the text' },
  document: { read: readDocumentSpots, place: 'in the prose' },
  prose: { read: readProseSpots, place: 'in the prose of a notebook or of the site' },
  title: { read: readTitleSpots, place: 'in the title of a note' },
  heading: { read: readSectionSpots, place: 'as a heading of a notebook', isWhole: true },
  column: { read: readColumnSpots, place: 'as a column of a notebook table', isWhole: true },
  cell: { read: readCellSpots, place: 'as a value in a notebook cell', isWhole: true },
  switch: { read: readSwitchSpots, place: 'as the label of a tab or a switch', isWhole: true },
  menu: { read: readMenuSpots, place: 'as a label of the menu', isWhole: true },
  page: { read: readPageSpots, place: 'as the name of a page', isWhole: true },
  id: { read: ({ algorithms }) => algorithms.map(text => ({ file: 'spec/algorithms.json', text, line: null })), place: 'in the id of an algorithm' },
  program: { read: readProgramSpots, place: 'in the name of a program' },
};

function buildPattern({ phrase, unless, notAfter }, isWhole) {
  const isPrefix = phrase.endsWith('*');
  const words = phrase
    .replace(/\*$/, '')
    .split(' ')
    .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join(WORD_BREAK);

  if (isWhole) {
    return new RegExp(`^${words}$`, 'gi');
  }

  const end = isPrefix ? '' : `s?(?![\\p{L}\\p{N}_])${unless ? `(?!${WORD_BREAK}(?:${unless}))` : ''}`;

  const start = `(?<![\\p{L}\\p{N}_])${notAfter ? `(?<!\\b${notAfter}(?:${WORD_BREAK}[\\p{L}\\p{N}]+)?${WORD_BREAK})` : ''}`;

  return new RegExp(`${start}${isPrefix ? words : words.replace(/s$/, '')}${end}`, 'giu');
}

function findPhrases(tree, glossary) {
  const spots = Object.fromEntries(Object.entries(SCOPES).map(([scope, { read }]) => [scope, read(tree)]));
  const findings = new Map();

  for (const rule of listRules(glossary)) {
    const { term, phrase, scopes } = rule;

    for (const scope of scopes) {
      const { place, isWhole } = SCOPES[scope];

      for (const { file, text, line, isPath } of spots[scope]) {
        for (const match of text.matchAll(buildPattern(rule, isWhole))) {
          const at = line === undefined ? lineAt(text, match.index) : line;
          const finding = {
            term,
            phrase,
            scope,
            file,
            source: text.split('\n')[lineAt(text, match.index) - 1],
            message: `${file}${at ? `:${at}` : ''} has "${phrase}" ${isPath ? 'in its path' : place}; ${GLOSSARY} avoids it in the row "${term}".`,
          };

          findings.set(finding.message, finding);
        }
      }
    }
  }

  return [...findings.values()];
}

function readClaimStatuses(glossary) {
  const row = readRows(glossary).find(({ term }) => term === 'claim status');
  let list = row?.meaning.match(/one of seven words[^:]*: ([\s\S]*)$/)?.[1] ?? '';

  while (/\([^()]*\)/.test(list)) {
    list = list.replace(/\s*\([^()]*\)/g, '');
  }

  const statuses = list.split('.')[0].split(',').map(status => status.trim());

  if (statuses.length !== 7 || !statuses.every(status => /^[A-Za-z ]+$/.test(status))) {
    throw new Error(`The row "claim status" of ${GLOSSARY} does not list seven words: ${statuses.join(', ')}.`);
  }

  return statuses;
}

function checkClaimStatuses({ files }, glossary) {
  const statuses = readClaimStatuses(glossary);

  return Object.entries(files)
    .filter(([file]) => isMarkdown(file))
    .flatMap(([file, text]) =>
      dropFences(text)
        .split(/^(?=## )/m)
        .flatMap(section => {
          const tables = [...section.matchAll(/^\|\s*claim\s*\|\s*status\s*\|.*\n\|[-:| ]+\n((?:\|.*(?:\n|$))+)/gim)];

          return [
            ...(section.startsWith('## Claims\n') && !tables.length ? [`${file} has a section Claims without a table of the columns claim and status.`] : []),
            ...tables
              .flatMap(table => table[1].split('\n').filter(Boolean))
              .map(row => row.split(/(?<!\\)\|/)[2]?.trim() ?? '')
              .filter(status => !statuses.some(word => new RegExp(`^${word}(?![A-Za-z])`).test(status)))
              .map(status => `${file} has the claim status "${status}"; ${GLOSSARY} allows ${statuses.join(', ')}.`),
          ];
        }),
    );
}

function readTree() {
  const { stdout, stderr, status, error } = spawnSync('git', ['ls-files', '-z'], { cwd: ROOT_DIRECTORY, encoding: 'utf-8', maxBuffer: 2 ** 26 });

  if (error || status !== 0) {
    throw error || new Error(`git ls-files failed: ${stderr.trim()}`);
  }

  const files = {};

  for (const file of stdout.split('\0').filter(name => name && !isExcluded(name))) {
    const target = path.join(ROOT_DIRECTORY, file);

    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      const text = fs.readFileSync(target, 'utf-8');

      files[file] = text.includes('\0') ? '' : text;
    }
  }

  return {
    files,
    nav: require('../site/chrome').NAV,
    algorithms: Object.keys(require('../spec/algorithms.json').algorithms),
  };
}

const isAccepted = ({ file, phrase, source }, accepted = ACCEPTED) => accepted.some(entry => entry.file === file && entry.phrase === phrase && source.includes(entry.match));

module.exports = {
  ACCEPTED,
  DECISIONS,
  GLOSSARY,
  ROOT_DIRECTORY,
  SCOPES,
  SWITCH_ATTRIBUTES,
  checkClaimStatuses,
  checkDecisions,
  findPhrases,
  isAccepted,
  isExcluded,
  listRules,
  readTree,
};
