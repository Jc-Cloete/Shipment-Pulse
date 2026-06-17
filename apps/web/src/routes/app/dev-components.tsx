import { defaultFeatureFlagsByEnv } from "@starter/feature-flags";
import { Container, ErrorState } from "@starter/ui-web";
import type { ReactNode } from "react";
import { webConfig } from "../../config/env.js";
import { ComponentGallery } from "../../dev/ComponentGallery.js";

export function ComponentGalleryRoute(): ReactNode {
  if (!defaultFeatureFlagsByEnv[webConfig.appEnv].componentGallery) {
    return (
      <Container size="narrow">
        <ErrorState
          title="Component gallery unavailable"
          description="This development route is disabled outside local and test environments."
        />
      </Container>
    );
  }

  return <ComponentGallery />;
}
