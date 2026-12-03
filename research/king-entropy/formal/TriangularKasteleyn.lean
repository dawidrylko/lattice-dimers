namespace TriangularKasteleyn

structure Edge where
  x : Nat
  y : Nat
  k : Nat

def rowRule (e : Edge) : Bool := !(decide (e.k < 2) && decide (e.x % 2 = 0))

def colRule (e : Edge) : Bool := !(decide (e.k < 2) && decide (e.y % 2 = 0))

def crossesRows (h : Nat) (e : Edge) : Bool := decide (e.k ≠ 1) && decide (e.x + 1 = h)

def crossesCols (w : Nat) (e : Edge) : Bool := decide (e.k ≠ 0) && decide (e.y + 1 = w)

def fwd (rule : Edge → Bool) (h w : Nat) (fr fc : Bool) (e : Edge) : Bool :=
  (rule e != (fr && crossesRows h e)) != (fc && crossesCols w e)

def ccwCount (o : Edge → Bool) : List (Edge × Bool) → Nat
  | [] => 0
  | p :: ps => (if o p.1 == p.2 then 1 else 0) + ccwCount o ps

def upper (w x y : Nat) : List (Edge × Bool) :=
  [(⟨x, y, 2⟩, true), (⟨x, (y + 1) % w, 0⟩, false), (⟨x, y, 1⟩, false)]

def lower (h x y : Nat) : List (Edge × Bool) :=
  [(⟨x, y, 0⟩, true), (⟨(x + 1) % h, y, 1⟩, true), (⟨x, y, 2⟩, false)]

def hole (w : Nat) : List (Edge × Bool) :=
  (List.range w).map (fun y => (⟨0, y, 1⟩, true))

theorem row_upper (h w x y : Nat) (fr fc : Bool) (hy : y < w) (hw : y + 1 < w ∨ w % 2 = 0) :
    ccwCount (fwd rowRule h w fr fc) (upper w x y) % 2 = 1 := by
  by_cases hl : y + 1 < w
  · have hc : (y + 1) % w = y + 1 := Nat.mod_eq_of_lt hl
    have hn : y + 1 ≠ w := Nat.ne_of_lt hl
    by_cases hr : x + 1 = h <;>
    rcases Nat.mod_two_eq_zero_or_one x with hx | hx <;>
    cases fr <;> cases fc <;>
    simp [ccwCount, upper, fwd, rowRule, crossesRows, crossesCols, hc, hx, hn, hr]
  · have he : y + 1 = w := by omega
    have hc : (y + 1) % w = 0 := by rw [he, Nat.mod_self]
    have hn : 0 + 1 ≠ w := by omega
    by_cases hr : x + 1 = h <;>
    rcases Nat.mod_two_eq_zero_or_one x with hx | hx <;>
    cases fr <;> cases fc <;>
    simp [ccwCount, upper, fwd, rowRule, crossesRows, crossesCols, hx, he, hn, hr]

theorem col_upper (h w x y : Nat) (fr fc : Bool) (hy : y < w) (hw : y + 1 < w ∨ w % 2 = 0) :
    ccwCount (fwd colRule h w fr fc) (upper w x y) % 2 = 0 := by
  by_cases hl : y + 1 < w
  · have hc : (y + 1) % w = y + 1 := Nat.mod_eq_of_lt hl
    have hn : y + 1 ≠ w := Nat.ne_of_lt hl
    have hp : (y + 1) % 2 = 1 - y % 2 := by omega
    by_cases hr : x + 1 = h <;>
    rcases Nat.mod_two_eq_zero_or_one y with hy2 | hy2 <;>
    cases fr <;> cases fc <;>
    simp [ccwCount, upper, fwd, colRule, crossesRows, crossesCols, hc, hy2, hn, hr, hp]
  · have he : y + 1 = w := by omega
    have hn : 0 + 1 ≠ w := by omega
    have hy2 : y % 2 = 1 := by omega
    by_cases hr : x + 1 = h <;>
    cases fr <;> cases fc <;>
    simp [ccwCount, upper, fwd, colRule, crossesRows, crossesCols, hy2, he, hn, hr]

theorem row_lower (h w x y : Nat) (fr fc : Bool) (hx : x < h) (hh : x + 1 < h ∨ h % 2 = 0) :
    ccwCount (fwd rowRule h w fr fc) (lower h x y) % 2 = 1 := by
  by_cases hl : x + 1 < h
  · have hc : (x + 1) % h = x + 1 := Nat.mod_eq_of_lt hl
    have hn : x + 1 ≠ h := Nat.ne_of_lt hl
    have hp : (x + 1) % 2 = 1 - x % 2 := by omega
    by_cases hr : y + 1 = w <;>
    rcases Nat.mod_two_eq_zero_or_one x with hx2 | hx2 <;>
    cases fr <;> cases fc <;>
    simp [ccwCount, lower, fwd, rowRule, crossesRows, crossesCols, hc, hx2, hn, hr, hp]
  · have he : x + 1 = h := by omega
    have hn : 0 + 1 ≠ h := by omega
    have hx2 : x % 2 = 1 := by omega
    by_cases hr : y + 1 = w <;>
    cases fr <;> cases fc <;>
    simp [ccwCount, lower, fwd, rowRule, crossesRows, crossesCols, hx2, he, hn, hr]

