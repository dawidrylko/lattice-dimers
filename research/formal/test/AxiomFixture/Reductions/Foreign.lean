import AxiomFixture.Statements.Target
import AxiomFixture.Reductions.Good

namespace AxiomFixture.Reductions.Foreign

open AxiomFixture.Statements

def H2 : Prop := (2 : Nat) = 2

theorem main : AxiomFixture.Reductions.Good.H1 → H2 → Target := fun _ _ => rfl

end AxiomFixture.Reductions.Foreign
