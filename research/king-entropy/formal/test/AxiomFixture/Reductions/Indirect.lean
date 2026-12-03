import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.Indirect

open AxiomFixture.Statements

def Helper : Prop := Target

def H1 : Prop := Helper ∧ True

def H2 : Prop := (2 : Nat) = 2

theorem main : H1 → H2 → Target := fun _ _ => rfl

end AxiomFixture.Reductions.Indirect
