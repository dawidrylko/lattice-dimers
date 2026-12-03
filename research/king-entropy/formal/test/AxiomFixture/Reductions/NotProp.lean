import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.NotProp

open AxiomFixture.Statements

def H1 : Type := Unit

def H2 : Prop := (2 : Nat) = 2

theorem main : H1 → H2 → Target := fun _ _ => rfl

end AxiomFixture.Reductions.NotProp
