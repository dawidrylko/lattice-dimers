"""The second differences d_q = a_{2q+2} - 2 a_{2q} + a_{2q-2} at equal diagonal weight x = 3/2, up to 2q = 24.

usage: python3 log-convexity/strip26.py [kmax] > log-convexity/out_strip26.txt      (kmax default 26)

a_k = log lambda_k is the growth rate of the free strip of width k (orthogonal edges weight 1, both
diagonals weight x), as in modes.py: float64 power iteration on two rows, started from e0. modes.py stops
at width 22, so its last value is 2q = 20. The levels of the cylinder transfer (levels.py, out_levels.txt)
predict d_q > 0 for every 2q >= 22, with the closest case at 2q = 24. This script computes that case.

The transfer is the one of modes.py, with two buffers used in turn and no other large array. Before a cell
step no edge has reached the last of the k + 2 cells of the state yet, so its bit is 0 and the upper half of
the vector of modes.py is zero. This script leaves that half out. Memory: two vectors of 2^(k+1)
float64, 2 GiB at k = 26; the measured peak is 2.7 GiB, since the freed vectors of the smaller widths still count. The run stops when the estimate of a_k changes by at most
4 ulp in three consecutive iterations. The error quoted for d_q is four times the largest spread of the
last four estimates over the widths used, an indication and not a rigorous bound.
Checks: a_k at x = 1 against the extended-precision values in data/power, and d_q at x = 3/2 against
out_modes.txt up to 2q = 20.
"""
import json, pathlib, re, sys, time
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
CHUNK = 1 << 20
PREDICTED = {22: 1.048e-08, 24: 3.5e-12}


def add_scaled(dst, src, wt):
    if wt == 1:
        dst += src
        return
    axis = 0 if dst.shape[0] >= dst.shape[1] else 1
    n = max(1, CHUNK // dst.shape[1 - axis])
    for i in range(0, dst.shape[axis], n):
        cut = (slice(i, i + n), slice(None)) if axis == 0 else (slice(None), slice(i, i + n))
        dst[cut] += wt * src[cut]


def step(v, u, w, c, x):
    H = 1 << w
    u[:] = 0
    u[:H] += v.reshape(H, 2)[:, 1]
    offs = [(1, 1.0)] if c + 1 < w else []
    if c > 0:
        offs.append((w - 1, x))
    offs.append((w, 1.0))
    if c + 1 < w:
        offs.append((w + 1, x))
    for d, wt in offs:
        if d == w + 1:
            add_scaled(u[H:].reshape(1, H), v[::2].reshape(1, H), wt)
            continue
        B = 1 << (d - 1)
        add_scaled(u[:H].reshape(H // (2 * B), 2, B)[:, 1, :], v.reshape(H // (2 * B), 2, B, 2)[:, 0, :, 0], wt)


def growth(k, x, maxit=400):
    v = np.zeros(1 << (k + 1))
    v[0] = 1.0
    u = np.empty_like(v)
    hist, ok, t = [], 0, time.time()
    for it in range(maxit):
        for c in list(range(k)) * 2:
            step(v, u, k, c, x)
            v, u = u, v
        nrm = v.sum()
        v /= nrm
        hist.append(float(np.log(nrm) / 2))
        print(f'k={k} x={x:g} it={it} a={hist[-1]!r} t={time.time() - t:.0f}s', file=sys.stderr, flush=True)
        if it > 5 and abs(hist[-1] - hist[-2]) <= 4 * np.spacing(hist[-1]):
            ok += 1
            if ok == 3:
                return hist[-1], max(hist[-4:]) - min(hist[-4:]), len(hist)
        else:
            ok = 0
    raise RuntimeError(f'no convergence k={k}')


def main():
    kmax = int(sys.argv[1]) if len(sys.argv) > 1 else 26
    print('x = 1: a_k against data/power (extended precision)')
    for k in (14, 16, 18):
        ref = float(json.load(open(ROOT / 'data' / 'power' / f'power_king_free_w{k}_p-_longdouble.json'))['log_lambda'])
        a, _, _ = growth(k, 1.0)
        assert abs(a - ref) < 2e-14, (k, a, ref)
        print(f'  k = {k}: difference {a - ref:+.1e}')

    x = 1.5
    print(f'\nx = {x:g}: growth rates of the free strips')
    a, spread = {0: 0.0}, {0: 0.0}
    for k in range(2, kmax + 1, 2):
        a[k], spread[k], its = growth(k, x)
        print(f'  a_{k} = {a[k]:.15f}  (spread of the last four estimates {spread[k]:.1e}, {its} iterations)', flush=True)

    text = (ROOT / 'log-convexity' / 'out_modes.txt').read_text()
    line = re.search(r'^x = 1\.5 .*2q = (.*)$', text, re.M).group(1)
    modes = {int(q): float(d) for q, d in re.findall(r'(\d+): ([+-][\d.e+-]+)', line)}
    print('\nsecond differences d_q')
    for m in range(2, kmax, 2):
        d = a[m + 2] - 2 * a[m] + a[m - 2]
        err = 4 * max(spread[m - 2], spread[m], spread[m + 2], float(np.spacing(a[m + 2])))
        note = ''
        if m in modes:
            assert abs(d - modes[m]) <= 1e-3 * abs(modes[m]), (m, d, modes[m])
            note = '  agrees with out_modes.txt'
        elif m in PREDICTED:
            note = f'  predicted {PREDICTED[m]:+.3e} (out_levels.txt)'
        print(f'  2q = {m:2d}: {d:+.4e} (error about {err:.0e}){note}')


if __name__ == '__main__':
    main()
