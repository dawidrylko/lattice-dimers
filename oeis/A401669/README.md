# A401669

[OEIS A401669](https://oeis.org/A401669): decimal expansion of the entropy per site $s$ of the dimer coverings of the king's graph.

## Contribution

- The new entry, submitted 1 November 2026.

## Status

Approved 16 November 2026, revision #8.

## Files

| file | content |
| --- | --- |
| [A401669.txt](A401669.txt) | the full entry text as published |

## Claims

The table lists each mathematical statement of this entry and of this README with its [claim status](../../docs/glossary.md), the evidence for it and the route to a stronger status.

| claim | status | evidence | route |
| --- | --- | --- | --- |
| $0.545343749727 \le s \le 0.582767477484$. | certified | Theorem 4.1 of [`research/king-entropy`](../../research/king-entropy/README.md#claims), resting on the transfer identity | Lean: the transfer identity and the strip inequalities |
| $s = 0.5655119110413253 \pm 6 \cdot 10^{-16}$, which gives the 14 digits of the data. | estimated | extrapolation of odd cylinders to w = 25 with a heuristic error budget; the entry itself calls it non-rigorous | stays open: no route to rigorous digits beyond the bounds |
| For hw even, the h × w king board has a Pfaffian orientation if and only if $\min(h, w) \le 2$. | proved in writing | Theorem 2.1 of the paper, [`research/king-entropy`](../../research/king-entropy/README.md#claims) | Lean: the GF(2) system of B(3, 4) |
| $s = \lim \log \mathrm{A239264}(h, w)/(hw) = \lim \log \mathrm{A239273}(n)/(4n^2) = \lim \log\lambda_w / w$. | proved in writing | paper §2.1 | none |

## Notes

The entry has no b-file and no PARI program. Its 14 digits are all that the error bar $\pm 6 \cdot 10^{-16}$ supports, and they come from the transfer-matrix scripts in [`research/king-entropy`](../../research/king-entropy), which also hold the paper.

On 9 November 2026 an editor set the draft back to editing (revision #5): the editor is not yet convinced that the constant needs an entry of its own and suggested giving it only in A239264, and asked for comments that stay true if more digits are added, such as "(Ryłko (2026))" in place of "(proved in the Zenodo preprint)".

On 11 November 2026 the comments were rewritten that way and the draft was proposed again (revision #7), with a reply that A401670 already uses the constant in its asymptotic formula. The editors approved that text unchanged on 16 November 2026 (revision #8).
