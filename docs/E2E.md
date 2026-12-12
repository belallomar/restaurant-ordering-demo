# Browser smoke tests

The storefront smoke suite is a read-only Playwright check of the public
experience. It runs against a local production build or an already-deployed
URL, using the Python Playwright runtime instead of adding a Node browser-test
dependency.

## What it covers

| Area | Checks |
| --- | --- |
| Homepage | Hero heading, category strip, footer, Arabic text |
| Menu | All 10 categories, all 68 products, expected Arabic category names, product links |
| Product details | `chicken-witch` heading, three Arabic size choices, add-to-cart button |
| Cart | Empty state, add-to-cart flow, localStorage persistence, checkout link |
| Arabic / RTL | `<html lang="ar" dir="rtl">`, computed RTL direction, UTF-8, no mojibake or replacement characters |
| Navigation | Header links, logo, footer link, route transitions |
| Critical routes | `/`, `/menu`, `/menu/chicken-witch`, `/cart`, `/about`, `/menu/original`, `/login`, `/register` |
| Broken links | Crawls same-origin `<a href>` links on those routes and confirms each returns less than HTTP 400 |

The suite does **not** authenticate, submit checkout, create an order, write to
Supabase, or change any deployment setting. The only state it changes is the
cart stored in the browser's own `localStorage` for the test session.

## Requirements

- Node.js 20.9 or newer
- Python 3.12 with Playwright
- A Chromium browser installed for Playwright

On Windows, the runtime is already available at Python 3.12. To reinstall it:

```powershell
py -3.12 -m pip install -r e2e/requirements.txt
py -3.12 -m playwright install chromium
```

On macOS or Linux, use `python3.12` instead of `py -3.12`.

The runner also accepts an `E2E_PYTHON` override if Playwright is installed in
a different interpreter:

```powershell
$env:E2E_PYTHON = "C:\Program Files\Python312\python.exe"
npm run test:e2e
```

`E2E_PYTHON` is treated as a single executable path, so spaces in the path are
safe. If that interpreter needs arguments (for example a launcher plus a
version), set `E2E_PYTHON_ARGS` separately. It is split on whitespace, and
single or double quotes can group one argument:

```powershell
$env:E2E_PYTHON = "C:\Windows\py.exe"
$env:E2E_PYTHON_ARGS = "-3.12"
npm run test:e2e
```

## Run against a local production build

```powershell
npm run test:e2e
```

This command:

1. Runs `next build`.
2. Starts `next start` on `http://127.0.0.1:3100`.
3. Waits for the server to answer.
4. Runs `e2e/smoke.py`.
5. Stops the server, including when the tests fail.

To reuse the existing `.next` build and skip the rebuild:

```powershell
npm run test:e2e -- --skip-build
```

If port `3100` is busy, choose another port:

```powershell
npm run test:e2e -- --port 3200
```

## Run against a deployment

The current public deployment is:

```text
https://restaurant-ordering-demo-chi.vercel.app/
```

Run the deployed smoke suite:

```powershell
npm run test:e2e:deployed
```

Or test any other URL:

```powershell
npm run test:e2e -- --base-url https://your-deployment.example
```

The deployment command does not build or start a local server. If the public
URL changes, update the `test:e2e:deployed` script in `package.json` or pass
`--base-url`.

## Useful options

| Option | Purpose |
| --- | --- |
| `--base-url <url>` | Test an already-running site instead of starting a local server |
| `--skip-build` | Reuse the current production build |
| `--port <number>` | Local production port, default `3100` |
| `--browser chromium\|firefox\|webkit` | Browser engine, default `chromium` |
| `--headed` | Show the browser window while debugging |
| `--timeout <seconds>` | Playwright action timeout, default `20` |
| `--help` | Show the runner's built-in help |

Example debug run:

```powershell
npm run test:e2e -- --skip-build --headed --browser chromium
```

You can also run the Python script directly against a server that is already
running:

```powershell
py -3.12 e2e/smoke.py --base-url http://127.0.0.1:3100
py -3.12 e2e/smoke.py --base-url https://restaurant-ordering-demo-chi.vercel.app
```

## Before a deployment

1. Run the normal quality gate:

   ```powershell
   npm run check
   ```

2. Run the local production smoke suite:

   ```powershell
   npm run test:e2e
   ```

3. Confirm that the summary reports `0 failure(s)` and `0 error(s)`.

## After a deployment

1. Wait until the deployment URL is serving the new build.
2. Run:

   ```powershell
   npm run test:e2e:deployed
   ```

   For a preview URL, use
   `npm run test:e2e -- --base-url <preview-url>` instead.
3. If a test fails, inspect the artifacts described below before retrying or
   rolling back.
4. Finish the manual checks that this suite deliberately does not cover:
   registration/login, checkout, order history, admin access, and payment
   labels. The full list is in [`docs/DEPLOYMENT.md`](DEPLOYMENT.md#6-post-deploy-checklist).

Record the tested deployment URL and commit SHA with the result.

## Failure artifacts

Every failed test writes a timestamped directory under `e2e/artifacts/`:

```text
e2e/artifacts/20261212T140000Z-menu/
├── screenshot.png   # full-page screenshot at failure time
├── failure.json     # URL, title, console errors, page errors, failed requests, bad responses
└── page.html        # rendered HTML snapshot
```

The local runner also writes `e2e/artifacts/server.log` with the complete
production server stdout/stderr, including output produced after startup and
during a failure. The whole `e2e/artifacts/` directory is gitignored.

## Scope and limitations

- The default run checks Chromium only. Firefox and WebKit are available with
  `--browser` if those browsers are installed.
- Arabic validation is a structural check for the Arabic Unicode range, legacy
  mojibake, replacement characters, and question-mark runs. It is not a
  linguistic proofread.
- The exact expectations of 10 categories and 68 products come from the current
  catalog. If the catalog changes intentionally, update
  `EXPECTED_CATEGORY_NAMES` and `EXPECTED_PRODUCT_COUNT` in `e2e/smoke.py`.
- The suite is unauthenticated. It does not test accounts, checkout, order
  placement, order history, admin screens, or payment providers.
- Link checking confirms same-origin URLs return a successful HTTP response.
  It excludes `/api/*` and `/auth/signout` and does not validate every URL
  fragment.
- Local runs use `.env.local` when present. With Supabase configured they read
  the live catalog; without it, the app falls back to the local catalog.
- Deployed runs read the production catalog. They never write to it.
- The suite is not wired into GitHub Actions. CI still runs
  `lint → typecheck → test → build`; run the smoke tests locally before and
  after deployments.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Python Playwright was not found` | Install it with the commands above, or set `E2E_PYTHON` |
| Browser executable missing | Run `py -3.12 -m playwright install chromium` |
| `--skip-build was used but no production build exists` | Run `npm run build` first |
| Local server never becomes ready | Inspect `e2e/artifacts/server.log` and run `npm run build` directly |
| Port already in use | Pass `--port 3200` (or another free port) |
| Deployed run is slow | Link crawling makes remote runs take a few minutes; this is expected |
| A deployment test fails after an intentional catalog change | Update the expected counts and category names in `e2e/smoke.py` |
