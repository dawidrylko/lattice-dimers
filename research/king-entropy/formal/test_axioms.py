import os
import subprocess
import sys

EXPECTED = {
    "fixture_sorry": "sorryAx",
    "fixture_native": "fixture_native._native.native_decide.",
    "fixture_axiom": "fixture_axiom",
    "fixture_uses_axiom": "fixture_axiom",
}


def gate(*modules):
    return subprocess.run(
        ["lake", "env", "lean", "--run", "Axioms.lean", *modules],
        capture_output=True,
        text=True,
    )


def lean_modules():
    found = []
    for root, dirs, files in os.walk("."):
        dirs[:] = [d for d in dirs if not d.startswith(".") and (root, d) != (".", "test")]
        for name in files:
            path = os.path.relpath(os.path.join(root, name))
            if name.endswith(".lean") and path != "Axioms.lean":
                found.append(path[: -len(".lean")].replace(os.sep, "."))
    return sorted(found)


FIXTURE_MODULES = [
    "AxiomFixture",
    "AxiomFixture.Statements.Target",
    "AxiomFixture.Reductions.Good",
    "AxiomFixture.Reductions.Alias",
    "AxiomFixture.Reductions.Bare",
]

REDUCTION_FAILS = {
    "AxiomFixture.Reductions.Alias.main": "hypothesis AxiomFixture.Reductions.Alias.H2 uses AxiomFixture.Statements.Target from a Statements module",
    "AxiomFixture.Reductions.Bare.main": "1 hypotheses, not 2 to 4",
}


def check_fixture(errors):
    run = gate(*FIXTURE_MODULES)
    lines = run.stdout.splitlines()
    if run.returncode == 0:
        errors.append("the gate accepted the fixture")
    for name, axiom in EXPECTED.items():
        hits = [line for line in lines if line.startswith(f"FAIL {name} depends on ")]
        if not hits or axiom not in hits[0]:
            errors.append(f"no FAIL line naming {axiom} for {name}")
    if any(line.startswith("FAIL fixture_clean ") for line in lines):
        errors.append("the gate rejected fixture_clean")
    for main, reason in REDUCTION_FAILS.items():
        if f"FAIL reduction {main}: {reason}" not in lines:
            errors.append(f"no FAIL line for {main} saying {reason}")
    if any(line.startswith("FAIL reduction AxiomFixture.Reductions.Good") for line in lines):
        errors.append("the gate rejected the good reduction")
    if "reduction AxiomFixture.Reductions.Good.main: 2 hypotheses" not in lines:
        errors.append("the gate did not report the good reduction")
    return run


def check_discovery(errors):
    run = gate()
    expected = "modules: [" + ", ".join(lean_modules()) + "]"
    first = run.stdout.splitlines()[:1]
    if first != [expected]:
        errors.append(f"the gate found {first}, the files give {expected}")
    if run.returncode != 0:
        errors.append("the gate rejected the formalization")
    return run


def main():
    errors = []
    runs = [check_fixture(errors), check_discovery(errors)]
    if errors:
        for run in runs:
            sys.stdout.write(run.stdout)
            sys.stdout.write(run.stderr)
        for error in errors:
            print(error)
        return 1
    print(f"the gate rejects {len(EXPECTED)} fixture declarations and {len(REDUCTION_FAILS)} bad reductions, passes the clean ones and checks every module file")
    return 0


if __name__ == "__main__":
    sys.exit(main())
