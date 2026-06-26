# Part 1 — Findings

Three distinct issues were found and fixed. Each is described below with its symptom, root cause, the layer where the fix belongs, and how I verified the fix.

---

## Issue 1 — P&L sign is inverted (App bug)

**Symptom:**  
The test `shows a gaining position with the gain style, not the loss style` failed with:
```
expected '<td.pnl-loss>' to have class 'pnl-gain'
```
AAPL (cost $120.00, current $150.25) is a profitable position, but the API returned a negative P&L, causing the frontend to apply the red `pnl-loss` style.

**Root cause:**  
In `app/server.js`, the `positionPnl` function had cost basis and current price swapped:
```js
// Wrong — returns negative value for a gain
return (p.costBasis - p.currentPrice) * p.quantity;
```

**Fix location:** `app/server.js` line 49  
```js
// Correct
return (p.currentPrice - p.costBasis) * p.quantity;
```

**Verification:** After the fix, the API returns `+3025` for AAPL. The frontend applies `pnl-gain`, and the test passes.

---

## Issue 2 — Intercept registered after `cy.visit()` (Test bug)

**Symptom:**  
The test `renders mocked portfolios from a stubbed API (component-style)` failed with:
```
Expected to find content: 'Mocked Fund' within the selector: '[data-cy="portfolio-name"]' but never did.
```
The UI showed the real seeded data ("Growth Fund A") instead of the fixture.

**Root cause:**  
`cy.intercept` was called **after** `cy.visit("/")`. The browser fires `GET /api/portfolios` during page load; by the time the intercept was registered, the real response had already been received and rendered. The stub was never applied.

**Fix location:** `cypress/e2e/dashboard.cy.ts` — mocked portfolios test  
Moved `cy.intercept` (via the `stubPortfoliosApi` helper) **before** `cy.visit()`, then added `cy.wait("@list")` before asserting to ensure the stub response was actually consumed.

**Verification:** The UI now renders "Mocked Fund" with one portfolio entry.

---

## Issue 3 — DOM value captured outside Cypress chain (Test bug)

**Symptom:**  
The test `creates a portfolio and confirms the saved status` failed with:
```
AssertionError: expected undefined to equal 'Saved'
```

**Root cause:**  
The test read the status element's text into a plain JS variable inside `.then()` (which is async/queued), but then asserted on that variable synchronously *outside* the chain. Cypress queues `.then()` for later; the synchronous `expect(statusText).to.eq("Saved")` ran immediately — before the `.then()` executed and before the POST had resolved. `statusText` was always `undefined`.

**Fix location:** `cypress/e2e/dashboard.cy.ts` — save status test  
- Added `cy.intercept("POST", "/api/portfolios").as("create")` before `cy.visit()` to capture the network alias.
- After clicking submit, `cy.wait("@create")` blocks until the 600 ms server response resolves.
- Asserted directly in the Cypress chain: `cy.get('[data-cy="status"]').should("have.text", "Saved")` — no JS variable needed.

**Verification:** The test now waits for the network round-trip and correctly asserts the final "Saved" status text.
