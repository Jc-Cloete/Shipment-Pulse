import { Container, Icon, ShipmentPulseMark, type IconName } from "@starter/ui-web";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import styles from "./docs.module.css";

type WorkflowSurface = {
  readonly description: string;
  readonly icon: IconName;
  readonly meta: string;
  readonly title: string;
};

type ProofPoint = {
  readonly description: string;
  readonly icon: IconName;
  readonly title: string;
};

type EvidenceGroup = {
  readonly items: readonly string[];
  readonly title: string;
};

type ProductLink = {
  readonly description: string;
  readonly icon: IconName;
  readonly label: string;
  readonly to: "/app/shipments" | "/app/admin/operations" | "/sign-in";
};

const workflowSurfaces: readonly WorkflowSurface[] = [
  {
    description:
      "Customers can create shipments, watch delivery risk, and open a customer-safe detail view.",
    icon: "package",
    meta: "Customer web",
    title: "Shipment visibility",
  },
  {
    description:
      "Dispatch can triage exceptions, assign drivers, adjust customer-visible status, and keep internal notes separate.",
    icon: "clipboard",
    meta: "Admin web",
    title: "Operations control",
  },
  {
    description:
      "Drivers get assigned work, complete checkpoints, report issues, and submit proof of delivery from mobile.",
    icon: "truck",
    meta: "Driver mobile",
    title: "Field workflow",
  },
  {
    description:
      "Convex state, typed contracts, route maps, and local telemetry keep the journey traceable across surfaces.",
    icon: "route",
    meta: "Backend and trace",
    title: "Operational proof",
  },
];

const builtSurfaces: readonly ProofPoint[] = [
  {
    description: "Customer portal, customer detail, admin operations, and admin shipment console.",
    icon: "map",
    title: "Four web product routes",
  },
  {
    description:
      "Driver home, assigned shipments, checkpoint actions, issue reporting, and proof of delivery.",
    icon: "truck",
    title: "Native driver companion",
  },
  {
    description:
      "Shipments, checkpoints, route geometries, events, exceptions, organizations, memberships, and proofs of delivery.",
    icon: "layers",
    title: "Logistics data model",
  },
  {
    description: "Shipment journey events and safe state snapshots for local trace inspection.",
    icon: "gauge",
    title: "Traceable behavior",
  },
];

const realityChecks: readonly ProofPoint[] = [
  {
    description:
      "The primary access paths are indexed in Convex rather than filtered from a static JSON bundle.",
    icon: "layers",
    title: "Real backend state",
  },
  {
    description:
      "Customer, admin, and driver APIs enforce membership or assignment checks in the backend model.",
    icon: "shieldCheck",
    title: "Role boundaries",
  },
  {
    description:
      "Route geometry is provider-backed when available, and the UI shows route unavailable instead of drawing fake lines.",
    icon: "route",
    title: "Truthful maps",
  },
  {
    description:
      "The default gate checks docs, generated contracts, source policy, format, lint, typecheck, and tests.",
    icon: "check",
    title: "Verification loop",
  },
];

