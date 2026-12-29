const assert = require('node:assert/strict');
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { test } = require('node:test');
const { DEFAULT_BOARD } = require('../site/defaultBoard');
const { testCasesOf } = require('../js/core/cases');

const ROOT_DIRECTORY = path.join(__dirname, '..');
const NAME = 'Lattice Dimers';
const ZENODO_FILE = '.zenodo.json';
const RELEASE_LINES = [
  { name: 'solvers', file: 'docs/release/zenodo.json', title: `${NAME}: `, tag: /^v\d+\.\d+\.\d+$/ },
  { name: 'king-entropy', file: 'research/king-entropy/release/zenodo.json', title: "The dimer entropy of the king's graph: ", tag: /^king-entropy-v\d+\.\d+\.\d+$/ },
];

function read(file) {
  return fs.readFileSync(path.join(ROOT_DIRECTORY, file), 'utf-8');
}

function readCitation() {
  const lines = read('CITATION.cff').split('\n');
  const title = (lines.find(line => line.startsWith('title: ')) ?? '').slice('title: '.length).replace(/^"|"$/g, '');
  const block = key => {
    const start = lines.findIndex(line => line.startsWith(`${key}:`));
    const end = lines.findIndex((line, index) => index > start && /^\S/.test(line));

    return start === -1 ? [] : lines.slice(start + 1, end === -1 ? lines.length : end);
  };
  const abstract = block('abstract')
    .map(line => line.trim())
    .join(' ');
  const keywords = block('keywords').map(line => line.replace(/^\s*- /, '').replace(/^"|"$/g, ''));

  const authors = block('authors')
    .join('\n')
    .split(/^ {2}- /m)
    .slice(1)
    .map(author => {
      const field = key => (author.match(new RegExp(`^ *${key}: (.*)$`, 'm')) ?? [])[1];

      return { name: `${field('family-names')}, ${field('given-names')}`, orcid: field('orcid')?.replace('https://orcid.org/', '') };
    });
  const license = (lines.find(line => line.startsWith('license: ')) ?? '').slice('license: '.length);

  return { title, abstract, keywords, authors, license };
}

function readReadmeAbstract() {
  const lines = read('README.md').split('\n');
  const badges = lines.findLastIndex(line => line.startsWith('[!['));

  return lines.slice(badges + 1).find(line => line.trim() !== '') ?? '';
}

function listEntries() {
  return fs
    .readdirSync(path.join(ROOT_DIRECTORY, 'oeis'))
    .filter(name => /^A\d{6}$/.test(name))
    .sort();
}

function checkCitation() {
  const { title, abstract } = readCitation();
  const heading = read('README.md').split('\n')[0];
  const errors = [];

  if (!heading.startsWith('# ') || !heading.endsWith(NAME)) {
    errors.push(`The heading of README.md must end with ${NAME}.`);
  }

  if (!title.startsWith(`${NAME}: `)) {
    errors.push(`The title of CITATION.cff must start with "${NAME}: ", the name in README.md.`);
  }

  if (abstract !== readReadmeAbstract()) {
    errors.push('The abstract of CITATION.cff must be the first paragraph of README.md.');
  }

  return errors;
}

function checkPackage() {
  const subtitle = readCitation().title.slice(`${NAME}: `.length);
  const expected = `${subtitle.charAt(0).toUpperCase()}${subtitle.slice(1)}: `;
  const { description } = JSON.parse(read('js/package.json'));

  return description.startsWith(expected) ? [] : [`The description in js/package.json must start with "${expected}", the title of CITATION.cff.`];
}

function checkPrivate() {
  return JSON.parse(read('js/package.json')).private === true ? [] : ['js/package.json must stay private, so pnpm publish cannot release it to npm.'];
}

