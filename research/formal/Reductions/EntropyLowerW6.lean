import Statements.EntropyLowerW6
import KingEntropy.Entropy

namespace Reductions.EntropyLowerW6

open KingEntropy

def H1 : Prop := ∀ K, pmCount K 6 = (T ^ K) s0 s0

def H2 : Prop := ∀ K k, pmCount K 6 ^ k ≤ pmCount K (k * 6)

theorem main : H1 → H2 → Statements.EntropyLowerW6 := by
  intro h1 h2 ε hε
  obtain ⟨K0, hK0⟩ := entropy_lower pmCount h1 h2 ε hε
  have hc : c = 18345852 / 1000000 := by
    unfold c certP certQ
    norm_num
  refine ⟨K0, fun K hK k hk => ?_⟩
  have h := hK0 K hK k hk
  rw [hc] at h
  simpa [certW] using h

end Reductions.EntropyLowerW6
