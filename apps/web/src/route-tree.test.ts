import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "./route-tree.js";

type RouteMatchSummary = {
  readonly globalNotFound: boolean;
  readonly routeId: string;
};

function matchesFor(pathname: string): Array<RouteMatchSummary> {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [pathname] }),
    routeTree,
  });

  return router.matchRoutes(pathname, {}).map((match) => ({
    globalNotFound: match.globalNotFound === true,
    routeId: match.routeId,
  }));
}

describe("web route tree", () => {
  it("routes the public docs case study outside the protected app shell", () => {
    const matches = matchesFor("/docs");

    expect(matches).toContainEqual(
      expect.objectContaining({
        globalNotFound: false,
        routeId: "/docs",
      }),
    );
    expect(matches.some((match) => match.routeId.startsWith("/app"))).toBe(false);
    expect(matches.some((match) => match.globalNotFound)).toBe(false);
  });

  it("routes Clerk sign-in callback paths through the sign-in surface", () => {
    const matches = matchesFor("/sign-in/sso-callback");

    expect(matches).toContainEqual(
      expect.objectContaining({
        globalNotFound: false,
        routeId: "/sign-in/$",
      }),
    );
    expect(matches.some((match) => match.globalNotFound)).toBe(false);
  });

  it("routes Clerk sign-up callback paths through the sign-up surface", () => {
    const matches = matchesFor("/sign-up/sso-callback");

    expect(matches).toContainEqual(
      expect.objectContaining({
        globalNotFound: false,
        routeId: "/sign-up/$",
      }),
    );
    expect(matches.some((match) => match.globalNotFound)).toBe(false);
  });
});
