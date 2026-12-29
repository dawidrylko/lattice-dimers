# Zenodo metadata and the solver release

The repository has two release lines, and one Zenodo toggle that covers the GitHub releases of both. By the code of the [GitHub integration](https://github.com/inveniosoftware/invenio-rdm-records/blob/2f177652cb19231af8713a0d748a356618f4be88/invenio_rdm_records/services/vcs/release.py), each later release made while the toggle is on becomes a new version under the concept DOI of the first one, 10.5281/zenodo.23686292. This is expected and not observed: on 29 December 2026 `king-entropy-v1.0.0` was the only archived release, and no solver release had gone through the integration. Zenodo [reads the metadata](https://github.com/zenodo/zenodo-rdm/blob/804e913611893182c12ec591af20ec037bdc5479/site/zenodo_rdm/vcs/release.py) from the root [`.zenodo.json`](../../.zenodo.json) of the released tag, under that name only; [`CITATION.cff`](../../CITATION.cff) counts only when a tag has no such file. A wrong file therefore archives a release under the other line's title.

| release line | tags | metadata | instructions |
| --- | --- | --- | --- |
| solvers | `v1.2.0` and later | [`zenodo.json`](zenodo.json) in this directory | this page |
| king-entropy | `king-entropy-v*` | [`research/king-entropy/release/zenodo.json`](../../research/king-entropy/release/zenodo.json) | [`ZENODO.md`](../../research/king-entropy/release/ZENODO.md) |

The root file is a copy of the metadata of one line. Before a tag, that line must be the one being released. Edit the file of the line, never the root file. A change to the file that the root copies is copied over the root in the same commit; the file of the other line is copied when its release is prepared. The two lines can be released in either order.

[`harness/metadata.test.js`](../../harness/metadata.test.js) fails when the root file differs from both files, when a file has the title or the tag of the other line, and when the solver metadata is in the root while the manifests have another version than its tag. It also fails when the creators, their ORCID iDs or the license of either file differ from [`CITATION.cff`](../../CITATION.cff), so a change to them goes into all of these files. With `RELEASE_TAG` set it fails too unless the root file is the one for that tag and links it, so run it with the tag before every tag. Without `RELEASE_TAG` it cannot know which line comes next.

The workflow [`release-metadata.yml`](../../.github/workflows/release-metadata.yml) runs the same test on every pushed tag `v*` or `king-entropy-v*`, with `RELEASE_TAG` set to that tag. Zenodo archives a GitHub release and not a tag, so the instructions of both lines wait for the green run between the tag and the release. The workflow cannot stop a release that is made without waiting, for example in the GitHub interface, which can also create the tag together with the release, and it does not run for a tag of another form.

## Releasing the solvers

The commands name `v1.2.0`; a later release replaces the number everywhere, in `zenodo.json` too, and gives `--notes-start-tag` the solver release before it.

1. On a `d/*` branch set the version in [`rust/Cargo.toml`](../../rust/Cargo.toml), [`python/pyproject.toml`](../../python/pyproject.toml) and [`js/package.json`](../../js/package.json), and let `cargo build --release` in `rust/` update `Cargo.lock`.
2. Read the title, the description and the keywords of `zenodo.json` against the [README](../../README.md), the [solvers table](../../js/README.md) and the [glossary](../glossary.md), and set the tag in its `related_identifiers`.
3. Copy it to the root and check it:
   ```bash
   cp docs/release/zenodo.json .zenodo.json
   RELEASE_TAG=v1.2.0 node --test harness/metadata.test.js
   ```
4. Merge the branch.
5. Check out the merge commit, `<SHA>` in full, then check and tag it. The `&&` stop the tag when the working tree is not that commit or the check fails. The last command lists the run of `release-metadata.yml` for the tag, `<RUN>`; repeat it until the run is there:
   ```bash
   git diff --quiet <SHA> &&
   RELEASE_TAG=v1.2.0 node --test harness/metadata.test.js &&
   git tag -a v1.2.0 <SHA> -m "v1.2.0" &&
   git push origin v1.2.0 &&
   gh run list --repo dawidrylko/lattice-dimers --workflow release-metadata.yml --branch v1.2.0 --commit <SHA>
   ```
   Release the tag only through the wait for that run, which stops when the run fails:
   ```bash
   gh run watch <RUN> --repo dawidrylko/lattice-dimers --exit-status &&
   gh release create v1.2.0 --repo dawidrylko/lattice-dimers --verify-tag --latest --title "v1.2.0" --generate-notes --notes-start-tag v1.1.0
   ```
   If the log of a failed run shows that the test did not run, for example after a failed download or a runner error, start it again with `gh run rerun <RUN> --repo dawidrylko/lattice-dimers` and repeat the wait. If the test failed, make no release: delete the tag here and on GitHub, correct the metadata on a branch and start again at step 3.
6. Wait for the Zenodo record and check its title, creator, license, keywords, version and the link to the tag. A mistake in them is corrected by editing the metadata of the record on Zenodo and in `zenodo.json`; it needs no new tag. The record of `king-entropy-v1.0.0` got its ORCID iD that way on 27 October 2026, without a new version. The papers and the README cite the version DOI of the king-entropy archive, which the new version does not change.
