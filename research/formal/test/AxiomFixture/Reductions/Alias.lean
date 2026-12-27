import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.Alias

def H1 : Prop := (2 : Nat) = 2

def H2 : Prop := AxiomFixture.Statements.Target ∨ ¬AxiomFixture.Statements.Target

theorem main : H1 → H2 → AxiomFixture.Statements.Target := fun _ _ => rfl

end AxiomFixture.Reductions.Alias
