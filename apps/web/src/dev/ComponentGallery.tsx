import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingState,
  Stack,
  TextInput,
} from "@starter/ui-web";
import type { ReactNode } from "react";

export function ComponentGallery(): ReactNode {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Button>Primary action</Button>
        <Button variant="secondary">Secondary action</Button>
        <Button loading>Saving</Button>
        <IconButton icon="archive" label="Archive item" variant="secondary" />
      </Stack>
      <TextInput id="gallery-name" label="Project name" helpText="Shared text input fixture." />
      <EmptyState title="Empty state" description="No records are available." />
      <ErrorState title="Error state" description="Retry the operation." />
      <LoadingState title="Loading state" description="Fetching records." />
    </Stack>
  );
}
