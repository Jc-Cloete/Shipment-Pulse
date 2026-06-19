import { Container, Icon, type IconName } from "@starter/ui-web";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import styles from "./docs.module.css";

type OutcomeStat = {
  readonly label: string;
  readonly value: string;
};

type JourneyMoment = {
  readonly body: string;
  readonly icon: IconName;
  readonly label: string;
  readonly signal: string;
  readonly title: string;
};

type ProofRow = {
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
  { label: "product-layer build", value: "8-10h" },
  { label: "primary web routes", value: "4" },
  { label: "driver mobile flow", value: "1" },
  { label: "backend authority", value: "Convex" },
];

const journeyMoments: readonly JourneyMoment[] = [
  {
    body: "The customer sees the shipment, risk state, route, checkpoints, timeline, and proof-of-delivery status without internal dispatch notes leaking through.",
    icon: "package",
    label: "Customer",
    signal: "/app/shipments and customer detail",
    title: "Visibility without internal noise",
  },
  {
    body: "Dispatch sees the operational picture: exceptions, assignment state, ETA pressure, internal notes, and customer-visible status controls.",
    icon: "clipboard",
    label: "Dispatch",
    signal: "/app/admin/operations and admin console",
    title: "A control surface for triage",
  },
  {
    body: "The driver flow handles assigned work, checkpoint completion, issue reporting, and demo-safe proof of delivery from mobile.",
    icon: "truck",
    label: "Driver",
    signal: "Expo driver companion",
    title: "Field updates close the loop",
  },
  {
    body: "Convex owns the shipment state and membership checks. Typed contracts and safe telemetry make the journey inspectable without raw private payloads.",
    icon: "shieldCheck",
    label: "System",
    signal: "Schema, route map, tests, verify gate",
    title: "The backend is the source of truth",
  },
];

