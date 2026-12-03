import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.Many

open AxiomFixture.Statements

def H1 : Prop := (1 : Nat) = 1

def H2 : Prop := (2 : Nat) = 2

def H3 : Prop := (3 : Nat) = 3

def H4 : Prop := (4 : Nat) = 4

def H5 : Prop := (5 : Nat) = 5

theorem main : H1 → H2 → H3 → H4 → H5 → Target := fun _ _ _ _ _ => rfl

end AxiomFixture.Reductions.Many
