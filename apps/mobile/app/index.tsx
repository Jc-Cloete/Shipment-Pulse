import { Redirect } from "expo-router";
import type { ReactNode } from "react";

export default function IndexRoute(): ReactNode {
  return <Redirect href="/(app)/home" />;
}
