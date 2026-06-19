import type { ShipmentGeocodedPlace } from "@starter/domain";
import { TextInput, ValidationMessage } from "@starter/ui-web";
import { useEffect, useId, useState, type ReactNode } from "react";
import type { WebGeocodingProviderConfig } from "../../config/env.js";
import { searchAddressSuggestions } from "./address-geocoding.js";
import styles from "./shipment-components.module.css";

export type AddressAutocompleteProps = {
  readonly "data-testid"?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly error?: string | undefined;
  readonly fetchImpl?: typeof fetch | undefined;
  readonly id: string;
  readonly label: string;
  readonly onQueryChange: (value: string) => void;
  readonly onSelect: (place: ShipmentGeocodedPlace) => void;
  readonly provider: WebGeocodingProviderConfig;
  readonly selectedPlace?: ShipmentGeocodedPlace | undefined;
  readonly value: string;
};

type SearchState = "idle" | "no-results" | "ready" | "searching" | "unavailable";

export function AddressAutocomplete({
  "data-testid": dataTestId,
  disabled = false,
  error,
  fetchImpl,
  id,
  label,
  onQueryChange,
  onSelect,
  provider,
  selectedPlace,
  value,
}: AddressAutocompleteProps): ReactNode {
  const listboxId = useId();
  const [suggestions, setSuggestions] = useState<readonly ShipmentGeocodedPlace[]>([]);
  const [searchState, setSearchState] = useState<SearchState>(
    provider.kind === "none" ? "unavailable" : "idle",
  );

  useEffect(() => {
    if (provider.kind === "none") {
      setSuggestions([]);
      setSearchState("unavailable");
      return undefined;
    }

    if (selectedPlace !== undefined || value.trim().length < 3) {
      setSuggestions([]);
      setSearchState("idle");
      return undefined;
    }

    const abortController = new AbortController();
    setSearchState("searching");

    void searchAddressSuggestions({
      fetchImpl,
      provider,
      query: value,
      signal: abortController.signal,
    })
      .then((nextSuggestions) => {
        if (abortController.signal.aborted) {
          return;
        }

        setSuggestions(nextSuggestions);
        setSearchState(nextSuggestions.length === 0 ? "no-results" : "ready");
      })
      .catch(() => {
        if (!abortController.signal.aborted) {
          setSuggestions([]);
          setSearchState("no-results");
        }
      });

    return () => {
      abortController.abort();
    };
  }, [fetchImpl, provider, selectedPlace, value]);

  return (
    <div
      aria-busy={searchState === "searching" ? true : undefined}
      className={styles["addressAutocomplete"]}
      data-search-state={searchState}
    >
      <TextInput
        autoComplete="off"
        className={styles["addressInput"]}
        disabled={disabled}
        id={id}
        label={label}
        leadingIcon="mapPin"
        onChange={(event) => {
          onQueryChange(event.currentTarget.value);
        }}
        required
        value={value}
        {...(suggestions.length === 0 ? {} : { "aria-controls": listboxId })}
        {...(dataTestId === undefined ? {} : { "data-testid": dataTestId })}
        {...(error === undefined ? {} : { error })}
      />
      {selectedPlace === undefined ? null : (
        <p className={styles["addressSelection"]}>Selected: {selectedPlace.label}</p>
      )}
      {searchState === "unavailable" ? (
        <ValidationMessage id={`${id}-geocoding-unavailable`}>
          Address search is not configured for this environment.
        </ValidationMessage>
      ) : null}
      {searchState === "no-results" ? (
        <ValidationMessage id={`${id}-geocoding-empty`}>
          No address matches found. Try a more specific place name.
        </ValidationMessage>
      ) : null}
      {suggestions.length === 0 ? null : (
        <ul className={styles["addressSuggestions"]} id={listboxId} role="listbox">
          {suggestions.map((suggestion) => (
            <li key={suggestion.providerPlaceId ?? suggestion.label} role="presentation">
              <button
                className={styles["addressSuggestion"]}
                disabled={disabled}
                onClick={() => {
                  onSelect(suggestion);
                }}
                role="option"
                type="button"
              >
                {suggestion.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
