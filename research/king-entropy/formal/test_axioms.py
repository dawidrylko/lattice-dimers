import subprocess
import sys

EXPECTED = {
    "fixture_sorry": "sorryAx",
    "fixture_native": "fixture_native._native.native_decide.",
    "fixture_axiom": "fixture_axiom",
    "fixture_uses_axiom": "fixture_axiom",
}


def main():
    run = subprocess.run(
        ["lake", "env", "lean", "--run", "Axioms.lean", "AxiomFixture"],
        capture_output=True,
        text=True,
    )
    lines = run.stdout.splitlines()
    errors = []
    if run.returncode == 0:
        errors.append("the gate accepted the fixture")
    for name, axiom in EXPECTED.items():
        hits = [line for line in lines if line.startswith(f"FAIL {name} depends on ")]
        if not hits or axiom not in hits[0]:
            errors.append(f"no FAIL line naming {axiom} for {name}")
    if any(line.startswith("FAIL fixture_clean ") for line in lines):
        errors.append("the gate rejected fixture_clean")
    if errors:
        sys.stdout.write(run.stdout)
        sys.stdout.write(run.stderr)
        for error in errors:
            print(error)
        return 1
    print(f"the gate rejects {len(EXPECTED)} fixture declarations and passes fixture_clean")
    return 0


if __name__ == "__main__":
    sys.exit(main())
