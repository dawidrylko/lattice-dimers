import AxiomFixture.Statements.Target

namespace AxiomFixture.Reductions.Bare

def H1 : Prop := (2 : Nat) = 2

theorem main : H1 → AxiomFixture.Statements.Target := fun _ => rfl

end AxiomFixture.Reductions.Bare
