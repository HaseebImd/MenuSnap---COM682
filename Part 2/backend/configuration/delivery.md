# Frontend packaging and delivery

From `Part 2`, run `npm run package`. The dependency-free packager creates `dist/` containing only the static frontend. The default package uses mock mode with empty workflow endpoints. It excludes the developer's `frontend/public/config.json`, hidden files and symbolic links, then writes a fresh validated runtime config. It replaces previous `dist/` contents.

For an explicit local Azure package, use `npm run package -- --config /path/to/local-config.json`. The JSON must follow `frontend/public/config.example.json` and pass `validateConfig`. Every packaged value is browser-readable; never put account credentials, Cosmos keys or Storage keys in it. Signed workflow callback URLs remain exposed to the browser under the CW1 shared-key prototype. Keep an Azure package and its config private; do not upload one as an unrestricted CI artifact.

The GitHub Actions workflow in `.github/workflows/menusnap.yml` runs syntax/config checks, unit tests and packaging, then uploads a mock-mode frontend artifact. It needs no Azure credentials or third-party npm dependencies. It is prepared locally; a successful hosted run must still be recorded after the repository is pushed to GitHub.

## Azure deployment pending

The current workflow provides CI and an artifact, not verified continuous deployment. Once Azure access and the target repository are available:

1. Confirm the intended Storage account, `$web` target, deployment permissions and approved origins.
2. Configure a restricted deployment identity and repository environment; keep credentials out of committed files.
3. Add an explicit protected deployment job using the verified target and local/deployment runtime config strategy.
4. Deploy the static contents of `dist/` to `$web`, then verify the real website URL, API CORS, CRUD persistence and Blob image access.
5. Record the successful Git-triggered deployment run and its evidence for CW2.

No Azure deployment or hosted CI run has been performed by these local files. The coursework's CI/CD requirement remains incomplete until the deployment pipeline and actual run are verified.