const evidenceGroups: readonly EvidenceGroup[] = [
  {
    title: "Product-specific timeline",
    items: [
      "Product spec and implementation plan first.",
      "Domain contracts, local roles, backend model, and Convex API next.",
      "Customer web, admin web, driver mobile, and telemetry followed in focused commits.",
    ],
  },
  {
    title: "Current surface area",
    items: [
      "Public case-study page at /docs.",
      "Protected customer and admin web routes.",
      "Driver-focused mobile routes.",
      "Local trace viewer for operational journeys.",
    ],
  },
  {
    title: "Known limits",
    items: [
      "This is not a complete logistics platform.",
      "Carrier integrations, document storage, billing, and exact load claims need separate work.",
      "Scaling is operational work around provider posture and evidence, not a rewrite of the slice.",
    ],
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
    description: "Sign in to choose a demo role and inspect protected routes.",
    icon: "user",
    label: "Demo sign-in",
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
              A logistics control-tower slice built to test how quickly I could move from product
              spec to working web, mobile, backend, and telemetry surfaces.
            </p>
            <p className={styles["heroNote"]}>
              The timed work was the Shipment Pulse product layer. The baseline underneath it is a
              personal rapid-development template I have been building in my free time, and this was
              a useful field test of where it works and where it still needs sharpening.
            </p>
            <div aria-label="Case study shortcuts" className={styles["actions"]}>
              <Link className={styles["primaryAction"]} to="/sign-in">
                <Icon aria-hidden="true" name="userCheck" size={18} />
                <span>Open demo</span>
              </Link>
              <a className={styles["secondaryAction"]} href="#architecture">
                <Icon aria-hidden="true" name="layers" size={18} />
                <span>Architecture</span>
              </a>
              <a className={styles["secondaryAction"]} href="#evidence">
                <Icon aria-hidden="true" name="fileText" size={18} />
                <span>Evidence</span>
              </a>
            </div>
          </div>
          <WorkflowVisual />
        </section>

        <section className={styles["section"]} id="origin">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Why this exists</p>
            <h2>A focused demo for logistics conversations</h2>
          </div>
          <div className={styles["twoColumn"]}>
            <p>
              I built Shipment Pulse while applying for full-stack engineering roles and having
              current conversations around logistics software in South Africa. I wanted something
              more useful than a generic CRUD sample: a small product that shows how customer
              visibility, dispatch work, driver updates, and backend state fit together.
            </p>
            <p>
              The point of the exercise was also to field-test my own development baseline. The
              template gave me strict TypeScript, web/mobile structure, Convex and Clerk boundaries,
              local auth, generated docs, and verification. That let the hands-on product time go
              into domain modeling, route behavior, and cross-surface integration.
            </p>
          </div>
        </section>

        <section className={styles["section"]} id="built">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>What was built</p>
            <h2>A shipment journey across customer, dispatch, driver, backend, and trace views</h2>
          </div>
          <div className={styles["proofGrid"]}>
            {builtSurfaces.map((item) => (
              <ProofCard item={item} key={item.title} />
            ))}
          </div>
        </section>

        <section className={styles["section"]} id="not-static">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Not a static mockup</p>
            <h2>The screens sit on product-shaped state and backend rules</h2>
          </div>
          <div className={styles["proofGrid"]}>
            {realityChecks.map((item) => (
              <ProofCard item={item} key={item.title} />
            ))}
          </div>
        </section>

        <section className={styles["architectureBand"]} id="architecture">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Architecture</p>
            <h2>The template handled the boring but important parts</h2>
          </div>
          <div className={styles["architectureGrid"]}>
            <div>
              <h3>Baseline</h3>
              <p>
                Vite React web, Expo mobile, Convex, Clerk, deterministic local auth, shared UI
                contracts, typed env boundaries, telemetry contracts, one-command local startup, and
                a verification gate.
              </p>
            </div>
            <div>
              <h3>Product layer</h3>
              <p>
                Shipment statuses, route-aware creation, customer and admin workflows, driver mobile
                actions, proof-of-delivery state, exception handling, role checks, and safe trace
                snapshots.
              </p>
            </div>
            <div>
              <h3>Field-test result</h3>
              <p>
                The baseline made the product build fast enough to be useful. It also showed what
                should be folded back into the template: startup scripts that remove bootstrap-only
                material once a product takes shape, a broader primitive set, sharper process docs,
                and less ambiguity around local, staging, and production truth.
              </p>
            </div>
          </div>
        </section>

        <section className={styles["section"]} id="evidence">
          <div className={styles["sectionHeader"]}>
            <p className={styles["eyebrow"]}>Evidence</p>
            <h2>Receipts worth checking</h2>
          </div>
          <div className={styles["evidenceGrid"]}>
            {evidenceGroups.map((group) => (
              <section className={styles["evidenceGroup"]} key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section className={styles["section"]} id="inspect">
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

function WorkflowVisual(): ReactNode {
  return (
    <aside aria-label="Shipment Pulse workflow" className={styles["workflowVisual"]}>
      <div aria-hidden="true" className={styles["markFrame"]}>
        <ShipmentPulseMark className={styles["routeMark"]} />
      </div>
      <div className={styles["workflowSurfaceGrid"]}>
        {workflowSurfaces.map((surface) => (
          <section className={styles["workflowSurface"]} key={surface.title}>
            <div className={styles["workflowMeta"]}>
              <span className={styles["workflowIcon"]}>
                <Icon aria-hidden="true" name={surface.icon} size={18} />
              </span>
              <span>{surface.meta}</span>
            </div>
            <h2>{surface.title}</h2>
            <p>{surface.description}</p>
          </section>
        ))}
      </div>
    </aside>
  );
}

function ProofCard({ item }: { readonly item: ProofPoint }): ReactNode {
  return (
    <section className={styles["proofCard"]}>
      <span className={styles["proofIcon"]}>
        <Icon aria-hidden="true" name={item.icon} size={20} />
      </span>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
    </section>
  );
}
