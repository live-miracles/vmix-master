# Agent notes

## vMix audio scales

The numbers in vMix's API are not the ones on its faders
([scales, formulas and tables](docs/3-reference/1-audio-levels.md)):

- **Volume** (0 to 100): the volume bars and the `Set...Volume`, `Set...VolumeFade` and
  `SetBus...VolumeFade` functions. Not linear: `Volume = 100 * Amplitude ^ 0.25 = 100 * 10 ^ (dB / 80)`,
  so 50 is about -24 dB.
- **Amplitude** (0 to 1): a meter's level (`meterF1`, `meterF2`, bus meters).
- **Amplitude2** (0 to 100): an input's `volume` attribute in the XML, `Amplitude * 100`.

Prefer decibels for settings a user edits, and convert to the Volume scale inside the script
before calling a vMix function.

## vMix scripts

- Scripts live in `vmix-scripts/` and have a page in `docs/2-scripts/`.
- Each script has a `SCRIPT_VERSION` that must match its entry in `public/versions.json`. Bump
  both when the behaviour or the settings of a script change.
- Keep the script's header comment, its docs page and the README table in step with the code.
- Run `npm run format:check` before committing, CI checks it.

## Where things are

- [`CONTEXT.md`](CONTEXT.md): the project's terms, used in code, docs and issues.
- [`docs/agents/issue-tracker.md`](docs/agents/issue-tracker.md): GitHub Issues.
