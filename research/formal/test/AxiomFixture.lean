import AxiomFixture.Reductions.Good
import AxiomFixture.Reductions.Alias
import AxiomFixture.Reductions.Bare
import AxiomFixture.Reductions.Many
import AxiomFixture.Reductions.NotProp
import AxiomFixture.Reductions.Foreign
import AxiomFixture.Reductions.Twice
import AxiomFixture.Reductions.Outside
import AxiomFixture.Reductions.Dependent
import AxiomFixture.Reductions.NoMain
import AxiomFixture.Reductions.Indirect
import AxiomFixture.Statements.Proved

theorem fixture_sorry : (1 : Nat) = 2 := sorry

theorem fixture_native : 2 + 2 = 4 := by native_decide

axiom fixture_axiom : (1 : Nat) = 2

theorem fixture_uses_axiom : (1 : Nat) = 2 := fixture_axiom

theorem fixture_clean : 1 + 1 = 2 := rfl
