import { testIds } from "@starter/core";
import { Button, Stack, TextInput, ValidationMessage } from "@starter/ui-mobile";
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
  const [error, setError] = useState<string>();

  return (
    <Stack gap="sm">
      <TextInput
        editable={!pending}
        id="driver-pod-recipient"
        label="Recipient name"
        onChangeText={setRecipientName}
        testID={testIds.driver.podRecipientInput}
        value={recipientName}
      />
      <TextInput
        editable={!pending}
        id="driver-pod-confirmation"
        label="Confirmation type"
        value="signature_on_file"
      />
      <ValidationMessage>{error}</ValidationMessage>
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
            confirmationType: "signature_on_file",
            recipientName: safeRecipientName,
          });
        }}
        testID={testIds.driver.submitPodButton}
      >
        Submit proof
      </Button>
    </Stack>
  );
}
