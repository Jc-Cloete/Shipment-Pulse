import { testIds } from "@starter/core";
import {
  Button,
  FormActions,
  Panel,
  SectionHeader,
  SelectField,
  Stack,
  TextInput,
} from "@starter/ui-mobile";
import { useState, type ReactNode } from "react";
import type { ProofOfDeliveryValues } from "./driver-types";

export type ProofOfDeliveryFormProps = {
  readonly onSubmit: (values: ProofOfDeliveryValues) => Promise<void>;
  readonly pending?: boolean | undefined;
};

export function ProofOfDeliveryForm({
  onSubmit,
  pending = false,
}: ProofOfDeliveryFormProps): ReactNode {
  const [recipientName, setRecipientName] = useState("");
  const [confirmationType, setConfirmationType] =
    useState<ProofOfDeliveryValues["confirmationType"]>("signature_on_file");
  const [error, setError] = useState<string>();

  return (
    <Panel
      header={
        <SectionHeader
          description="Capture demo-safe delivery confirmation without camera or location permissions."
          title="Proof of delivery"
        />
      }
      variant="workflow"
    >
      <Stack gap="sm">
        <TextInput
          editable={!pending}
          helpText="Use the receiver or store contact name."
          id="driver-pod-recipient"
          label="Recipient name"
          onChangeText={setRecipientName}
          testID={testIds.driver.podRecipientInput}
          value={recipientName}
          {...(error === undefined ? {} : { error })}
        />
        <SelectField
          id="driver-pod-confirmation"
          label="Confirmation type"
          onValueChange={(value) => {
            setConfirmationType(value as ProofOfDeliveryValues["confirmationType"]);
          }}
          options={proofConfirmationOptions.map((option) => ({ ...option, disabled: pending }))}
          value={confirmationType}
        />
        <FormActions label="Proof of delivery actions">
          <Button
            accessibilityLabel="Submit proof"
            loading={pending}
            onPress={() => {
              const safeRecipientName = recipientName.trim();

              if (safeRecipientName.length === 0) {
                setError("Recipient is required.");
                return;
              }

              setError(undefined);
              void onSubmit({
                confirmationType,
                recipientName: safeRecipientName,
              });
            }}
            testID={testIds.driver.submitPodButton}
          >
            Submit proof
          </Button>
        </FormActions>
      </Stack>
    </Panel>
  );
}

const proofConfirmationOptions = [
  { label: "Signature on file", value: "signature_on_file" },
  { label: "Photo confirmed", value: "photo_confirmed" },
] as const;
