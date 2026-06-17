// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { webStorage } from "../storage/web-storage.js";
import { LocalAuthProvider } from "./local-auth.js";
import { LocalUserSwitcher, shouldShowLocalUserSwitcher } from "./LocalUserSwitcher.js";

afterEach(() => {
  cleanup();
  webStorage.remove("localAuthUserId");
});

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

  it("marks the selected local user for accessible role switching", () => {
    render(
      <LocalAuthProvider>
        <LocalUserSwitcher />
      </LocalAuthProvider>,
    );

    expect(screen.getByRole("button", { name: "Riley Customer" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Avery Dispatcher" }));

    expect(screen.getByRole("button", { name: "Riley Customer" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: "Avery Dispatcher" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("initializes from the stored local user preference", () => {
    webStorage.write("localAuthUserId", "test-admin");

    render(
      <LocalAuthProvider>
        <LocalUserSwitcher />
      </LocalAuthProvider>,
    );

    expect(screen.getByRole("button", { name: "Avery Dispatcher" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
