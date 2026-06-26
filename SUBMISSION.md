# Submission Notes

**Candidate:** Srinjana Nag  
**Date:** 2026-06-26

---

## Time Log

| Part      | Task                                                  | Time        |
| --------- | ----------------------------------------------------- | ----------- |
| Setup     | Clone, install, first `npm test` run                  | ~10 min     |
| Part 1    | Read test file, server, diagnose 3 bugs               | ~20 min     |
| Part 1    | Apply fixes, verify all 4 tests pass                  | ~15 min     |
| Part 2a   | Write `stubPortfoliosApi` helper, integrate into test | ~15 min     |
| Part 2b   | Write DESIGN.md (CI workflow + Slack alerting)        | ~20 min     |
| Docs      | Fill FINDINGS.md, SUBMISSION.md, AI_USAGE.md          | ~10 min     |
| **Total** |                                                       | **~90 min** |

---

## Part 2a — Helper Choice

I chose the **fixture stub helper** option: `stubPortfoliosApi()` in `cypress/support/helpers.ts`.

**Rationale:** The most common pattern I'd reach for in a real dashboard test suite is isolating a component from its backend by stubbing the network layer. Having a typed, importable helper for this makes the "register intercept before visit" rule explicit and reusable — future tests can call `stubPortfoliosApi([...])` without remembering the ordering constraint themselves.

The helper is used in the `renders mocked portfolios from a stubbed API` test.

---

## How to Run

```bash
npm install
npx cypress install   # only needed once
npm test              # starts server + runs Cypress headlessly
```

Expected result: **4 passing, 0 failing**.

To open the interactive Cypress runner:
```bash
npm run test:open
```

---

## Notes

- Node 20 was used (instructions say 22/24 preferred; 20 worked cleanly with no compatibility issues).
- No changes were made to `package.json`, `tsconfig.json`, or `cypress.config.ts`.
- The only app-level change is the one-line P&L sign fix in `app/server.js` (documented in FINDINGS.md).
