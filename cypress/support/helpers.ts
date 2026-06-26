// Reusable API stub helpers for component-style tests.

interface PortfolioStub {
  id: number;
  name: string;
  cashBalance: number;
  totalValue: number;
  totalPnl: number;
  positions: object[];
}

/**
 * Stubs GET /api/portfolios with the provided payload.
 * Must be called BEFORE cy.visit() so the intercept is in place
 * when the page fires its initial data fetch.
 *
 * Returns the chainable intercept so callers can add .as("alias").
 */
export function stubPortfoliosApi(portfolios: PortfolioStub[]) {
  return cy.intercept("GET", "/api/portfolios", {
    statusCode: 200,
    body: portfolios,
  });
}