import Lean

open Lean

def allowed : Array Name := #[``propext, ``Classical.choice, ``Quot.sound]

def moduleOf (f : System.FilePath) : Option Name := do
  guard (f.extension == some "lean" && f.toString != "./Axioms.lean")
  let stem ← f.fileStem
  let dirs := ((f.parent.map (·.components)).getD []).filter (· != ".")
  return (dirs ++ [stem]).foldl Name.mkStr .anonymous

def discover : IO (Array Name) := do
  let files ← System.FilePath.walkDir "." fun d =>
    pure !((d.fileName.getD "").startsWith "." || d.toString == "./test")
  return (files.filterMap moduleOf).qsort (·.toString < ·.toString)

def inPart (m : Name) (part : String) : Bool :=
  m.components.contains (Name.mkSimple part)

partial def arrows (e : Expr) : List Expr × Expr :=
  match e with
  | .forallE _ t b _ =>
    if b.hasLooseBVars then ([], e) else
      let (ps, c) := arrows b
      (t :: ps, c)
  | _ => ([], e)

partial def closure (env : Environment) (keep : Name → Bool) : List Name → NameSet → NameSet
  | [], seen => seen
  | n :: rest, seen =>
    if seen.contains n || !keep n then closure env keep rest seen else
      let deps := (env.find? n).map (·.getUsedConstantsAsSet.toList) |>.getD []
      closure env keep (deps ++ rest) (seen.insert n)

def isPropDef (env : Environment) (n : Name) : Bool :=
  match env.find? n with
  | some (.defnInfo d) => d.type == .sort .zero
  | _ => false

def checkMain (env : Environment) (modOf : Name → Option Name) (ours : Name → Bool)
    (r main : Name) : Array String := Id.run do
  let some ci := env.find? main | return #["not found"]
  let (ps, c) := arrows ci.type
  let mut errs := #[]
  let target := match c with
    | .const s _ => if (modOf s).any (inPart · "Statements") && isPropDef env s then some s else none
    | _ => none
  if target.isNone then errs := errs.push s!"the conclusion {c} is not a Prop definition of a Statements module"
  if ps.length < 2 || ps.length > 4 then errs := errs.push s!"{ps.length} hypotheses, not 2 to 4"
  let mut hs : Array Name := #[]
  for p in ps do
    match p with
    | .const h _ =>
      if modOf h != some r then errs := errs.push s!"hypothesis {h} is not defined in {r}"
      else if hs.contains h then errs := errs.push s!"hypothesis {h} appears twice"
      else if !isPropDef env h then errs := errs.push s!"hypothesis {h} is not a Prop definition"
      else
        hs := hs.push h
        if let some t := target then
          if (closure env ours [h] {}).contains t then
            errs := errs.push s!"hypothesis {h} uses the target {t}"
    | _ => errs := errs.push s!"hypothesis {p} is not a named definition"
  return errs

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
  let modOf (n : Name) : Option Name := (env.getModuleIdxFor? n).map (names[·.toNat]!)
  let ours (n : Name) : Bool := (modOf n).any mods.contains
  let mut shape := 0
  for st in mods.filter (inPart · "Statements") do
    for n in decls.filter fun n => modOf n == some st && !n.isInternalDetail do
      if !isPropDef env n then
        IO.println s!"FAIL statement module {st} declares {n}, which is not a Prop definition"
        shape := shape + 1
  for r in mods.filter fun m => inPart m "Reductions" && m.components.length > 1 do
    let mains := decls.filter fun n => modOf n == some r && n.components.getLast? == some `main
    if mains.isEmpty then
      IO.println s!"FAIL reduction module {r} has no main"
      shape := shape + 1
    for m in mains do
      let errs := checkMain env modOf ours r m
      if errs.isEmpty then IO.println s!"reduction {m}: {(arrows (env.find? m).get!.type).1.length} hypotheses"
      for e in errs do IO.println s!"FAIL reduction {m}: {e}"
      shape := shape + errs.size
  IO.println s!"checked {decls.size} declarations in {mods.size} modules, axioms used: {used.toList}"
  if bad.isEmpty && shape == 0 then
    IO.println s!"every declaration stays within {allowed.toList}, every statement and reduction has the required shape"
    return 0
  if !bad.isEmpty then IO.println s!"{bad.size} declarations depend on an axiom outside {allowed.toList}"
  if shape != 0 then IO.println s!"{shape} statement or reduction shape errors"
  return 1
