# Screenshot Storyboard — `dsh-scaffold`

- **Target Surface**: Library architecture diagram + offline mechanical verify CLI output
- **Existing Verified Assets (Keep Untouched)**:
  - `docs/assets/dsh-scaffold-flow-v5-light.svg` — four-subpath export & empty-patch architecture diagram

## Shot Plan (1440×900, Sanitized)

1. **Architecture Overview (`docs/assets/dsh-scaffold-flow-v5-light.svg`)**
   - **Goal**: Visually communicate the four zero-dependency subpath exports (`seam`, `gates`, `shared`, `verify`) and the intentionally empty `cordis.patch.yml`.
2. **Mechanical Verify CLI Run (Optional Terminal Capture)**
   - **Goal**: Show `node node_modules/dsh-scaffold/lib/verify/cli.js all .` passing against a sample plugin repository with zero local paths or tokens.
