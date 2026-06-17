import { zodResolver } from "@hookform/resolvers/zod";
import { testIds } from "@starter/core";
import {
  shipmentCreateFormSchema,
  shipmentPriorities,
  type ShipmentCreateFormValues,
} from "@starter/domain";
import { Button, Stack, TextInput, ValidationMessage } from "@starter/ui-web";
import { useEffect, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import styles from "./shipment-components.module.css";

export type ShipmentFormProps = {
  readonly formError?: string | undefined;
  readonly initialValues?: ShipmentCreateFormValues;
  readonly onCancel?: () => void;
  readonly onSubmit: (values: ShipmentCreateFormValues) => Promise<void>;
  readonly pending?: boolean;
  readonly resetOnSuccessfulSubmit?: boolean;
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

export function ShipmentForm({
  formError,
  initialValues = defaultShipmentFormValues,
  onCancel,
  onSubmit,
  pending = false,
  resetOnSuccessfulSubmit = false,
  submitLabel,
}: ShipmentFormProps): ReactNode {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<ShipmentCreateFormValues>({
    defaultValues: initialValues,
    resolver: zodResolver(shipmentCreateFormSchema),
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(async (values) => {
          await onSubmit(values);

          if (resetOnSuccessfulSubmit) {
            reset(defaultShipmentFormValues);
          }
        })(event);
      }}
    >
      <Stack gap="md">
        <TextInput
          data-testid={testIds.shipments.originInput}
          disabled={pending}
          id="shipment-origin"
          label="Origin"
          required
          {...(errors.originName?.message === undefined
            ? {}
            : { error: errors.originName.message })}
          {...register("originName")}
        />
        <TextInput
          data-testid={testIds.shipments.destinationInput}
          disabled={pending}
          id="shipment-destination"
          label="Destination"
          required
          {...(errors.destinationName?.message === undefined
            ? {}
            : { error: errors.destinationName.message })}
          {...register("destinationName")}
        />
        <TextInput
          disabled={pending}
          id="shipment-delivery-window-start"
          label="Delivery window start"
          required
          {...(errors.deliveryWindowStart?.message === undefined
            ? {}
            : { error: errors.deliveryWindowStart.message })}
          {...register("deliveryWindowStart")}
        />
        <TextInput
          disabled={pending}
          id="shipment-delivery-window-end"
          label="Delivery window end"
          required
          {...(errors.deliveryWindowEnd?.message === undefined
            ? {}
            : { error: errors.deliveryWindowEnd.message })}
          {...register("deliveryWindowEnd")}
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
          {...(errors.contactReference?.message === undefined
            ? {}
            : { error: errors.contactReference.message })}
          {...register("contactReference")}
        />
        <ValidationMessage id="shipment-form-error">{formError}</ValidationMessage>
        <div className={styles["formActions"]}>
          <Button data-testid={testIds.shipments.submitButton} loading={pending} type="submit">
            {submitLabel}
          </Button>
          {onCancel === undefined ? null : (
            <Button disabled={pending} onClick={onCancel} type="button" variant="secondary">
              Cancel
            </Button>
          )}
        </div>
      </Stack>
    </form>
  );
}
