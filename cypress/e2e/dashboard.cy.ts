// Portfolio Dashboard — UI tests (Cypress driving the real browser).

import { stubPortfoliosApi } from "../support/helpers";

describe("Portfolio Dashboard", () => {
  beforeEach(() => {
    cy.request("POST", "/api/admin/reset");
  });

  it("renders the seeded portfolios on load", () => {
    cy.visit("/");
    cy.get('[data-cy="portfolio"]').should("have.length", 2);
    cy.contains('[data-cy="portfolio-name"]', "Growth Fund A");
  });

  it("shows a gaining position with the gain style, not the loss style", () => {
    cy.visit("/");
    cy.get('[data-cy="portfolio"][data-id="1"]')
      .find('[data-cy="position-row"][data-symbol="AAPL"]')
      .find('[data-cy="position-pnl"]')
      .should("have.class", "pnl-gain")
      .and("not.have.class", "pnl-loss");
  });

  it("renders mocked portfolios from a stubbed API (component-style)", () => {
    // FIX: intercept registered BEFORE cy.visit so the request fired during
    // page load is captured by the stub instead of hitting the real server.
    stubPortfoliosApi([
      {
        id: 99,
        name: "Mocked Fund",
        cashBalance: 1000,
        totalValue: 1000,
        totalPnl: 0,
        positions: [],
      },
    ]).as("list");

    cy.visit("/");
    cy.wait("@list");

    cy.contains('[data-cy="portfolio-name"]', "Mocked Fund");
    cy.get('[data-cy="portfolio"]').should("have.length", 1);
  });

  it("creates a portfolio and confirms the saved status", () => {
    // FIX: intercept the create request so we can wait for it to resolve
    // before asserting. Assert inside the Cypress chain — never read DOM
    // values into JS variables and assert them synchronously outside.
    cy.intercept("POST", "/api/portfolios").as("create");

    cy.visit("/");

    cy.get('[data-cy="name-input"]').type("Tactical Fund C");
    cy.get('[data-cy="cash-input"]').clear().type("15000");
    cy.get('[data-cy="create-submit"]').click();

    cy.wait("@create");
    cy.get('[data-cy="status"]').should("have.text", "Saved");
  });
});