const proofRows: readonly ProofRow[] = [
  {
    body: "The demo uses logistics tables for shipments, checkpoints, events, exceptions, route geometries, memberships, and proofs of delivery.",
    icon: "layers",
    proof: "Generated schema summary and Convex model tests",
    title: "Real data model",
  },
  {
    body: "Customer, admin, and driver access is enforced through backend membership checks rather than route visibility alone.",
    icon: "shieldCheck",
    proof: "Convex model helpers and role-access tests",
    title: "Role boundaries hold at the model layer",
  },
  {
    body: "Route geometry is provider-backed when available. If a route cannot be established, the app says so instead of drawing a fake line.",
    icon: "route",
    proof: "Route establishment tests and map behavior",
    title: "Truthful maps",
  },
  {
    body: "The default gate checks generated docs, source policy, package boundaries, formatting, lint, types, unit tests, and secret scanning.",
    icon: "check",
    proof: "./scripts/verify",
    title: "Verification is part of the workflow",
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
              A working logistics control-tower slice built in an 8-10 hour product pass on top of
              my own rapid-development baseline.
            </p>
            <p className={styles["heroNote"]}>
              I wanted one believable shipment journey: customer visibility, dispatcher triage,
              driver updates, backend rules, and proof that the pieces are wired together.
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
          <JourneyComposite />
        </section>

        <section className={styles["caseOutcome"]} aria-label="Case study outcome summary">
          <div>
            <p className={styles["eyebrow"]}>Outcome</p>
            <h2>A small slice with real operational shape</h2>
          </div>
          <p>
            Shipment Pulse shows enough of a logistics product to judge the engineering behind it:
            scoped roles, real state transitions, honest route behavior, mobile updates, and a
            verification loop. It is deliberately not a full TMS or a capacity benchmark.
          </p>
        </section>

        <section className={styles["storySection"]} id="story">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Why this slice</p>
            <h2>The senior choice was scope, not volume</h2>
          </div>
          <div className={styles["storyGrid"]}>
            <div className={styles["storyCopy"]}>
              <p>
                I built this while applying for full-stack roles and having current conversations in
                South African logistics. The useful demo was not a huge list of screens. It was one
                operational loop that had to hold together.
              </p>
              <p>
                The baseline template already handled the slow setup work: strict TypeScript, web
                and mobile apps, Convex and Clerk boundaries, local auth, generated docs, and the
                verification gate. That let the product pass focus on decisions, not scaffolding.
              </p>
            </div>
            <aside className={styles["choicePanel"]}>
              <h3>What I chose to prove</h3>
              <ul>
                <li>A customer can understand shipment risk without seeing internal operations.</li>
                <li>Dispatch can triage exceptions and update the customer-facing story.</li>
                <li>
                  A driver update can move state through the system instead of living in a mock.
                </li>
              </ul>
            </aside>
          </div>
        </section>

        <section className={styles["journeySection"]}>
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Shipment journey</p>
            <h2>One shipment, four views, one source of truth</h2>
          </div>
          <div className={styles["journeyRail"]}>
            {journeyMoments.map((moment) => (
              <section className={styles["journeyMoment"]} key={moment.title}>
                <span className={styles["journeyIcon"]}>
                  <Icon aria-hidden="true" name={moment.icon} size={18} />
                </span>
                <div>
                  <span className={styles["journeyLabel"]}>{moment.label}</span>
                  <h3>{moment.title}</h3>
                  <p>{moment.body}</p>
                  <strong>{moment.signal}</strong>
                </div>
              </section>
            ))}
          </div>
        </section>

        <section className={styles["proofSection"]} id="proof">
          <div className={styles["proofIntro"]}>
            <p className={styles["eyebrow"]}>Proof</p>
            <h2>The demo runs on real roles, shipment state, and route rules</h2>
            <p>
              This is the part I would expect a senior reviewer to care about. The screen design is
              useful only because the product has backend rules behind it.
            </p>
          </div>
          <div className={styles["proofList"]}>
            {proofRows.map((item) => (
              <section className={styles["proofRow"]} key={item.title}>
                <span className={styles["proofIcon"]}>
                  <Icon aria-hidden="true" name={item.icon} size={18} />
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                  <strong>{item.proof}</strong>
                </div>
              </section>
            ))}
          </div>
        </section>

        <section className={styles["architectureSection"]} id="architecture">
          <div className={styles["architectureCopy"]}>
            <p className={styles["eyebrow"]}>How it moved quickly</p>
            <h2>The template created room for product work</h2>
            <p>
              The template was not part of the 8-10 hour product window. It was a personal
              experiment I had already been building to make coding-agent work safer: stronger
              boundaries, explicit docs, typed contracts, repeatable startup, and mechanical checks.
            </p>
            <p>
              Shipment Pulse was the field test. The result was useful, and it also showed clear
              areas for large improvements.
            </p>
          </div>
          <div className={styles["buildSequence"]}>
            <h3>Product time went here</h3>
            <ol>
              <li>Product spec and implementation plan.</li>
              <li>Shared shipment contracts and Convex model rules.</li>
              <li>Customer, admin, and driver workflows on the same state.</li>
              <li>Verification, route maps, generated docs, and deployment fixes.</li>
            </ol>
          </div>
        </section>

        <section className={styles["evidenceSection"]} id="evidence">
          <div className={styles["evidenceColumn"]}>
            <p className={styles["eyebrow"]}>Evidence</p>
            <h2>Receipts worth checking</h2>
            <ul>
              <li>
                Generated route map includes the public docs page and protected product routes.
              </li>
              <li>Generated schema summary shows the logistics tables and indexes.</li>
              <li>
                Backend tests cover role access, state changes, assignment, exceptions, and proof of
                delivery.
              </li>
              <li>
                The default verification gate covers format, lint, types, tests, source policy,
                dependency policy, and secret scanning.
              </li>
            </ul>
          </div>
          <div className={styles["evidenceColumn"]}>
            <p className={styles["eyebrow"]}>Limits</p>
            <h2>What I am not claiming</h2>
            <ul>
              <li>This is not a complete logistics platform.</li>
              <li>
                Carrier integrations, billing, document storage, and production observability are
                separate work.
              </li>
              <li>Exact capacity claims need load testing and provider-plan evidence.</li>
              <li>The scaling story is architectural posture, not a published benchmark.</li>
            </ul>
          </div>
        </section>

        <section className={styles["inspectSection"]} id="inspect">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Inspect it</p>
            <h2>Open the working surfaces</h2>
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

function JourneyComposite(): ReactNode {
  return (
    <aside aria-label="Shipment Pulse demo journey" className={styles["journeyComposite"]}>
      <div className={styles["compositeHeader"]}>
        <span>SP-DEMO-1001</span>
        <strong>Cape Town Depot to Stellenbosch Store</strong>
      </div>
      <div className={styles["browserMock"]}>
        <div className={styles["mockBar"]}>
          <span />
          <span />
          <span />
        </div>
        <div className={styles["mockToolbar"]}>
          <strong>Customer shipment detail</strong>
          <span>Risk: medium</span>
        </div>
        <div className={styles["mockRoute"]}>
          <span className={styles["routeNodeComplete"]} />
          <span className={styles["routeLine"]} />
          <span className={styles["routeNodeActive"]} />
          <span className={styles["routeLine"]} />
          <span className={styles["routeNodePending"]} />
        </div>
        <div className={styles["mockRows"]}>
          <span>Booked</span>
          <span>Checkpoint completed</span>
          <span>Exception acknowledged</span>
        </div>
      </div>
      <div className={styles["compositeLower"]}>
        <div className={styles["phoneMock"]}>
          <span className={styles["phoneSpeaker"]} />
          <strong>Driver</strong>
          <p>Next stop: Stellenbosch Store</p>
          <span className={styles["mockButton"]}>Complete checkpoint</span>
        </div>
        <div className={styles["traceMock"]}>
          <span>Safe trace</span>
          <strong>shipment.state.updated</strong>
          <p>status, risk, checkpoint count, exception count</p>
        </div>
      </div>
    </aside>
  );
}
