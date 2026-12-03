import KingEntropy.Matchings
import Mathlib.Analysis.SpecialFunctions.Log.Basic

namespace Statements

open Real KingEntropy

def EntropyLowerW6 : Prop :=
  ∀ ε : ℝ, 0 < ε → ∃ K0 : ℕ, ∀ K ≥ K0, ∀ k ≥ 1,
    log (18345852 / 1000000) / 6 - ε ≤ log (pmCount K (k * 6)) / (K * (k * 6))

end Statements
