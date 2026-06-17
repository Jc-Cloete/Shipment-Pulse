import { testIds } from "@starter/core";
import {
  Button,
  Container,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
  Stack,
} from "@starter/ui-mobile";
import type { ReactNode } from "react";

const completeCheckpoint = "completeCheckpoint";
const reportException = "reportException";
const submitProofOfDelivery = "submitProofOfDelivery";

export function DriverShipmentDetail(): ReactNode {
  return (
    <Screen>
      <Container>
        <Stack>
          <EmptyState
            title="Driver shipment"
            description="Shipment Pulse driver detail placeholder."
          />
          <Button
            accessibilityLabel="Complete checkpoint"
            testID={testIds.driver.completeCheckpointButton}
          >
            {completeCheckpoint}
          </Button>
          <Button accessibilityLabel="Report issue" testID={testIds.driver.reportIssueButton}>
            {reportException}
          </Button>
          <Button accessibilityLabel="Submit proof" testID={testIds.driver.submitPodButton}>
            {submitProofOfDelivery}
          </Button>
          <LoadingState title="Loading shipment" description="Preparing route details." />
          <ErrorState title="Shipment unavailable" description="Try again shortly." />
        </Stack>
      </Container>
    </Screen>
  );
}
