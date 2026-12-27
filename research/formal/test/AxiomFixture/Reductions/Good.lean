import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.Good

def H1 : Prop := (2 : Nat) = 2

def H2 : Prop := (3 : Nat) = 3

theorem main : H1 → H2 → AxiomFixture.Statements.Target := fun _ _ => rfl

end AxiomFixture.Reductions.Good
