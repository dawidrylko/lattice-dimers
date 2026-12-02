\\ Tilings of an h X w board of the triangular lattice by the number of diagonal pieces (OEIS A403080): P(h, w) is a
\\ polynomial in x, whose coefficient of x^k counts the tilings with k pieces joining a cell to its down-right neighbour.
\\ The dynamic programming of A401673.gp without the down-left piece.
\\ The number of diagonal pieces is even and at most 2n(n-1), so row(n) lists the tilings of the 2n X 2n board with 0, 2, ..., 2n(n-1) of them.
P(h, w) = {
  my(S = 2^(w+2), v = vector(S), u);
  if (h*w == 0, return(1));
  v[1] = 1;
  for (p = 0, h*w-1,
    my(r = p\w, c = p%w, d = [], e = []);
    if (c+1 < w, d = concat(d, 1); e = concat(e, 1));
    if (r+1 < h,
      d = concat(d, w); e = concat(e, 1);
      if (c+1 < w, d = concat(d, w+1); e = concat(e, x)));
    u = vector(S);
    for (s = 0, S-1,
      my(y = v[s+1]);
      if (y,
        if (bitand(s, 1),
          u[(s>>1) + 1] += y,
          for (i = 1, #d, if (!bittest(s, d[i]), my(t = (s + 2^d[i])>>1); u[t+1] += e[i]*y)))));
    v = u);
  v[1]
};
row(n) = my(q = P(2*n, 2*n)); vector(n*(n-1)+1, k, polcoef(q, 2*(k-1)));
