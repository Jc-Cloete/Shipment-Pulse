import { testIds } from "@starter/core";
import {
  Button,
  FormActions,
  Panel,
  SectionHeader,
  SelectField,
  Stack,
  TextArea,
} from "@starter/ui-mobile";
import { useState, type ReactNode } from "react";
import type { IssueReportValues } from "./driver-types";

export type IssueReportFormProps = {
  readonly onSubmit: (values: IssueReportValues) => Promise<void>;
  readonly pending?: boolean | undefined;
};

export function IssueReportForm({ onSubmit, pending = false }: IssueReportFormProps): ReactNode {
  const [description, setDescription] = useState("");
  const [kind, setKind] = useState<IssueReportValues["kind"]>("traffic_delay");
  const [severity, setSeverity] = useState<IssueReportValues["severity"]>("medium");
  const [error, setError] = useState<string>();

  return (
    <Panel
      header={
        <SectionHeader
          description="Queue a safe dispatcher-visible exception from the road."
          title="Report issue"
        />
      }
      variant="workflow"
    >
      <Stack gap="sm">
        <SelectField
          id="driver-issue-kind"
          label="Issue kind"
          onValueChange={(value) => {
            setKind(value as IssueReportValues["kind"]);
          }}
          options={issueKindOptions.map((option) => ({ ...option, disabled: pending }))}
          value={kind}
        />
        <SelectField
          id="driver-issue-severity"
          label="Severity"
          onValueChange={(value) => {
            setSeverity(value as IssueReportValues["severity"]);
          }}
          options={issueSeverityOptions.map((option) => ({ ...option, disabled: pending }))}
          value={severity}
          variant="danger"
        />
        <TextArea
          editable={!pending}
          helpText="Keep notes short and safe for dispatch."
          id="driver-issue-note"
          label="Issue note"
          maxLength={160}
          onChangeText={setDescription}
          value={description}
          variant="operational"
          {...(error === undefined ? {} : { error })}
        />
        <FormActions label="Report issue actions">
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
                kind,
                severity,
              });
            }}
            testID={testIds.driver.reportIssueButton}
            variant="secondary"
          >
            Report issue
          </Button>
        </FormActions>
      </Stack>
    </Panel>
  );
}

const issueKindOptions = [
  { label: "Traffic delay", value: "traffic_delay" },
  { label: "Address issue", value: "address_issue" },
  { label: "Temperature alert", value: "temperature_alert" },
] as const;

const issueSeverityOptions = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
] as const;
