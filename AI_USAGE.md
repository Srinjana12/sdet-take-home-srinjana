# AI Usage

## Tools Used

- **Claude (claude-sonnet-4-6 via Claude Code CLI)** — used throughout the exercise.

---

## How I Used It

**Diagnosis (Part 1):**  
I read through the test file and server code myself first to identify the three bugs before involving AI. I then used Claude to confirm my diagnosis and to sanity check that the fixes I had in mind were correct  specifically the Cypress ordering constraint (intercept before visit) and the async chain issue with `.then()`.

**Implementation:**  
Claude applied the code edits: fixing the P&L operand swap in `server.js`, rewriting the two broken tests in `dashboard.cy.ts`, and creating the `helpers.ts` stub utility. I reviewed each change before accepting it.

**Written files (Part 2):**  
Claude drafted the initial versions of `FINDINGS.md`, `DESIGN.md`, and `SUBMISSION.md`. I reviewed the content for accuracy, adjusted the Slack deduplication strategy based on my own experience with alert fatigue, and verified that the GitHub Actions YAML is syntactically correct and matches the project's actual scripts.

---

## What I Verified Independently

- Ran `npm test` before and after changes to confirm the suite went from 3 failing to 4 passing.
- Read the full diff of every file change to ensure nothing was introduced that I didn't understand or agree with.
- Confirmed the `stubPortfoliosApi` helper is actually imported and used in the test (not just created and forgotten).
- Verified the YAML workflow uses `npm ci` and the correct `start-server-and-test` script name from `package.json`.

---

## Honest Assessment

AI accelerated the mechanical parts (applying known fixes, formatting markdown). The diagnostic reasoning and identifying which layer each bug belonged to and why was done by me first. I would not have submitted a fix I couldn't explain from first principles.
