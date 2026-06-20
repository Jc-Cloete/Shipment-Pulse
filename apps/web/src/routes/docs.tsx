import { Container, Icon, type IconName } from "@starter/ui-web";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import styles from "./docs.module.css";

type OutcomeStat = {
  readonly label: string;
  readonly value: string;
};

type JourneyBeat = {
  readonly body: string;
  readonly icon: IconName;
  readonly label: string;
  readonly signal: string;
  readonly title: string;
};

type ProofPoint = {
  readonly body: string;
  readonly icon: IconName;
  readonly proof: string;
  readonly title: string;
};

type ProductLink = {
  readonly description: string;
  readonly icon: IconName;
  readonly label: string;
  readonly to: "/app/shipments" | "/app/admin/operations" | "/sign-in";
};

const outcomeStats: readonly OutcomeStat[] = [
  { label: "hands-on product work", value: "8-10h" },
  { label: "web routes", value: "4" },
  { label: "driver mobile flow", value: "1" },
  { label: "backend state", value: "Convex" },
];

const journeyBeats: readonly JourneyBeat[] = [
  {
    body: "A customer can see shipment status, risk, route progress, timeline, and proof-of-delivery state without internal dispatch detail leaking through.",
    icon: "package",
    label: "Customer",
    signal: "/app/shipments and customer detail",
    title: "A clean shipment view",
  },
  {
    body: "Dispatch gets a control surface for exceptions, assignment, ETA pressure, internal notes, and customer-visible updates.",
    icon: "clipboard",
    label: "Operations",
    signal: "/app/admin/operations and admin console",
    title: "Triage where the work happens",
  },
  {
    body: "The mobile driver flow handles assigned work, checkpoint completion, issue reporting, and demo-safe proof of delivery.",
    icon: "truck",
    label: "Driver",
    signal: "Expo driver companion",
    title: "Field updates move real state",
  },
  {
    body: "Convex owns persistence, derived shipment state, and membership checks. The screens read from the same shipment record.",
    icon: "shieldCheck",
    label: "Backend",
    signal: "Schema, model helpers, route map, tests",
    title: "The record stays consistent",
  },
];

const proofPoints: readonly ProofPoint[] = [
  {
    body: "Shipment rows, checkpoints, exceptions, proof of delivery, route data, memberships, and event records live behind the app.",
    icon: "layers",
    proof: "Generated schema summary and Convex model tests",
    title: "The data model is real",
  },
  {
    body: "Customer, admin, and driver access is checked at the model layer. Route visibility is not treated as authorization.",
    icon: "shieldCheck",
    proof: "Membership helpers and role-access coverage",
    title: "Role boundaries are enforced",
  },
  {
    body: "The default check runs source policy, generated docs checks, formatting, linting, types, tests, dependency policy, and secret scanning.",
    icon: "check",
    proof: "./scripts/verify",
    title: "The checks run before shipping",
  },
];

const productLinks: readonly ProductLink[] = [
  {
    description: "Start from the customer shipment surface.",
    icon: "package",
    label: "Customer portal",
    to: "/app/shipments",
  },
  {
    description: "Open the dispatcher control surface.",
    icon: "clipboard",
    label: "Operations board",
    to: "/app/admin/operations",
  },
  {
    description: "Sign in, choose a demo role, and inspect protected routes.",
    icon: "userCheck",
    label: "Demo access",
    to: "/sign-in",
  },
];

