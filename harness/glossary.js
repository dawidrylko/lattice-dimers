const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIRECTORY = path.join(__dirname, '..');
const GLOSSARY = 'docs/glossary.md';
const DEFAULT_SCOPES = ['text'];

const NARROWED = [
  { term: 'domino, dominoes', phrase: 'Straight', scopes: ['switch'] },
  { term: 'triangular lattice', phrase: 'Triangular', scopes: ['menu'] },
  { term: 'cylinder, cylinders', phrase: 'Tori and cylinders', scopes: ['title', 'menu', 'switch'] },
  { term: 'torus, tori', phrase: 'Torus', scopes: ['menu'] },
  { term: 'torus, tori', phrase: 'torus.html', scopes: ['page'] },
  { term: 'twisted', phrase: 'twisted', scopes: ['prose'] },
  { term: 'notebook title', phrase: 'The triangular lattice on tori', scopes: ['title'] },
  { term: 'notebook title', phrase: 'Dominoes on cylinders', scopes: ['title'] },
  { term: 'notebook skeleton', phrase: 'How the counts are made', scopes: ['heading'] },
  { term: 'checked against column', phrase: 'status', scopes: ['column'] },
  { term: 'OEIS entries section', phrase: 'Related entries', scopes: ['heading'] },
  { term: 'OEIS entries section', phrase: 'OEIS', scopes: ['heading'] },
  { term: 'menu heading', phrase: 'Diagonal pieces', scopes: ['menu'] },
  { term: 'Gallery, Benchmarks', phrase: 'Benchmark', scopes: ['switch'] },
  { term: 'Count switch', phrase: 'Diagonal pieces', scopes: ['switch'] },
  { term: 'Count switch', phrase: 'Any number', scopes: ['switch'] },
  { term: 'Count switch', phrase: 'Each number', scopes: ['switch'] },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'Square', scopes: ['menu'] },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'Board', scopes: ['menu'] },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'rectangle.html', scopes: ['page'] },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'cylinder.html', scopes: ['page'] },
  { term: 'Rectangles, Cylinders, Tori', phrase: 'torus.html', scopes: ['page'] },
  { term: 'algorithm', phrase: 'tiling', scopes: ['id'] },
  { term: 'algorithm', phrase: 'periodic', scopes: ['id'] },
];

const LEFT_OUT = [
  { term: 'rectangle', phrase: 'board', reason: 'board is the right word for the grid on any surface; the example beside it is enforced' },
  { term: 'free strip', phrase: 'open strip', reason: 'the name of the strip of the upper bound; only the meaning tells the two apart' },
  { term: 'crossing sign', phrase: 'crossing sign', reason: 'the right name of the other sign; only the meaning tells the two apart' },
  { term: 'crossing sign', phrase: 'crossing', reason: 'the name of a field, which the cell explains' },
  { term: 'algorithm', phrase: 'js/renderer/cylinderTorus.js', reason: 'an example of a name without the avoided words' },
  { term: 'algorithm', phrase: 'js/tilingRenderer.js', reason: 'an example, and a file name with tiling in it, so file names and identifiers are left out' },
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
  { term: 'notebook content', reason: 'describes a layout; harness/notebookContent.test.js checks it' },
  { term: 'Claims section', reason: 'describes a file' },
  { term: 'claim status', reason: 'the status column takes only the words of the meaning cell, which checkClaimStatuses enforces' },
  { term: 'reduction', reason: 'both words depend on what the theorem assumes' },
  { term: 'menu group', reason: 'describes a link' },
];

