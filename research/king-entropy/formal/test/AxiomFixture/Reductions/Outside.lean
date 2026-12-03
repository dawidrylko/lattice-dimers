import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.Outside

open AxiomFixture.Statements

def H1 : Prop := (2 : Nat) = 2

def H2 : Prop := (3 : Nat) = 3

def Other : Prop := (1 : Nat) = 1

theorem main : H1 → H2 → Other := fun _ _ => rfl

end AxiomFixture.Reductions.Outside
