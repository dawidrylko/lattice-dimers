import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.Dependent

open AxiomFixture.Statements

def H1 : Prop := (2 : Nat) = 2

theorem main : ∀ n : Nat, n = n → Target := fun _ _ => rfl

end AxiomFixture.Reductions.Dependent