const EXCLUDED = [
  { pattern: /^docs\/glossary\.md$/, reason: 'the glossary quotes every avoided phrase' },
  { pattern: /^harness\/(glossary(\.test)?\.js|fixtures\/)/, reason: 'the check, its fixtures and the quoted OEIS texts of the editor rules' },
  { pattern: /^harness\/REGRESSIONS\.md$/, reason: 'the history of defects quotes the old names' },
  { pattern: /^harness\/references\.json$/, reason: 'titles of cited works' },
  { pattern: /\.bib$/, reason: 'titles of cited works' },
  { pattern: /^oeis\/A\d{6}\/(A\d{6}|b\d{6})\.txt$/, reason: 'texts quoted as they stand on the OEIS' },
  { pattern: /^oeis\/editorRules\.js$/, reason: 'quotes OEIS texts and the titles of linked pages' },
  { pattern: /^benchmarks\/results\//, reason: 'recorded output' },
  { pattern: /^research\/king-entropy\/(data|logs|out|rerun|replication\/out)\//, reason: 'recorded output' },
  { pattern: /^research\/crossing-polynomial\/out\//, reason: 'recorded output' },
];

const ACCEPTED = [
  { file: 'research/king-entropy/src/cw.py', phrase: 'king lattice', reason: 'printed into out/out_cw.txt, which keeps it until the output is recomputed' },
  { file: 'notes/triangular-lattice/03-tori.md', phrase: 'extra prime', reason: 'waits for the next edit of the notebook' },
];

const COMMENT_BREAK = '(?:\\s+|[ \\t]*\\n[ \\t]*(?:\\*|\\/\\/[/!]?|#|--|%|>)[ \\t]*)';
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

function listRules(glossary) {
  return readRows(glossary).flatMap(row =>
    readPhrases(row)
      .filter(phrase => !findEntry(LEFT_OUT, row.term, phrase))
      .map(phrase => ({ term: row.term, phrase, scopes: findEntry(NARROWED, row.term, phrase)?.scopes ?? DEFAULT_SCOPES })),
  );
}

function checkDecisions(glossary) {
  const rows = readRows(glossary);
  const known = ({ term, phrase }) => rows.some(row => row.term === term && readPhrases(row).includes(phrase));
  const stale = [...NARROWED, ...LEFT_OUT]
    .filter(entry => !known(entry))
    .map(({ term, phrase }) => `harness/glossary.js decides on "${phrase}" of "${term}", which ${GLOSSARY} does not avoid.`);
  const doubled = NARROWED.filter(({ term, phrase }) => findEntry(LEFT_OUT, term, phrase)).map(
    ({ term, phrase }) => `harness/glossary.js both narrows and leaves out "${phrase}" of "${term}".`,
  );
  const unquoted = rows.filter(row => row.avoid && !readPhrases(row).length).map(({ term }) => term);
  const unread = unquoted
    .filter(term => !UNQUOTED.some(entry => entry.term === term))
    .map(term => `The avoid cell of "${term}" quotes no phrase, so the check cannot read it: quote the phrase or list the row in UNQUOTED of harness/glossary.js.`);
  const quoted = UNQUOTED.filter(({ term }) => !unquoted.includes(term)).map(
    ({ term }) => `UNQUOTED of harness/glossary.js lists "${term}", whose avoid cell is empty, gone or quotes a phrase.`,
  );

  return [...stale, ...doubled, ...unread, ...quoted];
}

function dropQuotations(file, text) {
  const linkless = text.replace(/https?:\/\/[^\s)>"'`]+/g, blank);

  if (!isMarkdown(file)) {
    return linkless;
  }

  return linkless.replace(/^## References\n[\s\S]*?(?=^## |(?![\s\S]))/gm, section => section.replace(/^\d+\. .*$/gm, blank));
}

const dropFences = text => text.replace(/^```[\s\S]*?^```$/gm, blank);

function readTextSpots({ files }) {
  return Object.entries(files).flatMap(([file, text]) => [
    { file, text: dropQuotations(file, text) },
    { file, text: file, line: null, isPath: true },
    { file, text: file.replace(/[-_]/g, ' '), line: null, isPath: true },
  ]);
}

function readProseSpots({ files }) {
  return Object.entries(files).flatMap(([file, text]) => {
    if (file.startsWith('notes/') && isMarkdown(file)) {
      return [{ file, text: dropFences(dropQuotations(file, text)).replace(/`[^`\n]*`/g, blank) }];
    }

    if (file.startsWith('site/') && file.endsWith('.html')) {
      return [{ file, text: text.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, blank).replace(/<[^>]*>/g, blank) }];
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

function readColumnSpots({ files }) {
  return Object.entries(files)
    .filter(([file]) => isNotebook(file))
    .flatMap(([file, text]) =>
      [...text.matchAll(/\btable\(\s*\[([^\]]*)\]/g)].flatMap(call =>
        [...call[1].matchAll(/(['"`])(.*?)\1/g)].map(([, , header]) => ({ file, text: header, line: lineAt(text, call.index) })),
      ),
    );
}

function readSwitchSpots({ files }) {
  return Object.entries(files)
    .filter(([file]) => file.startsWith('site/') && file.endsWith('.html'))
    .flatMap(([file, text]) =>
      [...text.matchAll(/<(a|button)\b[^>]*\bdata-(?:tab|pieces|surface|count)="[^"]*"[^>]*>([^<]*)<\/\1>/g)].map(match => ({
        file,
        text: match[2].trim(),
        line: lineAt(text, match.index),
      })),
    );
}

function readMenuSpots({ nav }) {
  return nav.flatMap(({ label, items = [] }) => [label, ...items.map(item => item.label)]).map(text => ({ file: 'site/chrome.js', text, line: null }));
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

const SCOPES = {
  text: { read: readTextSpots, place: 'in the text' },
  prose: { read: readProseSpots, place: 'in the prose of a notebook or of the site' },
  title: { read: readTitleSpots, place: 'in the title of a note' },
  heading: { read: readSectionSpots, place: 'as a heading of a notebook', isWhole: true },
  column: { read: readColumnSpots, place: 'as a column of a notebook table', isWhole: true },
  switch: { read: readSwitchSpots, place: 'as the label of a tab or a switch', isWhole: true },
  menu: { read: readMenuSpots, place: 'as a label of the menu', isWhole: true },
  page: { read: readPageSpots, place: 'as the name of a page', isWhole: true },
  id: { read: ({ algorithms }) => algorithms.map(text => ({ file: 'spec/algorithms.json', text, line: null })), place: 'in the id of an algorithm' },
};

function buildPattern(phrase, isWhole) {
  const isPrefix = phrase.endsWith('*');
  const words = phrase
    .replace(/\*$/, '')
    .split(' ')
    .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join(COMMENT_BREAK);

  if (isWhole) {
    return new RegExp(`^${words}$`, 'gi');
  }

  return new RegExp(`(?<![\\p{L}\\p{N}_])${words}${isPrefix ? '' : 's?(?![\\p{L}\\p{N}_])'}`, 'giu');
}

function findPhrases(tree, glossary) {
  const spots = Object.fromEntries(Object.entries(SCOPES).map(([scope, { read }]) => [scope, read(tree)]));
  const findings = new Map();

  for (const { term, phrase, scopes } of listRules(glossary)) {
    for (const scope of scopes) {
      const { place, isWhole } = SCOPES[scope];

      for (const { file, text, line, isPath } of spots[scope]) {
        for (const match of text.matchAll(buildPattern(phrase, isWhole))) {
          const at = line === undefined ? lineAt(text, match.index) : line;
          const finding = {
            term,
            phrase,
            scope,
            file,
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
      [...text.matchAll(/^\| claim \| status \|.*\n\|[-| ]+\n((?:\|.*(?:\n|$))*)/gm)].flatMap(table =>
        table[1]
          .split('\n')
          .filter(Boolean)
          .map(row => row.split(/(?<!\\)\|/)[2]?.trim() ?? '')
          .filter(status => !statuses.some(word => new RegExp(`^${word}(?![A-Za-z])`).test(status)))
          .map(status => `${file} has the claim status "${status}"; ${GLOSSARY} allows ${statuses.join(', ')}.`),
      ),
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

const isAccepted = ({ file, phrase }) => ACCEPTED.some(entry => entry.file === file && entry.phrase === phrase);

module.exports = {
  ACCEPTED,
  GLOSSARY,
  ROOT_DIRECTORY,
  SCOPES,
  checkClaimStatuses,
  checkDecisions,
  findPhrases,
  isAccepted,
  isExcluded,
  listRules,
  readClaimStatuses,
  readTree,
};
