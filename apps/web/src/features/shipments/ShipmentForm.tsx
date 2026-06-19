import { zodResolver } from "@hookform/resolvers/zod";
import { testIds } from "@starter/core";
import {
  shipmentCreateFormSchema,
  shipmentPriorities,
  type ShipmentCreateFormValues,
} from "@starter/domain";
import { Button, Icon, Stack, TextInput, ValidationMessage } from "@starter/ui-web";
import { useEffect, useMemo, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import {
  webConfig,
  type WebGeocodingProviderConfig,
  type WebRouteGeometryProviderConfig,
} from "../../config/env.js";
import { AddressAutocomplete } from "./AddressAutocomplete.js";
import { establishShipmentRoute } from "./shipment-route-establishment.js";
import styles from "./shipment-components.module.css";

export type ShipmentFormProps = {
  readonly formError?: string | undefined;
  readonly fetchImpl?: typeof fetch | undefined;
  readonly geocodingProvider?: WebGeocodingProviderConfig | undefined;
  readonly initialValues?: ShipmentCreateFormValues;
  readonly onCancel?: () => void;
  readonly onSubmit: (values: ShipmentCreateFormValues) => Promise<void>;
  readonly pending?: boolean;
  readonly resetOnSuccessfulSubmit?: boolean;
  readonly routeGeometryProvider?: WebRouteGeometryProviderConfig | undefined;
  readonly submitLabel: string;
};

const defaultShipmentFormValues: ShipmentCreateFormValues = {
  contactReference: "",
  deliveryWindowEnd: "",
  deliveryWindowStart: "",
  destinationName: "",
  originName: "",
  priority: "standard",
};

function toDatetimeLocalValue(value: string): string {
  if (value.trim() === "") {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function toIsoDatetimeValue(value: unknown): string {
  if (typeof value !== "string" || value.trim() === "") {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toISOString();
}

export function ShipmentForm({
  fetchImpl,
  formError,
  geocodingProvider = webConfig.geocodingProvider,
  initialValues = defaultShipmentFormValues,
  onCancel,
  onSubmit,
  pending = false,
  resetOnSuccessfulSubmit = false,
  routeGeometryProvider = webConfig.routeGeometryProvider,
  submitLabel,
}: ShipmentFormProps): ReactNode {
  const localInitialValues = useMemo(
    () => ({
      ...initialValues,
      deliveryWindowEnd: toDatetimeLocalValue(initialValues.deliveryWindowEnd),
      deliveryWindowStart: toDatetimeLocalValue(initialValues.deliveryWindowStart),
    }),
    [initialValues],
  );
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
    watch,
  } = useForm<ShipmentCreateFormValues>({
    defaultValues: localInitialValues,
    resolver: zodResolver(shipmentCreateFormSchema),
  });
  const originName = watch("originName");
  const destinationName = watch("destinationName");
  const originPlace = watch("originPlace");
  const destinationPlace = watch("destinationPlace");
  const routePlan = watch("routePlan");

  useEffect(() => {
    reset(localInitialValues);
  }, [localInitialValues, reset]);

  useEffect(() => {
    if (originPlace === undefined || destinationPlace === undefined) {
      setValue("routePlan", undefined);
      return undefined;
    }

    const abortController = new AbortController();

    void establishShipmentRoute({
      destination: destinationPlace,
      fetchImpl,
      origin: originPlace,
      provider: routeGeometryProvider,
      signal: abortController.signal,
    })
      .then((nextRoutePlan) => {
        if (!abortController.signal.aborted) {
          setValue("routePlan", nextRoutePlan, { shouldValidate: true });
        }
      })
      .catch(() => {
        if (!abortController.signal.aborted) {
          setValue(
            "routePlan",
            {
              provider: routeGeometryProvider.kind,
              reason: "Route provider did not return a drivable route for the selected addresses.",
              status: "unavailable",
            },
            { shouldValidate: true },
          );
        }
      });

    return () => {
      abortController.abort();
    };
  }, [destinationPlace, fetchImpl, originPlace, routeGeometryProvider, setValue]);

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(async (values) => {
          if (values.originPlace === undefined || values.destinationPlace === undefined) {
            if (values.originPlace === undefined) {
              setError("originPlace", {
                message: "Select an origin from address search results.",
                type: "manual",
              });
            }
            if (values.destinationPlace === undefined) {
              setError("destinationPlace", {
                message: "Select a destination from address search results.",
                type: "manual",
              });
            }
            return;
          }

          try {
            await onSubmit(values);
          } catch {
            return;
          }

          if (resetOnSuccessfulSubmit) {
            reset(defaultShipmentFormValues);
          }
        })(event);
      }}
    >
      <Stack gap="md">
        <AddressAutocomplete
          data-testid={testIds.shipments.originInput}
          disabled={pending}
          error={errors.originPlace?.message}
          fetchImpl={fetchImpl}
          id="shipment-origin"
          label="Origin"
          onQueryChange={(value) => {
            setValue("originName", value, { shouldValidate: true });
            setValue("originPlace", undefined, { shouldValidate: true });
          }}
          onSelect={(place) => {
            setValue("originName", place.label, { shouldValidate: true });
            setValue("originPlace", place, { shouldValidate: true });
          }}
          provider={geocodingProvider}
          selectedPlace={originPlace}
          value={originName}
        />
        <AddressAutocomplete
          data-testid={testIds.shipments.destinationInput}
          disabled={pending}
          error={errors.destinationPlace?.message}
          fetchImpl={fetchImpl}
          id="shipment-destination"
          label="Destination"
          onQueryChange={(value) => {
            setValue("destinationName", value, { shouldValidate: true });
            setValue("destinationPlace", undefined, { shouldValidate: true });
          }}
          onSelect={(place) => {
            setValue("destinationName", place.label, { shouldValidate: true });
            setValue("destinationPlace", place, { shouldValidate: true });
          }}
          provider={geocodingProvider}
          selectedPlace={destinationPlace}
          value={destinationName}
        />
        <RoutePlanStatus routePlan={routePlan} />
        <TextInput
          disabled={pending}
          id="shipment-delivery-window-start"
          label="Delivery window start"
          leadingIcon="clock"
          required
          type="datetime-local"
          {...(errors.deliveryWindowStart?.message === undefined
            ? {}
            : { error: errors.deliveryWindowStart.message })}
          {...register("deliveryWindowStart", { setValueAs: toIsoDatetimeValue })}
        />
        <TextInput
          disabled={pending}
          id="shipment-delivery-window-end"
          label="Delivery window end"
          leadingIcon="calendar"
          required
          type="datetime-local"
          {...(errors.deliveryWindowEnd?.message === undefined
            ? {}
            : { error: errors.deliveryWindowEnd.message })}
          {...register("deliveryWindowEnd", { setValueAs: toIsoDatetimeValue })}
        />
        <label className={styles["fieldLabel"]} htmlFor="shipment-priority">
          Priority
          <select
            className={styles["select"]}
            disabled={pending}
            id="shipment-priority"
            {...register("priority")}
          >
            {shipmentPriorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
        <TextInput
          disabled={pending}
          id="shipment-contact-reference"
          label="Contact reference"
          leadingIcon="fileText"
          {...(errors.contactReference?.message === undefined
            ? {}
            : { error: errors.contactReference.message })}
          {...register("contactReference")}
        />
        <ValidationMessage id="shipment-form-error">{formError}</ValidationMessage>
        <div className={styles["formActions"]}>
          <Button
            data-testid={testIds.shipments.submitButton}
            leadingIcon="plus"
            loading={pending}
            type="submit"
          >
            {submitLabel}
          </Button>
          {onCancel === undefined ? null : (
            <Button
              disabled={pending}
              leadingIcon="x"
              onClick={onCancel}
              type="button"
              variant="secondary"
            >
              Cancel
            </Button>
          )}
        </div>
      </Stack>
    </form>
  );
}

function RoutePlanStatus({
  routePlan,
}: {
  readonly routePlan?: ShipmentCreateFormValues["routePlan"] | undefined;
}): ReactNode {
  if (routePlan === undefined) {
    return null;
  }

  if (routePlan.status === "unavailable") {
    return (
      <div className={styles["routePlanStatus"]} data-status="unavailable">
        <strong className={styles["routePlanTitle"]}>
          <Icon aria-hidden="true" name="alert" size={16} />
          <span>Route unavailable</span>
        </strong>
        <span>{routePlan.reason}</span>
      </div>
    );
  }

  return (
    <div className={styles["routePlanStatus"]} data-status="established">
      <strong className={styles["routePlanTitle"]}>
        <Icon aria-hidden="true" name="route" size={16} />
        <span>Route established</span>
      </strong>
      <span>
        {formatDistance(routePlan.distanceMeters)} · {formatDuration(routePlan.durationSeconds)}
      </span>
    </div>
  );
}

function formatDistance(distanceMeters: number): string {
  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

function formatDuration(durationSeconds: number): string {
  return `${Math.max(1, Math.round(durationSeconds / 60)).toString()} min`;
}