theorem col_lower (h w x y : Nat) (fr fc : Bool) (hx : x < h) (hh : x + 1 < h ∨ h % 2 = 0) :
    ccwCount (fwd colRule h w fr fc) (lower h x y) % 2 = 0 := by
  by_cases hl : x + 1 < h
  · have hc : (x + 1) % h = x + 1 := Nat.mod_eq_of_lt hl
    have hn : x + 1 ≠ h := Nat.ne_of_lt hl
    by_cases hr : y + 1 = w <;>
    rcases Nat.mod_two_eq_zero_or_one y with hy2 | hy2 <;>
    cases fr <;> cases fc <;>
    simp [ccwCount, lower, fwd, colRule, crossesRows, crossesCols, hc, hy2, hn, hr]
  · have he : x + 1 = h := by omega
    have hn : 0 + 1 ≠ h := by omega
    by_cases hr : y + 1 = w <;>
    rcases Nat.mod_two_eq_zero_or_one y with hy2 | hy2 <;>
    cases fr <;> cases fc <;>
    simp [ccwCount, lower, fwd, colRule, crossesRows, crossesCols, hy2, he, hn, hr]

theorem ccwCount_append (o : Edge → Bool) (a b : List (Edge × Bool)) :
    ccwCount o (a ++ b) = ccwCount o a + ccwCount o b := by
  induction a with
  | nil => simp [ccwCount]
  | cons p ps ih => simp [ccwCount, ih]; omega

private theorem hole_split (w : Nat) :
    hole (w + 1) = (List.range w).map (fun y => (⟨0, y, 1⟩, true)) ++ [(⟨0, w, 1⟩, true)] := by
  simp [hole, List.range_succ]

private theorem row_prefix (h w : Nat) (fr fc : Bool) :
    ∀ m, m ≤ w → ccwCount (fwd rowRule h (w + 1) fr fc) ((List.range m).map (fun y => (⟨0, y, 1⟩, true))) = 0 := by
  intro m
  induction m with
  | zero => intro _; simp [ccwCount]
  | succ m ih =>
    intro hm
    have hn : m ≠ w := by omega
    rw [List.range_succ, List.map_append, ccwCount_append, ih (by omega)]
    simp [ccwCount, fwd, rowRule, crossesRows, crossesCols, hn]

theorem row_hole (h w : Nat) (fr fc : Bool) (hw : 0 < w) :
    ccwCount (fwd rowRule h w fr fc) (hole w) = if fc then 1 else 0 := by
  obtain ⟨n, rfl⟩ : ∃ n, w = n + 1 := ⟨w - 1, by omega⟩
  rw [hole_split, ccwCount_append, row_prefix h n fr fc n (Nat.le_refl n)]
  cases fc <;> simp [ccwCount, fwd, rowRule, crossesRows, crossesCols]

private theorem col_prefix (h w : Nat) (fr fc : Bool) :
    ∀ m, m ≤ w → ccwCount (fwd colRule h (w + 1) fr fc) ((List.range m).map (fun y => (⟨0, y, 1⟩, true))) = m / 2 := by
  intro m
  induction m with
  | zero => intro _; simp [ccwCount]
  | succ m ih =>
    intro hm
    have hn : m ≠ w := by omega
    rw [List.range_succ, List.map_append, ccwCount_append, ih (by omega)]
    rcases Nat.mod_two_eq_zero_or_one m with hm2 | hm2 <;>
    simp [ccwCount, fwd, colRule, crossesRows, crossesCols, hn, hm2] <;> omega

theorem col_hole (h w : Nat) (fr fc : Bool) (hw : 0 < w) (he : w % 2 = 0) :
    ccwCount (fwd colRule h w fr fc) (hole w) = w / 2 - (if fc then 1 else 0) := by
  obtain ⟨n, rfl⟩ : ∃ n, w = n + 1 := ⟨w - 1, by omega⟩
  have hn2 : n % 2 = 1 := by omega
  rw [hole_split, ccwCount_append, col_prefix h n fr fc n (Nat.le_refl n)]
  cases fc <;> simp [ccwCount, fwd, colRule, crossesRows, crossesCols, hn2] <;> omega

end TriangularKasteleyn
