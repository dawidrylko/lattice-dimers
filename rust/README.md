# Rust

The Rust implementations of the solvers, the first of the three languages of [`spec/contract.md`](../spec/contract.md).

| path | holds |
| --- | --- |
| [`core`](core/src/lib.rs) | the contract's argument parser, modular arithmetic, primes, the [wide primes](../docs/glossary.md) of the Modular solvers and the choice of the runs that use them, the Kahn-Lovász bound, the Chinese remainder theorem, the Pfaffian modulo a prime, an integer of any size for it, for the exact determinant of `domino-rectangle-formula` and for the counts of `domino-rectangle-bigint`, `any-lattice-cylinder-torus-bigint`, `any-lattice-rectangle-bigint`, `any-lattice-rectangle-polynomial-bigint`, `any-lattice-cylinder-torus-polynomial-bigint`, `domicule-rectangle-bigint`, `domicule-rectangle-polynomial-bigint` and `domicule-cylinder-torus-polynomial-bigint`, and the worker threads |
| [`solvers/src/bin`](solvers/src/bin/any-lattice-cylinder-torus-modular.rs) | one binary per algorithm, named by its id, each with a `[[bin]]` entry in [`Cargo.toml`](Cargo.toml) |
| [`tests`](tests/conformance.rs) | the tests of the binaries and of the generators |
| [`../oeis`](../oeis/README.md) | the Rust [generators](../docs/glossary.md) of the b-files, `oeis/A<number>/b<number>.rs`, one binary each, named `b<number>`, with a `[[bin]]` entry in [`Cargo.toml`](Cargo.toml) |

## Quick start

Rust 1.99 ([`Cargo.toml`](Cargo.toml)). CI and the benchmark image pin a 1.99 patch release, in [`ci.yml`](../.github/workflows/ci.yml) and [`benchmarks/Dockerfile`](../benchmarks/Dockerfile), and the pins move by hand together with `rust-version`: Dependabot skips `dtolnay/rust-toolchain`, whose tags name Rust releases that may not be out yet. The commands run in this directory, and the solver prints 3263262629905, the domicule tilings of the 8 × 8 rectangle:

```sh
git clone https://github.com/dawidrylko/lattice-dimers.git
cd lattice-dimers/rust
cargo build --release
target/release/domicule-rectangle-modular -r 8 -c 8
cargo test --release
```

## Running and testing

```sh
target/release/any-lattice-cylinder-torus-modular -r 10 -c 10 --torus
```

`cargo test --release` runs the binaries on the boards of [`spec/cases`](../spec/cases/README.md), within [`spec/limits.json`](../spec/limits.json) unless `FULL_CASES=1`, the generators against their b-files up to the last terms of `spec/limits.json` (`tests/generators.rs`), and the unit tests of `core`. Its test data is read with `serde_json` and the peak memory with `libc`, both dependencies of the tests only. [`benchmarks/executor.js`](../benchmarks/executor.js) runs the binaries in `rust/target/release` (or `$CARGO_TARGET_DIR/release`, relative to `rust/`) and refuses a binary older than its own file in `solvers/src/bin` or a `.rs` file under `rust/` outside that directory, `tests` and the build directories.
