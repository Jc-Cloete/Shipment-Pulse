import type { AppEnv } from "@starter/env";
import {
  Avatar,
  BrandLockup,
  CommandHint,
  EnvironmentBadge,
  IconButton,
  SideNav,
  StatusDot,
  TopBar,
} from "@starter/ui-web";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import styles from "../route-styles.module.css";

export type AppSearchResult = {
  readonly category: string;
  readonly description?: string | undefined;
  readonly id: string;
  readonly label: string;
  readonly to: string;
};

export type AppShellProps = {
  readonly appEnv: AppEnv;
  readonly children: ReactNode;
  readonly currentPath: string;
  readonly currentUserInitials: string;
  readonly currentUserLabel: string;
  readonly currentUserMeta?: string | undefined;
  readonly localTools?: ReactNode | undefined;
  readonly onNavigate: (to: string) => void;
  readonly searchDataLoading?: boolean | undefined;
  readonly searchResults: readonly AppSearchResult[];
  readonly showDemoAccess: boolean;
  readonly showLocalTools: boolean;
  readonly themeControl?: ReactNode | undefined;
};

export function AppShell({
  appEnv,
  children,
  currentPath,
  currentUserInitials,
  currentUserLabel,
  currentUserMeta,
  localTools,
  onNavigate,
  searchDataLoading = false,
  searchResults,
  showDemoAccess,
  showLocalTools,
  themeControl,
}: AppShellProps): ReactNode {
  const [collapsed, setCollapsed] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className={styles["appShell"]}>
      <TopBar
        actions={
          <>
            <span className={styles["shellDesktopAction"]}>
              <StatusDot label="Live data" tone="success" />
            </span>
            <span className={styles["shellDesktopAction"]}>
              <EnvironmentBadge appEnv={appEnv} />
            </span>
            {themeControl === undefined ? null : (
              <span className={styles["shellDesktopAction"]}>{themeControl}</span>
            )}
            <IconButton
              aria-expanded={notificationsOpen}
              aria-controls="app-notifications-panel"
              badge="3"
              badgeLabel="3 unread notifications"
              icon="bell"
              label="Notifications"
              onClick={() => {
                setNotificationsOpen((value) => !value);
                setHelpOpen(false);
              }}
              variant="ghost"
            />
            <IconButton
              aria-expanded={helpOpen}
              aria-controls="app-help-panel"
              icon="help"
              label="Open help"
              onClick={() => {
                setHelpOpen((value) => !value);
                setNotificationsOpen(false);
              }}
              variant="ghost"
            />
            <Avatar
              initials={currentUserInitials}
              label={currentUserLabel}
              meta={currentUserMeta}
              state={appEnv === "local" || appEnv === "test" ? "impersonating" : "default"}
            />
          </>
        }
        brand={
          <button
            className={styles["appBrandButton"]}
            onClick={() => {
              onNavigate("/app/shipments");
            }}
            type="button"
          >
            <BrandLockup />
          </button>
        }
        center={
          <AppCommandSearch
            dataLoading={searchDataLoading}
            onNavigate={onNavigate}
            results={searchResults}
          />
        }
        variant={currentPath.startsWith("/app/admin") ? "admin" : "customer"}
      />
      <div className={styles["appShellBody"]}>
        <SideNav
          aria-label="Workspace"
          collapsed={collapsed}
          items={navigationItems({
            currentPath,
            onNavigate,
            showDemoAccess,
            showLocalTools,
          })}
          onCollapseToggle={() => {
            setCollapsed((value) => !value);
          }}
          variant={currentPath.startsWith("/app/admin") ? "admin" : "customer"}
        />
        <div className={styles["appContentColumn"]}>
          <ShellPopovers
            helpOpen={helpOpen}
            notificationsOpen={notificationsOpen}
            onNavigate={onNavigate}
          />
          {localTools === undefined && themeControl === undefined ? null : (
            <div className={styles["appLocalTools"]}>
              {localTools}
              {themeControl === undefined ? null : (
                <div className={styles["appMobileUtilities"]}>{themeControl}</div>
              )}
            </div>
          )}
          <div className={styles["appContent"]}>{children}</div>
        </div>
      </div>
    </div>
  );
}

type AppCommandSearchProps = {
  readonly dataLoading: boolean;
  readonly onNavigate: (to: string) => void;
  readonly results: readonly AppSearchResult[];
};