function checkKeywords() {
  const entries = listEntries();
  const citation = readCitation()
    .keywords.filter(keyword => /^OEIS A\d{6}$/.test(keyword))
    .map(keyword => keyword.slice('OEIS '.length));
  const packageKeywords = JSON.parse(read('js/package.json'))
    .keywords.filter(keyword => /^a\d{6}$/.test(keyword))
    .map(keyword => keyword.toUpperCase());
  const listedIn = (file, pattern) => ((read(file).match(pattern) ?? [])[1] ?? '').match(/OEIS A\d{6}/g)?.map(keyword => keyword.slice('OEIS '.length)) ?? [];
  const errors = [];

  for (const [file, listed] of [
    ['CITATION.cff', citation],
    ['js/package.json', packageKeywords],
    [
      'docs/release/zenodo.json',
      JSON.parse(read('docs/release/zenodo.json'))
        .keywords.filter(keyword => /^OEIS A\d{6}$/.test(keyword))
        .map(keyword => keyword.slice('OEIS '.length)),
    ],
    ['the meta tag of site/template.html', listedIn('site/template.html', /<meta name="keywords" content="([^"]*)">/)],
    ['the JSON-LD of site/build.js', listedIn('site/build.js', /keywords: "([^"]*)"/)],
  ]) {
    if ([...listed].sort().join(',') !== entries.join(',')) {
      errors.push(`The OEIS keywords of ${file} are ${listed.join(', ')}, the entries in oeis/ are ${entries.join(', ')}.`);
    }
  }

  return errors;
}

function checkSiteMenu() {
  const { listNotes } = require('../site/notes');
  const { NAV, renderHeader } = require('../site/chrome');
  const notes = listNotes();
  const slugs = notes.map(({ slug }) => slug);
  const listed = NAV.flatMap(entry => entry.items || [entry]).map(({ slug }) => slug);
  const errors = [];

  notes.forEach(({ file, slug }) => {
    if (slug !== file.replace(/\d+-/g, '').replace(/\.md$/, '')) {
      errors.push(`notes/${file} is published as ${slug}.html`);
    }
  });

  const name = text => text.toLowerCase().replace(/\s+/g, '-');

  NAV.forEach(entry =>
    (entry.items || [entry]).forEach(({ slug, label, heading }) => {
      const expected = [entry.items && name(entry.label), name(heading ? `${label} ${heading}` : label)].filter(Boolean).join('/');

      if (slug !== expected) {
        errors.push(`the menu entry ${label} opens ${slug}.html instead of ${expected}.html`);
      }
    }),
  );

  if ([...slugs].sort().join() !== [...listed].sort().join()) {
    errors.push(`the notes are ${slugs.join(', ')} and the menu lists ${listed.join(', ')}`);
  }

  [notes.slice(1), [...notes, { file: 'dominoes/09-strip.md', slug: 'dominoes/strip' }]].forEach(wrong => {
    try {
      renderHeader({ root: '', current: 'home', notes: wrong });
      errors.push(`the header accepts the notes ${wrong.map(({ slug }) => slug).join(', ')}`);
    } catch (error) {
      if (!/the site navigation misses/.test(error.message)) {
        errors.push(`the header fails on the notes ${wrong.map(({ slug }) => slug).join(', ')} with ${error.message}`);
      }
    }
  });

  return errors;
}

function checkOeisLinks() {
  const { listNotes } = require('../site/notes');
  const { NOTE_REDIRECTS, resolveRedirect } = require('../site/chrome');
  const slugs = listNotes().map(({ slug }) => slug);
  const errors = [];

  listEntries().forEach(entry => {
    fs.readdirSync(path.join(ROOT_DIRECTORY, 'oeis', entry))
      .filter(file => file.endsWith('.txt'))
      .forEach(file => {
        for (const [, slug] of read(`oeis/${entry}/${file}`).matchAll(/lattice-dimers\/notes\/([a-z0-9/-]+)\.html/g)) {
          const redirect = NOTE_REDIRECTS[slug];

          if (!slugs.includes(slug) && !(redirect && slugs.includes(redirect.to))) {
            errors.push(`oeis/${entry}/${file} links notes/${slug}.html, which is neither a note nor a redirect to one`);
          }
        }
      });
  });

  Object.entries(NOTE_REDIRECTS).forEach(([from, { sections = {} }]) => {
    Object.keys(sections).forEach(id => {
      const target = resolveRedirect(from, id).split('.html')[0];

      if (!slugs.includes(target)) {
        errors.push(`notes/${from}.html#${id} redirects to ${target}.html, which is no note`);
      }
    });
  });

  return errors;
}

