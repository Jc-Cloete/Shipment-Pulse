import { testIds } from "@starter/core";
import { Button, Stack, TextInput, ValidationMessage } from "@starter/ui-mobile";
import { useState, type ReactNode } from "react";
import type { IssueReportValues } from "./driver-types";

export type IssueReportFormProps = {
  readonly onSubmit: (values: IssueReportValues) => Promise<void>;
  readonly pending?: boolean | undefined;
};

export function IssueReportForm({ onSubmit, pending = false }: IssueReportFormProps): ReactNode {
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string>();

  return (
    <Stack gap="sm">
      <TextInput
        editable={!pending}
        id="driver-issue-kind"
        label="Issue kind"
        value="traffic_delay"
      />
      <TextInput editable={!pending} id="driver-issue-severity" label="Severity" value="medium" />
      <TextInput
        editable={!pending}
        id="driver-issue-note"
        label="Issue note"
        multiline
        onChangeText={setDescription}
        value={description}
      />
      <ValidationMessage>{error}</ValidationMessage>
      <Button
        accessibilityLabel="Report issue"
        loading={pending}
        onPress={() => {
          const safeDescription = description.trim();

          if (safeDescription.length < 8) {
            setError("Issue note must be at least 8 characters.");
            return;
          }

          setError(undefined);
          void onSubmit({
            description: safeDescription,
            kind: "traffic_delay",
            severity: "medium",
          });
        }}
        testID={testIds.driver.reportIssueButton}
        variant="secondary"
      >
        Report issue
      </Button>
    </Stack>
  );
}
