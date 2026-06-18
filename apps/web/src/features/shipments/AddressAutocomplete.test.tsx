// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import type { ShipmentGeocodedPlace } from "@starter/domain";
import { Screen } from "@starter/ui-web";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AddressAutocomplete } from "./AddressAutocomplete.js";

afterEach(cleanup);

describe("AddressAutocomplete", () => {
  it("keeps the focused location input editable while suggestions are loading", async () => {
    const fetchImpl = vi.fn(
      () =>
        new Promise<Response>(() => {
          // Keep the lookup pending so the test can inspect the searching state.
        }),
    );

    render(
      <Screen>
        <AddressAutocompleteHarness fetchImpl={fetchImpl as unknown as typeof fetch} />
      </Screen>,
    );

    const input = screen.getByRole("textbox", { name: "Origin" });

    input.focus();
    fireEvent.change(input, { target: { value: "Cap" } });

    await waitFor(() => {
      expect(fetchImpl).toHaveBeenCalledTimes(1);
    });

    expect(input).toHaveFocus();
    expect(input).not.toHaveAttribute("readonly");
  });
});

function AddressAutocompleteHarness({
  fetchImpl,
}: {
  readonly fetchImpl: typeof fetch;
}): ReactNode {
  const [value, setValue] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<ShipmentGeocodedPlace>();

  return (
    <AddressAutocomplete
      fetchImpl={fetchImpl}
      id="shipment-origin"
      label="Origin"
      onQueryChange={(nextValue) => {
        setValue(nextValue);
        setSelectedPlace(undefined);
      }}
      onSelect={(place) => {
        setValue(place.label);
        setSelectedPlace(place);
      }}
      provider={{ baseUrl: "https://photon.example.invalid/api", kind: "photon" }}
      selectedPlace={selectedPlace}
      value={value}
    />
  );
}