function AppCommandSearch({ dataLoading, onNavigate, results }: AppCommandSearchProps): ReactNode {
  const searchId = useId();
  const listboxId = `${searchId}-results`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const filteredResults = useMemo(() => filterSearchResults(results, query), [query, results]);
  const activeResult = filteredResults[activeIndex];

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent): void {
      if (event.key.toLowerCase() !== "k" || (!event.metaKey && !event.ctrlKey)) {
        return;
      }

      event.preventDefault();
      setOpen(true);
      inputRef.current?.focus();
    }

    window.addEventListener("keydown", handleShortcut);
    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function openResult(result: AppSearchResult | undefined): void {
    if (result === undefined) {
      return;
    }

    onNavigate(result.to);
    setQuery("");
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, Math.max(filteredResults.length - 1, 0)));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      openResult(activeResult);
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setQuery(event.currentTarget.value);
    setOpen(true);
  }

  return (
    <div className={styles["commandSearch"]}>
      <div className={styles["commandSearchFrame"]}>
        <input
          aria-activedescendant={
            open && activeResult !== undefined ? searchOptionId(listboxId, activeResult) : undefined
          }
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-label="Global search"
          className={styles["commandSearchInput"]}
          onChange={handleChange}
          onFocus={() => {
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search shipments, drivers, locations..."
          ref={inputRef}
          role="combobox"
          type="search"
          value={query}
        />
        <CommandHint className={styles["commandSearchHint"]}>Cmd K</CommandHint>
      </div>
      {open ? (
        <div className={styles["commandResults"]}>
          {dataLoading ? (
            <p className={styles["commandSearchMeta"]}>Loading shipment results...</p>
          ) : null}
          {filteredResults.length === 0 ? (
            <p className={styles["commandEmpty"]}>
              No matching routes, shipments, drivers, or exceptions.
            </p>
          ) : (
            <ul
              aria-label="Search results"
              className={styles["commandList"]}
              id={listboxId}
              role="listbox"
            >
              {filteredResults.map((result, index) => (
                <li key={result.id}>
                  <button
                    aria-selected={index === activeIndex}
                    className={styles["commandResult"]}
                    id={searchOptionId(listboxId, result)}
                    onMouseDown={(event) => {
                      event.preventDefault();
                    }}
                    onClick={() => {
                      openResult(result);
                    }}
                    role="option"
                    type="button"
                  >
                    <span className={styles["commandResultText"]}>
                      <span className={styles["commandResultLabel"]}>{result.label}</span>
                      {result.description === undefined ? null : (
                        <span className={styles["commandResultDescription"]}>
                          {result.description}
                        </span>
                      )}
                    </span>
                    <span className={styles["commandResultCategory"]}>{result.category}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

function ShellPopovers({
  helpOpen,
  notificationsOpen,
  onNavigate,
}: {
  readonly helpOpen: boolean;
  readonly notificationsOpen: boolean;
  readonly onNavigate: (to: string) => void;
}): ReactNode {
  if (!helpOpen && !notificationsOpen) {
    return null;
  }

  return (
    <div className={styles["shellPopoverRow"]}>
      {notificationsOpen ? (
        <section
          aria-label="Notifications"
          className={styles["shellPopover"]}
          id="app-notifications-panel"
        >
          <strong>3 unread notifications</strong>
          <button
            onClick={() => {
              onNavigate("/app/admin/operations");
            }}
            type="button"
          >
            Open exceptions queue
          </button>
          <button
            onClick={() => {
              onNavigate("/app/shipments");
            }}
            type="button"
          >
            Review customer shipments
          </button>
        </section>
      ) : null}
      {helpOpen ? (
        <section aria-label="Help" className={styles["shellPopover"]} id="app-help-panel">
          <strong>Workspace help</strong>
          <span>Use Cmd K or Ctrl K to search routes, shipments, drivers, and exceptions.</span>
          <span>Use the side navigation to switch between customer and operations surfaces.</span>
        </section>
      ) : null}
    </div>
  );
}

function navigationItems({
  currentPath,
  onNavigate,
  showDemoAccess,
  showLocalTools,
}: {
  readonly currentPath: string;
  readonly onNavigate: (to: string) => void;
  readonly showDemoAccess: boolean;
  readonly showLocalTools: boolean;
}): Parameters<typeof SideNav>[0]["items"] {
  const baseItems: Parameters<typeof SideNav>[0]["items"] = [
    navItem({
      currentPath,
      icon: "truck",
      id: "shipments",
      label: "Shipments",
      onNavigate,
      to: "/app/shipments",
    }),
    navItem({
      currentPath,
      icon: "route",
      id: "operations",
      label: "Operations",
      onNavigate,
      to: "/app/admin/operations",
    }),
    navItem({
      currentPath,
      icon: "user",
      id: "profile",
      label: "Profile",
      onNavigate,
      to: "/app/profile",
    }),
  ];

  const demoItems = showDemoAccess
    ? [
        navItem({
          currentPath,
          icon: "users",
          id: "demo-access",
          label: "Demo access",
          onNavigate,
          to: "/app/demo-access",
        }),
      ]
    : [];
  const localItems = showLocalTools
    ? [
        navItem({
          currentPath,
          icon: "gauge",
          id: "telemetry",
          label: "Telemetry",
          onNavigate,
          to: "/app/telemetry",
        }),
        navItem({
          currentPath,
          icon: "settings",
          id: "components",
          label: "Components",
          onNavigate,
          to: "/app/dev/components",
        }),
      ]
    : [];

  return [...baseItems, ...demoItems, ...localItems];
}

function navItem({
  currentPath,
  icon,
  id,
  label,
  onNavigate,
  to,
}: {
  readonly currentPath: string;
  readonly icon: Parameters<typeof SideNav>[0]["items"][number]["icon"];
  readonly id: string;
  readonly label: string;
  readonly onNavigate: (to: string) => void;
  readonly to: string;
}): Parameters<typeof SideNav>[0]["items"][number] {
  return {
    active: currentPath === to || currentPath.startsWith(`${to}/`),
    href: to,
    icon,
    id,
    label,
    onSelect: () => {
      onNavigate(to);
    },
  };
}

function filterSearchResults(
  results: readonly AppSearchResult[],
  query: string,
): readonly AppSearchResult[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (normalizedQuery.length === 0) {
    return results.slice(0, 8);
  }

  return results
    .filter((result) =>
      [result.label, result.description ?? "", result.category].some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      ),
    )
    .slice(0, 10);
}

function searchOptionId(listboxId: string, result: AppSearchResult): string {
  return `${listboxId}-${result.id}`;
}
