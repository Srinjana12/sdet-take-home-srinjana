# Part 2b — CI & Alerting Design

## 1. Running this suite in GitHub Actions on every PR

```yaml
name: Cypress E2E

on:
  pull_request:
  push:
    branches: [main]

jobs:
  e2e:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Install Cypress binary
        run: npx cypress install

      - name: Run tests
        run: npm test

      - name: Upload screenshots on failure
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: cypress-screenshots
          path: cypress/screenshots
          retention-days: 7
```

**Key decisions:**

- `npm ci` instead of `npm install` for deterministic installs in CI.
- `npm test` uses `start-server-and-test`, which starts the Node API, waits for it to respond, then runs Cypress — no manual server management needed.
- Screenshots are uploaded as artifacts only on failure, keeping passing runs clean.
- `actions/setup-node` with `cache: npm` speeds up dependency installs on repeat runs.

---

## 2. Reporting failures to Slack without alert fatigue

**When to fire:**  
Only notify on the `main` branch or when a PR check transitions from passing to failing. Do not notify on every failing PR push — developers expect iteration. A job-level `if: failure()` step combined with a branch filter handles this cleanly.

**What to include in the summary:**

```
❌ E2E suite failed on main (commit abc1234 by @srinjana)
  • 3 tests failed / 4 total
  • Spec: dashboard.cy.ts
  • Failing tests:
      - shows a gaining position with the gain style, not the loss style
      - renders mocked portfolios from a stubbed API (component-style)
      - creates a portfolio and confirms the saved status
  • Screenshots: <link to CI artifacts>
  • Run: <link to GitHub Actions run>
```

The Slack step in the workflow:

```yaml
      - name: Notify Slack on failure
        if: failure() && github.ref == 'refs/heads/main'
        uses: slackapi/slack-github-action@v1
        with:
          payload: |
            {
              "text": ":x: E2E suite failed on `main` — <${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}|View run>"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
```

**Deduplication strategy:**  
- Flaky tests (intermittent failures on the same test across unrelated PRs) should be tracked in a dedicated `#flaky-tests` channel separate from `#ci-failures`. A flaky test that fails on main 3 times in a row without a code change is quarantined and filed as a bug it does not keep paging the team.
- Use Slack thread replies for subsequent failures on the same run/branch rather than new top-level messages, so the channel doesn't flood during an outage.
- Add a "resolved" emoji reaction to the original Slack message when the next successful run on the same branch completes, this closes the loop without a separate message.
