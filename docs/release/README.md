# Zenodo metadata and the solver release

The repository has two release lines, and Zenodo archives every GitHub release of both as a new version under one concept DOI, 10.5281/zenodo.23686292. It reads the metadata from the root [`.zenodo.json`](../../.zenodo.json) of the released tag, under that name only; [`CITATION.cff`](../../CITATION.cff) counts only when a tag has no such file. A wrong file therefore archives a release under the other line's title.

| release line | tags | metadata | instructions |
| --- | --- | --- | --- |
| solvers | `v1.2.0` and later | [`zenodo.json`](zenodo.json) in this directory | this page |
| king-entropy | `king-entropy-v*` | [`research/king-entropy/release/zenodo.json`](../../research/king-entropy/release/zenodo.json) | [`ZENODO.md`](../../research/king-entropy/release/ZENODO.md) |

The root file is a copy of the metadata of the line that is released next, now king-entropy. Edit the file of the line, never the root file, and copy it over the root file as a step of the release. The two lines can be released in either order.

[`harness/metadata.test.js`](../../harness/metadata.test.js) fails when the root file differs from both files, when a file has the title or the tag of the other line, and when the solver metadata is in the root while the manifests have another version than its tag. With `RELEASE_TAG` set it also fails unless the root file is the one for that tag and links it, so run it so before every tag. Without `RELEASE_TAG` it cannot know which line comes next.

## Releasing the solvers

The commands name `v1.2.0`; a later release replaces the number everywhere, in `zenodo.json` too.

1. On a `d/*` branch set the version in [`rust/Cargo.toml`](../../rust/Cargo.toml), [`python/pyproject.toml`](../../python/pyproject.toml) and [`js/package.json`](../../js/package.json), and let `cargo build --release` in `rust/` update `Cargo.lock`.
2. Read the title, the description and the keywords of `zenodo.json` against the [README](../../README.md), the [solvers table](../../js/README.md) and the [glossary](../glossary.md), and set the tag in its `related_identifiers`.
3. Copy it to the root and check it:
   ```bash
   cp docs/release/zenodo.json .zenodo.json
   RELEASE_TAG=v1.2.0 node --test harness/metadata.test.js
   ```
4. Merge the branch. Zenodo reads the file from the tag, so a mistake found later needs a new tag.
5. On the merge commit `<SHA>`, checked out, run the check of step 3 again, then tag and release it:
   ```bash
   RELEASE_TAG=v1.2.0 node --test harness/metadata.test.js
   git tag -a v1.2.0 <SHA> -m "v1.2.0"
   git push origin v1.2.0
   gh release create v1.2.0 --repo dawidrylko/lattice-dimers --verify-tag --latest --title "v1.2.0" --generate-notes --notes-start-tag v1.1.0
   ```
6. Wait for the Zenodo record and check its title, creator, license, keywords, version and the link to the tag. The papers and the README cite the version DOI of the king-entropy archive, which the new version does not change.
