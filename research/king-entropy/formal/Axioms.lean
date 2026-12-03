import Lean

open Lean

def allowed : Array Name := #[``propext, ``Classical.choice, ``Quot.sound]

def moduleOf (f : System.FilePath) : Option Name := do
  guard (f.extension == some "lean" && f.fileName != some "Axioms.lean")
  let stem ← f.fileStem
  let dirs := ((f.parent.map (·.components)).getD []).filter (· != ".")
  return (dirs ++ [stem]).foldl Name.mkStr .anonymous

def discover : IO (Array Name) := do
  let files ← System.FilePath.walkDir "." fun d =>
    pure !((d.fileName.getD "").startsWith "." || d.fileName == some "test")
  return (files.filterMap moduleOf).qsort (·.toString < ·.toString)

abbrev GateM := StateT Environment IO

instance : MonadEnv GateM where
  getEnv := get
  modifyEnv := modify

def main (args : List String) : IO UInt32 := do
  let mods ← if args.isEmpty then discover else pure (args.toArray.map String.toName)
  if mods.isEmpty then
    IO.eprintln "no modules to check"
    return 1
  IO.println s!"modules: {mods.toList}"
  initSearchPath (← findSysroot)
  let env ← importModules (mods.map ({ module := · })) {}
  let names := env.header.moduleNames
  let decls := env.constants.fold (init := #[]) fun acc n _ =>
    match env.getModuleIdxFor? n with
    | some i => if mods.contains names[i.toNat]! then acc.push n else acc
    | none => acc
  let decls := decls.qsort (·.toString < ·.toString)
  let mut bad := #[]
  let mut used : NameSet := {}
  for n in decls do
    let axs ← (collectAxioms n : GateM _).run' env
    for a in axs do used := used.insert a
    if let some (.thmInfo _) := env.find? n then
      if !n.isInternalDetail then IO.println s!"{n}: {axs.toList}"
    let off := axs.filter (!allowed.contains ·)
    if !off.isEmpty then bad := bad.push (n, off)
  for (n, off) in bad do IO.println s!"FAIL {n} depends on {off.toList}"
  IO.println s!"checked {decls.size} declarations in {mods.size} modules, axioms used: {used.toList}"
  if bad.isEmpty then
    IO.println s!"every declaration stays within {allowed.toList}"
    return 0
  IO.println s!"{bad.size} declarations depend on an axiom outside {allowed.toList}"
  return 1
