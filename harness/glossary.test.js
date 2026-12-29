const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { test } = require('node:test');
const { ACCEPTED, DECISIONS, GLOSSARY, ROOT_DIRECTORY, SCOPES, SWITCH_ATTRIBUTES, checkClaimStatuses, checkDecisions, findPhrases, isAccepted, isExcluded, listRules, readTree } = require('./glossary');
const { NOTEBOOK, REJECTED, PASSING } = require('./fixtures/glossaryCases');

const glossary = fs.readFileSync(path.join(ROOT_DIRECTORY, GLOSSARY), 'utf-8');
const rules = listRules(glossary);
const tree = readTree();
const findings = findPhrases(tree, glossary);
const complete = part => ({ files: {}, nav: [], algorithms: [], ...part });
const claims = status => ({ files: { [NOTEBOOK]: `| claim | status | evidence | route |\n| --- | --- | --- | --- |\n| $a \\| b$ | ${status} | c | d |\n` } });

test('every avoid cell of the glossary is enforced, narrowed or left out with a reason', () => {
  assert.deepEqual(checkDecisions(glossary), []);
});

test('a decision made twice, without a reason or on a text that is gone is reported', () => {
  const [{ term, phrase }] = DECISIONS.narrowed;
  const report = (list, entry) => checkDecisions(glossary, { ...DECISIONS, [list]: [...DECISIONS[list], entry] });

  assert.deepEqual(report('leftOut', { term, phrase, reason: 'a' }), [`harness/glossary.js both narrows and leaves out "${phrase}" of "${term}".`]);
  assert.deepEqual(report('unquoted', { term, text: 'gone', reason: 'a' }), [`UNQUOTED of harness/glossary.js lists "gone" of "${term}", which its avoid cell does not have.`]);

  for (const list of Object.keys(DECISIONS)) {
    const [entry, ...rest] = DECISIONS[list];

    assert.match(checkDecisions(glossary, { ...DECISIONS, [list]: [{ ...entry, reason: '' }, ...rest] }).join('\n'), /^harness\/glossary\.js gives no reason for "[^\n]*$/);
  }
});

test(`${Object.keys(tree.files).length} files keep the ${rules.length} phrases the glossary avoids out`, () => {
  for (const [scope, { read }] of Object.entries(SCOPES)) {
    assert.ok(read(tree).length, `The scope ${scope} reads nothing.`);
  }

  for (const attribute of SWITCH_ATTRIBUTES) {
    assert.ok(
      SCOPES.switch.read(tree).some(spot => spot.attribute === attribute),
      `The scope switch reads no label with ${attribute}.`,
    );
  }

  assert.deepEqual(
    findings.filter(finding => !isAccepted(finding)).map(({ message }) => message),
    [],
  );
});

test('every accepted finding still fires', () => {
  assert.deepEqual(
    ACCEPTED.filter(entry => !findings.some(finding => isAccepted(finding, [entry]))),
    [],
  );
});

test('every claim status is one of the words of the glossary', () => {
  assert.deepEqual(checkClaimStatuses(tree, glossary), []);
  assert.ok(Object.values(tree.files).some(text => /^## Claims$/m.test(text)));
  assert.equal(checkClaimStatuses({ files: { [NOTEBOOK]: '## Claims\n\n| Claim | Status |\n| :--- | ---: |\n| a | verified |\n' } }, glossary).length, 1);
  assert.equal(checkClaimStatuses({ files: { [NOTEBOOK]: '## Claims\n\n| statement | status |\n| --- | --- |\n| a | open |\n' } }, glossary).length, 1);
  assert.equal(
    checkClaimStatuses({ files: { [NOTEBOOK]: '## Claims\n\n| statement | status |\n| --- | --- |\n| a | b |\n\n## More\n\n| claim | status |\n| --- | --- |\n| a | open |\n' } }, glossary).length,
    1,
  );
  assert.deepEqual(checkClaimStatuses({ files: { [NOTEBOOK]: '```md\n## Claims\n```\n' } }, glossary), []);

  for (const status of ['observed', 'verified', 'conjectured', 'checkedly', '']) {
    assert.equal(checkClaimStatuses(claims(status), glossary).length, 1, `The status "${status}" passes.`);
  }

  for (const status of ['checked', 'proved in Lean (for even h)', 'cited [1]']) {
    assert.deepEqual(checkClaimStatuses(claims(status), glossary), []);
  }
});

test('every rule rejects a fixture in each place it looks', () => {
  const missing = rules.flatMap(({ term, phrase, scopes }) => {
    const fired = REJECTED.filter(entry => entry.term === term && entry.phrase === phrase)
      .flatMap(entry => findPhrases(complete(entry.tree), glossary))
      .filter(finding => finding.term === term && finding.phrase === phrase)
      .map(({ scope }) => scope);

    return scopes.filter(scope => !fired.includes(scope)).map(scope => `"${phrase}" of "${term}" has no fixture that fails ${SCOPES[scope].place}.`);
  });

  assert.deepEqual(missing, []);

  for (const { term, phrase, tree: part } of REJECTED) {
    assert.ok(
      findPhrases(complete(part), glossary).some(finding => finding.term === term && finding.phrase === phrase),
      `The fixture of "${phrase}" of "${term}" passes.`,
    );
  }
});

test('an accepted finding covers only its own line', () => {
  for (const { file, phrase, match } of ACCEPTED) {
    const accepted = findPhrases(complete({ files: { [file]: `${match}\nA second ${phrase}.` } }), glossary).filter(finding => finding.phrase === phrase);

    assert.deepEqual(accepted.map(finding => isAccepted(finding)), [true, false]);
  }
});

test('the texts that use an avoided phrase rightly pass', () => {
  for (const { name, tree: part } of PASSING) {
    assert.deepEqual(findPhrases(complete(part), glossary), [], name);
  }
});

test('the OEIS texts and the recorded outputs are not read, the papers and the scripts are', () => {
  for (const file of ['oeis/A401673/A401673.txt', 'research/king-entropy/out/out_cw.txt', 'research/king-entropy/rerun/2026-10/out/out_cw.txt', GLOSSARY]) {
    assert.ok(isExcluded(file), `${file} is read.`);
  }

  for (const file of ['oeis/A401673/README.md', 'research/king-entropy/rerun/2026-10/COMPARISON.md', 'research/king-entropy/paper/king-entropy.tex', 'js/core/modular.js', 'site/template.html', 'oeis/editorRules.js', 'harness/fixtures/oeis-draft-A402163.html']) {
    assert.ok(file in tree.files, `${file} is not read.`);
  }
});

test('a phrase added to the glossary is enforced everywhere, and a cell the check cannot read is reported', () => {
  const row = avoid => `${glossary.trimEnd()}\n| new term | meaning | place | ${avoid} |\n`;
  const added = row('"odd phrase"');

  assert.deepEqual(checkDecisions(added), []);
  assert.deepEqual(
    findPhrases(complete({ files: { 'README.md': 'One\nodd phrase.' } }), added).map(({ message }) => message),
    [`README.md:2 has "odd phrase" in the text; ${GLOSSARY} avoids it in the row "new term".`],
  );
  assert.equal(checkDecisions(row('odd phrase')).length, 1);
  assert.equal(checkDecisions(row('"odd phrase", another')).length, 1);
  assert.equal(checkDecisions(glossary.replace('"Straight" as the name', 'the name')).length, 2);
});
