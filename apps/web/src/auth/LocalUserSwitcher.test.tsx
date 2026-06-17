// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LocalAuthProvider } from "./local-auth.js";
import { LocalUserSwitcher, shouldShowLocalUserSwitcher } from "./LocalUserSwitcher.js";

afterEach(cleanup);

describe("shouldShowLocalUserSwitcher", () => {
  it("shows local users only in local and test environments", () => {
    expect(shouldShowLocalUserSwitcher("local")).toBe(true);
    expect(shouldShowLocalUserSwitcher("test")).toBe(true);
    expect(shouldShowLocalUserSwitcher("staging")).toBe(false);
    expect(shouldShowLocalUserSwitcher("production")).toBe(false);
  });

  it("renders customer, admin, and driver role choices", () => {
    render(
      <LocalAuthProvider>
        <LocalUserSwitcher />
      </LocalAuthProvider>,
    );

    expect(screen.getByRole("button", { name: "Riley Customer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Avery Dispatcher" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Maya Driver" })).toBeInTheDocument();
  });
});
