import { copy } from "@starter/core";
import { Button, Container, Stack } from "@starter/ui-web";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import styles from "./route-styles.module.css";

export function HomeRoute(): ReactNode {
  return (
    <Container>
      <section className={styles["hero"]}>
        <Stack gap="lg">
          <h1>{copy.appName}</h1>
          <p className={styles["muted"]}>
            A local-first web starter with Convex live data and deterministic auth.
          </p>
          <div className={styles["toolbar"]}>
            <Link to="/app/projects">
              <Button>Open projects</Button>
            </Link>
            <Link to="/sign-in">
              <Button variant="secondary">Sign in</Button>
            </Link>
          </div>
        </Stack>
      </section>
    </Container>
  );
}