function checkReadmeBoard() {
  const { rowCount, colCount } = DEFAULT_BOARD;
  const readme = read('README.md');
  const showcase = readme.slice(readme.indexOf('<table>'), readme.indexOf('## Results'));
  const quickStarts = ['rust/README.md', 'python/README.md', 'js/README.md'].map(file => {
    const [, section = ''] = read(file).split(/^## Quick start$/m);

    return [file, section.split(/^## /m)[0]];
  });
  const quickStart = quickStarts.map(([, section]) => section).join('\n');
  const sheets = read('js/README.md')
    .split('\n')
    .filter(line => line.includes('.github/assets/gallery-'))
    .join('\n');
  const pairs = (text, pattern) => [...text.matchAll(pattern)].map(([, rows, cols]) => [rows, cols]);
  const boards = pairs(showcase, /(\d+) ?× ?(\d+)/g);
  const prose = pairs(quickStart, /(\d+) × (\d+)/g);
  const commands = pairs(quickStart, /-r (\d+) -c (\d+)/g);
  const drawn = pairs(sheets, /(\d+) ?× ?(\d+)/g);
  const stray = [...boards, ...prose, ...commands, ...drawn].filter(([rows, cols]) => Number(rows) !== rowCount || Number(cols) !== colCount);
  const errors = [...new Set(stray.map(([rows, cols]) => `The README files show the ${rows} × ${cols} board; the gallery opens on ${rowCount} × ${colCount}.`))];
  const { expectedResult } = testCasesOf('domicule-rectangle-bigint').find(testCase => testCase.rowCount === rowCount && testCase.colCount === colCount);

  if (!boards.length || !prose.length || !commands.length || !drawn.length) {
    errors.push('The README files must show the showcase, the quick start and the gallery sheets on a board.');
  }

  for (const [file, section] of quickStarts) {
    if (!section.includes(expectedResult) || !/-r \d+ -c \d+/.test(section)) {
      errors.push(`The quick start of ${file} must run that board and print its count, ${expectedResult}.`);
    }
  }

  return errors;
}

function checkReadmeSolvers() {
  const { languages, algorithms } = JSON.parse(read('spec/algorithms.json'));
  const expected = Object.keys(languages);
  const header = `| solver | Rust | Python | JS |`;
  const lines = read('README.md').split('\n');
  const start = lines.indexOf(header);

  if (start === -1 || expected.join() !== 'rs,py,js') {
    return [`README.md must have the table ${header}, with the languages of spec/algorithms.json.`];
  }

  if (lines[start + 1] !== '| --- | --- | --- | --- |') {
    return [`The solvers table of README.md must have the separator line under its header.`];
  }

  const end = lines.findIndex((line, index) => index > start && !line.startsWith('|'));
  const rows = lines.slice(start + 2, end === -1 ? lines.length : end);
  const listed = rows.map(row => row.split('|').map(cell => cell.trim()).slice(1, -1));
  const names = listed.map(([name]) => name.replaceAll('`', ''));
  const errors = [
    ...listed.filter(([name, ...cells]) => !/^`[^`]+`$/.test(name) || cells.length !== expected.length).map(([name]) => `The solvers table of README.md has a malformed row for ${name}.`),
    ...names.filter((name, index) => names.indexOf(name) !== index).map(name => `The solvers table of README.md lists ${name} twice.`),
    ...Object.keys(algorithms).filter(name => !names.includes(name)).map(name => `The solvers table of README.md does not list ${name}.`),
    ...names.filter(name => !Object.hasOwn(algorithms, name)).map(name => `The solvers table of README.md lists ${name}, which spec/algorithms.json does not.`),
  ];

  for (const [name, ...cells] of listed) {
    const entry = algorithms[name.replaceAll('`', '')] ?? {};

    expected.forEach((language, index) => {
      const cell = entry[language] ? `[✅](${entry[language]})` : '-';

      if (Object.keys(entry).length && cells[index] !== cell) {
        errors.push(`The solvers table of README.md has ${cells[index]} for ${name} in ${language} instead of ${cell}.`);
      }
    });
  }

  return errors;
}

function listTrackedFiles() {
  const { stdout, stderr, status, error } = spawnSync('git', ['ls-files'], { cwd: ROOT_DIRECTORY, encoding: 'utf-8' });

  if (error || status !== 0) {
    throw error || new Error(`git ls-files failed: ${stderr.trim()}`);
  }

  return stdout.split('\n').filter(Boolean);
}

function readLicensePaths() {
  const [, section = ''] = read('README.md').split(/^## License$/m);
  const text = section.split(/^## /m)[0];
  const markers = { 'CC BY 4.0': 'CC BY 4.0 covers', 'CC BY-SA 4.0': 'The entry texts', MIT: 'Everything else is MIT' };
  const starts = Object.values(markers).map(marker => text.indexOf(marker));
  const pathsOf = start => (text.slice(start, Math.min(...starts.filter(other => other > start), text.length)).match(/`[^`\s]*\/[^`\s]*`/g) ?? []).map(token => token.slice(1, -1));

  if (starts.includes(-1)) {
    throw new Error(`The License section of README.md must contain ${Object.values(markers).map(marker => JSON.stringify(marker)).join(', ')}.`);
  }

  return Object.fromEntries(Object.keys(markers).map((license, index) => [license, pathsOf(starts[index])]));
}

function matchesPath(file, pattern) {
  const source = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^/]*');

  return new RegExp(`^${source}${pattern.endsWith('/') ? '' : '$'}`).test(file);
}

function checkLicenses() {
  const files = listTrackedFiles();
  const paths = readLicensePaths();
  const listed = (license, file) => paths[license].some(pattern => matchesPath(file, pattern));
  const licenseOf = file => (listed('MIT', file) && /\.(sh|py|js|c|gp)$/.test(file) ? 'MIT' : ['CC BY-SA 4.0', 'CC BY 4.0'].find(license => listed(license, file)) ?? 'MIT');
  const isCode = file => /\.(sh|py|js|c|gp)$/.test(file);
  const isData = file => /^research\/.*\/(data|out|logs)\//.test(file) || /^research\/.*\/(out|time|log)_[^/]*\.txt$/.test(file);
  const isOeisText = file => /^oeis\/A\d{6}\/A\d{6}\.txt$/.test(file);

  return [
    ...Object.entries(paths).flatMap(([license, patterns]) =>
      patterns.filter(pattern => !files.some(file => matchesPath(file, pattern))).map(pattern => `The ${license} path ${pattern} in the License section of README.md matches no tracked file.`)
    ),
    ...files.filter(isData).filter(file => licenseOf(file) !== 'CC BY 4.0').map(file => `${file} is data, but the License section of README.md gives it ${licenseOf(file)}.`),
    ...files.filter(isCode).filter(file => licenseOf(file) !== 'MIT').map(file => `${file} is a program, but the License section of README.md gives it ${licenseOf(file)}.`),
    ...files.filter(isOeisText).filter(file => licenseOf(file) !== 'CC BY-SA 4.0').map(file => `${file} is OEIS content, but the License section of README.md gives it ${licenseOf(file)}.`),
  ];
}

function readZenodo() {
  const version = (file, pattern) => (read(file).match(pattern) ?? [])[1];

  return {
    root: read(ZENODO_FILE),
    contents: Object.fromEntries(RELEASE_LINES.map(({ name, file }) => [name, read(file)])),
    versions: {
      'rust/Cargo.toml': version('rust/Cargo.toml', /^version = "([^"]*)"$/m),
      'python/pyproject.toml': version('python/pyproject.toml', /^version = "([^"]*)"$/m),
      'js/package.json': JSON.parse(read('js/package.json')).version,
    },
  };
}

function linkedTags(content) {
  const prefix = 'https://github.com/dawidrylko/lattice-dimers/tree/';

  return (JSON.parse(content).related_identifiers ?? []).filter(({ identifier }) => identifier.startsWith(prefix)).map(({ identifier }) => identifier.slice(prefix.length));
}

function checkZenodo({ root, contents, versions }, releaseTag) {
  const errors = [];

  for (const { name, file, title, tag } of RELEASE_LINES) {
    const tags = linkedTags(contents[name]);

    if (!JSON.parse(contents[name]).title.startsWith(title)) {
      errors.push(`The title of ${file} must start with "${title}", the title of the ${name} releases.`);
    }

    if (tags.length !== 1 || !tag.test(tags[0])) {
      errors.push(`${file} must link the tree of one ${name} tag, not of ${tags.join(', ') || 'none'}.`);
    }
  }

  const active = RELEASE_LINES.find(({ name }) => contents[name] === root);

  if (!active) {
    return [...errors, `${ZENODO_FILE} must be a copy of ${RELEASE_LINES.map(({ file }) => file).join(' or ')}.`];
  }

  const [linked] = linkedTags(root);

  if (active.name === 'solvers') {
    for (const [file, version] of Object.entries(versions)) {
      if (`v${version}` !== linked) {
        errors.push(`${ZENODO_FILE} describes the solver release ${linked}, but the version in ${file} is ${version}.`);
      }
    }
  }

  if (releaseTag !== undefined) {
    const expected = RELEASE_LINES.find(({ tag }) => tag.test(releaseTag));

    if (!expected) {
      errors.push(`RELEASE_TAG is "${releaseTag}", which is no tag of the ${RELEASE_LINES.map(({ name }) => name).join(' or ')} releases.`);
    } else if (active !== expected) {
      errors.push(`${ZENODO_FILE} holds the ${active.name} metadata; copy ${expected.file} over it before the tag ${releaseTag}.`);
    } else if (linked !== releaseTag) {
      errors.push(`${ZENODO_FILE} links the tag ${linked}, not ${releaseTag}.`);
    }
  }

  return errors;
}

function checkZenodoCredits(contents, { authors, license }) {
  return RELEASE_LINES.flatMap(({ name, file }) => {
    const metadata = JSON.parse(contents[name]);
    const creators = metadata.creators ?? [];

    return [
      ['names of the creators', creators.map(creator => creator.name).join('; '), authors.map(author => author.name).join('; ')],
      ['ORCID iDs of the creators', creators.map(creator => creator.orcid).join('; '), authors.map(author => author.orcid).join('; ')],
      ['license', metadata.license, license],
    ]
      .filter(([, actual, expected]) => !expected || actual !== expected)
      .map(([field, actual, expected]) => `The ${field} in ${file}: ${actual}; in CITATION.cff: ${expected}.`);
  });
}

function runCheck(name, check) {
  test(name, () => {
    assert.deepEqual(check(), []);
  });
}

runCheck('the solvers table of README.md against spec/algorithms.json', checkReadmeSolvers);
runCheck('the title and abstract of CITATION.cff against README.md', checkCitation);
runCheck('the board of the README examples against the gallery default', checkReadmeBoard);
runCheck('the description of js/package.json against CITATION.cff', checkPackage);
runCheck('that js/package.json is private', checkPrivate);
runCheck('the OEIS keywords against oeis/', checkKeywords);
runCheck('the notes against the site menu', checkSiteMenu);
runCheck('the links of oeis/ to the notes and the redirects', checkOeisLinks);
runCheck('the License section of README.md against the tracked files', checkLicenses);
runCheck('the Zenodo metadata of the two release lines and of RELEASE_TAG', () => checkZenodo(readZenodo(), process.env.RELEASE_TAG));

test('the Zenodo check accepts each release with its own metadata and refuses the other', () => {
  const contents = readZenodo().contents;
  const { solvers, 'king-entropy': kingEntropy } = contents;
  const [solverTag] = linkedTags(solvers);
  const [kingEntropyTag] = linkedTags(kingEntropy);
  const versionsOf = version => ({ 'rust/Cargo.toml': version, 'python/pyproject.toml': version, 'js/package.json': version });
  const released = versionsOf(solverTag.slice(1));
  const older = versionsOf('0.0.0');
  const cases = [
    [{ root: solvers, contents, versions: released }, solverTag, []],
    [{ root: kingEntropy, contents, versions: older }, kingEntropyTag, []],
    [{ root: kingEntropy, contents, versions: released }, kingEntropyTag, []],
    [{ root: kingEntropy, contents, versions: released }, solverTag, [/holds the king-entropy metadata; copy docs\/release\/zenodo\.json/]],
    [{ root: solvers, contents, versions: released }, kingEntropyTag, [/holds the solvers metadata; copy research\/king-entropy\/release\/zenodo\.json/]],
    [{ root: solvers, contents, versions: older }, undefined, Array(3).fill(/but the version in .* is 0\.0\.0/)],
    [{ root: solvers, contents, versions: { ...released, 'js/package.json': '0.0.0' } }, undefined, [/but the version in js\/package\.json is 0\.0\.0/]],
    [{ root: kingEntropy, contents, versions: older }, 'king-entropy-v99.0.0', [/links the tag king-entropy-v.*, not king-entropy-v99\.0\.0/]],
    [{ root: kingEntropy, contents, versions: older }, '', [/RELEASE_TAG is ""/]],
    [{ root: kingEntropy, contents, versions: older }, 'v1.2', [/RELEASE_TAG is "v1\.2"/]],
    [{ root: `${kingEntropy} `, contents, versions: older }, undefined, [/must be a copy of/]],
    [
      { root: kingEntropy, contents: { solvers: kingEntropy, 'king-entropy': solvers }, versions: older },
      undefined,
      [/title of docs/, /docs.* must link the tree of one solvers tag/, /title of research/, /research.* must link the tree of one king-entropy tag/, ...Array(3).fill(/but the version/)],
    ],
  ];

  for (const [state, releaseTag, expected] of cases) {
    const errors = checkZenodo(state, releaseTag);

    assert.equal(errors.length, expected.length, errors.join('\n') || `No error for ${releaseTag}.`);
    expected.forEach((pattern, index) => assert.match(errors[index], pattern));
  }
});

runCheck('the creators and license of the Zenodo metadata against CITATION.cff', () => checkZenodoCredits(readZenodo().contents, readCitation()));

test('the credits check names each field of each release line that differs from CITATION.cff', () => {
  const { contents } = readZenodo();
  const citation = readCitation();

  for (const { name, file } of RELEASE_LINES) {
    const metadata = JSON.parse(contents[name]);
    const [creator] = metadata.creators;
    const cases = [
      [{ creators: [{ ...creator, name: 'Other, Name' }] }, 'names of the creators'],
      [{ creators: [{ ...creator, orcid: '0000-0000-0000-0000' }] }, 'ORCID iDs of the creators'],
      [{ creators: [{ name: creator.name }] }, 'ORCID iDs of the creators'],
      [{ license: 'CC-BY-4.0' }, 'license'],
    ];

    for (const [change, field] of cases) {
      const errors = checkZenodoCredits({ ...contents, [name]: JSON.stringify({ ...metadata, ...change }) }, citation);

      assert.equal(errors.length, 1, errors.join('\n') || `No error for the ${field} of ${file}.`);
      assert.ok(errors[0].startsWith(`The ${field} in ${file}: `), errors[0]);
    }
  }

  const bare = Object.fromEntries(RELEASE_LINES.map(({ name }) => [name, JSON.stringify({ creators: [], license: '' })]));

  assert.equal(checkZenodoCredits(bare, { authors: [], license: '' }).length, 3 * RELEASE_LINES.length);
});