export function DocsRoute(): ReactNode {
  return (
    <Container size="wide">
      <article className={styles["docsRoute"]}>
        <section className={styles["hero"]}>
          <div className={styles["heroCopy"]}>
            <p className={styles["eyebrow"]}>Public case study</p>
            <h1>Shipment Pulse</h1>
            <p className={styles["heroLead"]}>
              A logistics control-tower demo built in 8-10 hours of hands-on product work on top of
              a starter system I had already built.
            </p>
            <p className={styles["heroNote"]}>
              The starter system is not counted in that window. The point here is what could be
              built once setup, typed boundaries, local startup, and automated checks were already
              in place.
            </p>
            <div className={styles["statStrip"]} aria-label="Case study outcome">
              {outcomeStats.map((stat) => (
                <div className={styles["stat"]} key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
            <div aria-label="Case study shortcuts" className={styles["actions"]}>
              <Link className={styles["primaryAction"]} to="/sign-in">
                <Icon aria-hidden="true" name="userCheck" size={18} />
                <span>Open demo</span>
              </Link>
              <a className={styles["secondaryAction"]} href="#story">
                <Icon aria-hidden="true" name="route" size={18} />
                <span>Read story</span>
              </a>
              <a className={styles["secondaryAction"]} href="#proof">
                <Icon aria-hidden="true" name="shieldCheck" size={18} />
                <span>Check proof</span>
              </a>
            </div>
          </div>
          <ScreenshotStack />
        </section>

        <section className={styles["narrativeSection"]} id="story">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>The short version</p>
            <h2>A narrow logistics story, wired end to end.</h2>
          </div>
          <div className={styles["narrativeCopy"]}>
            <p>
              Shipment Pulse follows one believable operating loop: a customer wants to know what is
              happening, dispatch needs to act on exceptions, and the driver has to move the journey
              forward from the field.
            </p>
            <p>
              That is the part I cared about proving. The product pass focused on the shape of the
              work, the role boundaries, and the state changes behind the screens.
            </p>
          </div>
        </section>

        <section className={styles["journeySection"]}>
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Shipment journey</p>
            <h2>One shipment record, different responsibilities.</h2>
          </div>
          <div className={styles["journeyGrid"]}>
            {journeyBeats.map((beat) => (
              <section className={styles["journeyBeat"]} key={beat.title}>
                <span className={styles["beatIcon"]}>
                  <Icon aria-hidden="true" name={beat.icon} size={18} />
                </span>
                <span className={styles["beatLabel"]}>{beat.label}</span>
                <h3>{beat.title}</h3>
                <p>{beat.body}</p>
                <strong>{beat.signal}</strong>
              </section>
            ))}
          </div>
        </section>

        <section className={styles["splitSection"]}>
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>How it moved quickly</p>
            <h2>The starter system kept the build focused.</h2>
          </div>
          <div className={styles["splitCopy"]}>
            <p>
              The template was not part of the 8-10 hour product window. It already provided strict
              TypeScript, web and mobile apps, Convex and Clerk boundaries, local startup, generated
              docs, and automated checks.
            </p>
            <p>
              That changed the kind of work left to do. The product work went into shipment
              contracts, role behavior, customer and dispatch routes, mobile driver interactions,
              and the evidence around them.
            </p>
          </div>
        </section>

        <section className={styles["proofSection"]} id="proof">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Proof</p>
            <h2>The screens are backed by rules.</h2>
            <p>
              The screenshots matter because there is a working product slice behind them. The
              useful proof is in the state model, access rules, and repeatable checks.
            </p>
          </div>
          <div className={styles["proofGrid"]}>
            {proofPoints.map((point) => (
              <section className={styles["proofPoint"]} key={point.title}>
                <span className={styles["beatIcon"]}>
                  <Icon aria-hidden="true" name={point.icon} size={18} />
                </span>
                <h3>{point.title}</h3>
                <p>{point.body}</p>
                <strong>{point.proof}</strong>
              </section>
            ))}
          </div>
        </section>

        <section className={styles["fieldTestSection"]}>
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Field test</p>
            <h2>It worked well enough to be useful.</h2>
          </div>
          <div className={styles["narrativeCopy"]}>
            <p>
              Shipment Pulse was a practical test of whether the starter system could keep a small
              product build moving quickly without losing the basics.
            </p>
            <p>It showed clear areas for large improvements.</p>
          </div>
        </section>

        <section className={styles["boundarySection"]}>
          <div className={styles["boundaryColumn"]}>
            <p className={styles["eyebrow"]}>What I am claiming</p>
            <h2>A working demo with real boundaries.</h2>
            <p>
              The app has real backend state, role-aware product routes, driver mobile workflow,
              route behavior, telemetry boundaries, generated docs, and automated verification.
            </p>
          </div>
          <div className={styles["boundaryColumn"]}>
            <p className={styles["eyebrow"]}>What I am not claiming</p>
            <h2>Not a finished logistics platform.</h2>
            <p>
              Carrier integrations, billing, document storage, production observability, and audited
              capacity numbers are separate work. Exact scale claims need their own load and
              provider-plan evidence.
            </p>
          </div>
        </section>

        <section className={styles["inspectSection"]} id="inspect">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Inspect it</p>
            <h2>Try the demo routes.</h2>
          </div>
          <div className={styles["linkGrid"]}>
            {productLinks.map((item) => (
              <Link className={styles["productLink"]} key={item.label} to={item.to}>
                <span className={styles["productLinkIcon"]}>
                  <Icon aria-hidden="true" name={item.icon} size={20} />
                </span>
                <span>
                  <strong>{item.label}</strong>
                  <span>{item.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </Container>
  );
}

function ScreenshotStack(): ReactNode {
  return (
    <aside aria-label="Shipment Pulse product screenshots" className={styles["screenshotStack"]}>
      <figure className={styles["screenshotFigure"]}>
        <img
          alt="Customer shipment portal showing shipment metrics, filters, shipment list, and route preview in light mode."
          height="900"
          loading="eager"
          src="/docs/screenshots/customer-portal-light.webp"
          width="1440"
        />
        <figcaption className={styles["screenshotLabel"]}>Light mode · customer portal</figcaption>
      </figure>
      <figure
        className={[styles["screenshotFigure"], styles["screenshotFigureInset"]]
          .filter((className) => className !== undefined)
          .join(" ")}
      >
        <img
          alt="Admin operations board showing active shipment metrics, status distribution, exception mix, and SLA risk in dark mode."
          height="900"
          loading="eager"
          src="/docs/screenshots/operations-board-dark.webp"
          width="1440"
        />
        <figcaption className={styles["screenshotLabel"]}>Dark mode · operations board</figcaption>
      </figure>
    </aside>
  );
}
