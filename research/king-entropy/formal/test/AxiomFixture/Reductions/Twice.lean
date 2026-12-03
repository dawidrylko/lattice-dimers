import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.Twice

open AxiomFixture.Statements

def H1 : Prop := (2 : Nat) = 2

theorem main : H1 → H1 → Target := fun _ _ => rfl

end AxiomFixture.Reductions.Twice
