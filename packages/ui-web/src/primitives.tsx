import {
  AlertCircle,
  Archive,
  ArrowLeft,
  Bell,
  Calendar,
  Camera,
  Check,
  ChevronRight,
  CircleHelp,
  Cloud,
  ClipboardList,
  Clock,
  Filter,
  Flag,
  FileText,
  Gauge,
  Layers,
  LoaderCircle,
  LogOut,
  Map,
  MapPin,
  Menu,
  Maximize2,
  MoreHorizontal,
  Moon,
  Navigation,
  Package,
  Plus,
  RefreshCw,
  Route,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Thermometer,
  Truck,
  User,
  UserCheck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import type {
  ActionCardContract,
  BadgeContract,
  BrandLockupContract,
  ButtonContract,
  ButtonSize,
  ButtonVariant,
  CapacityBarContract,
  CheckboxContract,
  ComponentState,
  ComponentTone,
  DataTableColumnContract,
  DataTableRowContract,
  DataTableVariant,
  FieldContract,
  FormActionAlignment,
  MapControlContract,
  MapLegendContract,
  MapMarkerContract,
  HeroHeaderContract,
  MetadataItemContract,
  MetadataStripContract,
  MetricCardContract,
  MetricStripContract,
  MetricTrendContract,
  NavigationItemContract,
  PaginationContract,
  PanelContract,
  RecordListContract,
  RouteMapFrameContract,
  SelectContract,
  SegmentedControlOptionContract,
  SegmentedControlVariant,
  ShellVariant,
  TextAreaContract,
  TimelineEventContract,
  TimelineVariant,
  WorkflowListContract,
  WorkflowStepContract,
} from "@starter/ui-contracts";
import {
  darkTheme,
  lightTheme,
  themeModes,
  type SemanticTheme,
  type ThemeMode,
} from "@starter/tokens";
import {
  cloneElement,
  isValidElement,
  useId,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type SVGProps,
  type TextareaHTMLAttributes,
} from "react";
import styles from "./primitives.module.css";

const iconMap = {
  alert: AlertCircle,
  archive: Archive,
  arrowLeft: ArrowLeft,
  bell: Bell,
  calendar: Calendar,
  camera: Camera,
  check: Check,
  chevronRight: ChevronRight,
  cloud: Cloud,
  clipboard: ClipboardList,
  clock: Clock,
  fileText: FileText,
  filter: Filter,
  flag: Flag,
  gauge: Gauge,
  help: CircleHelp,
  loader: LoaderCircle,
  layers: Layers,
  logOut: LogOut,
  map: Map,
  mapPin: MapPin,
  menu: Menu,
  maximize: Maximize2,
  more: MoreHorizontal,
  moon: Moon,
  navigation: Navigation,
  package: Package,
  plus: Plus,
  refresh: RefreshCw,
  route: Route,
  search: Search,
  settings: Settings,
  shieldCheck: ShieldCheck,
  sun: Sun,
  thermometer: Thermometer,
  truck: Truck,
  user: User,
  userCheck: UserCheck,
  users: Users,
  x: X,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconMap;

const loadingRoutePath = "M32 76C58 42 84 42 110 76C136 110 162 110 188 76";
const loadingRouteFlowOffsets = [0, 0.18, 0.36] as const;
const loadingRouteNodes = [
  { color: "success", x: 32, y: 76 },
  { color: "primary", x: 110, y: 76 },
  { color: "pending", x: 188, y: 76 },
] as const;

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> &
  Partial<ButtonContract> & {
    readonly children: ReactNode;
    readonly leadingIcon?: IconName | undefined;
    readonly trailingIcon?: IconName | undefined;
  };

export function Button({
  children,
  className,
  disabled = false,
  leadingIcon,
  loading = false,
  size = "md",
  tone = "neutral",
  trailingIcon,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps): ReactNode {
  return (
    <button
      className={classNames(
        css("button"),
        css(`button-${variant}`),
        css(`button-${size}`),
        css(`tone-${tone}`),
        className,
      )}
      data-loading={loading ? "true" : "false"}
      disabled={disabled || loading}
      type={type}
      {...props}
    >
      {loading ? (
        <Icon
          aria-hidden="true"
          className={classNames(css("buttonIcon"), css("spin"))}
          name="loader"
          size={buttonIconSize(size)}
        />
      ) : leadingIcon === undefined ? null : (
        <Icon
          aria-hidden="true"
          className={css("buttonIcon")}
          name={leadingIcon}
          size={buttonIconSize(size)}
        />
      )}
      <span className={css("buttonText")}>{children}</span>
      {loading || trailingIcon === undefined ? null : (
        <Icon
          aria-hidden="true"
          className={css("buttonIcon")}
          name={trailingIcon}
          size={buttonIconSize(size)}
        />
      )}
    </button>
  );
}

export type IconButtonProps = Omit<ButtonProps, "children"> & {
  readonly badge?: number | string | undefined;
  readonly badgeLabel?: string | undefined;
  readonly icon: IconName;
  readonly label: string;
};

export function IconButton({
  badge,
  badgeLabel,
  className,
  icon,
  label,
  ...props
}: IconButtonProps): ReactNode {
  return (
    <Button
      {...props}
      aria-label={iconButtonAccessibleLabel(label, badge, badgeLabel)}
      className={classNames(css("iconButton"), className)}
    >
      <Icon aria-hidden="true" name={icon} size={18} />
      {badge === undefined ? null : (
        <span aria-hidden="true" className={css("iconButtonBadge")}>
          {badge}
        </span>
      )}
    </Button>
  );
}

export type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> &
  Pick<FieldContract, "id" | "error" | "helpText" | "label" | "required"> & {
    readonly leadingIcon?: IconName | undefined;
    readonly pending?: boolean | undefined;
    readonly trailingIcon?: IconName | undefined;
  };

export function TextInput({
  className,
  error,
  helpText,
  id,
  label,
  leadingIcon,
  pending = false,
  readOnly,
  required = false,
  trailingIcon,
  value,
  ...props
}: TextInputProps): ReactNode {
  const helpId = helpText === undefined ? undefined : `${id}-help`;
  const errorId = error === undefined ? undefined : `${id}-error`;
  const input = (
    <input
      aria-busy={pending ? true : undefined}
      aria-describedby={[helpId, errorId].filter(Boolean).join(" ") || undefined}
      aria-invalid={error === undefined ? undefined : true}
      className={classNames(css("input"), className)}
      data-pending={pending ? "true" : "false"}
      id={id}
      readOnly={pending || (readOnly ?? (value !== undefined && props.onChange === undefined))}
      required={required}
      value={value}
      {...props}
    />
  );

  return (
    <FormField error={error} helpText={helpText} id={id} label={label} required={required}>
      {leadingIcon === undefined && trailingIcon === undefined ? (
        input
      ) : (
        <span
          className={css("inputFrame")}
          data-has-leading-icon={leadingIcon === undefined ? "false" : "true"}
          data-has-trailing-icon={trailingIcon === undefined ? "false" : "true"}
        >
          {leadingIcon === undefined ? null : (
            <span
              aria-hidden="true"
              className={classNames(css("inputIcon"), css("inputIcon-leading"))}
              data-testid={`${id}-leading-icon`}
            >
              <Icon aria-hidden="true" name={leadingIcon} size={16} />
            </span>
          )}
          {input}
          {trailingIcon === undefined ? null : (
            <span
              aria-hidden="true"
              className={classNames(css("inputIcon"), css("inputIcon-trailing"))}
              data-testid={`${id}-trailing-icon`}
            >
              <Icon aria-hidden="true" name={trailingIcon} size={16} />
            </span>
          )}
        </span>
      )}
    </FormField>
  );
}

export type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> &
  Pick<FieldContract, "id" | "error" | "helpText" | "label" | "required"> &
  Partial<Pick<TextAreaContract, "variant">> & {
    readonly pending?: boolean | undefined;
  };

export function TextArea({
  error,
  helpText,
  id,
  label,
  maxLength,
  pending = false,
  readOnly,
  required = false,
  variant = "note",
  value,
  ...props
}: TextAreaProps): ReactNode {
  const helpId = helpText === undefined ? undefined : `${id}-help`;
  const errorId = error === undefined ? undefined : `${id}-error`;
  const counterId = maxLength === undefined ? undefined : `${id}-counter`;
  const currentLength = fieldValueLength(value ?? props.defaultValue);

  return (
    <FormField error={error} helpText={helpText} id={id} label={label} required={required}>
      <textarea
        aria-busy={pending ? true : undefined}
        aria-describedby={[helpId, errorId, counterId].filter(Boolean).join(" ") || undefined}
        aria-invalid={error === undefined ? undefined : true}
        className={classNames(css("input"), css("textArea"), css(`textArea-${variant}`))}
        data-pending={pending ? "true" : "false"}
        id={id}
        maxLength={maxLength}
        readOnly={pending || (readOnly ?? (value !== undefined && props.onChange === undefined))}
        required={required}
        value={value}
        {...props}
      />
      {maxLength === undefined ? null : (
        <p className={css("fieldCounter")} id={counterId}>
          {currentLength} / {maxLength}
        </p>
      )}
    </FormField>
  );
}

export type SelectOption = SelectContract["options"][number];

export type SelectFieldProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "children" | "id" | "onChange" | "value"
> &
  Pick<FieldContract, "id" | "error" | "helpText" | "label" | "required"> & {
    readonly leadingIcon?: IconName | undefined;
    readonly loading?: boolean | undefined;
    readonly onValueChange?: ((value: string) => void) | undefined;
    readonly options: readonly SelectOption[];
    readonly value: string;
    readonly variant?: SelectContract["variant"] | undefined;
  };

export function SelectField({
  className,
  disabled,
  error,
  helpText,
  id,
  label,
  leadingIcon,
  loading = false,
  onValueChange,
  options,
  required = false,
  value,
  variant = "form",
  ...props
}: SelectFieldProps): ReactNode {
  const helpId = helpText === undefined ? undefined : `${id}-help`;
  const errorId = error === undefined ? undefined : `${id}-error`;
  const select = (
    <select
      aria-busy={loading ? true : undefined}
      aria-describedby={[helpId, errorId].filter(Boolean).join(" ") || undefined}
      aria-invalid={error === undefined ? undefined : true}
      className={classNames(css("input"), css("select"), css(`select-${variant}`), className)}
      data-loading={loading ? "true" : "false"}
      disabled={disabled === true || loading}
      id={id}
      onChange={(event) => {
        if (disabled === true || loading) {
          return;
        }
        onValueChange?.(event.currentTarget.value);
      }}
      required={required}
      value={value}
      {...props}
    >
      {options.map((option) => (
        <option disabled={option.disabled === true} key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  return (
    <FormField error={error} helpText={helpText} id={id} label={label} required={required}>
      {leadingIcon === undefined ? (
        select
      ) : (
        <span
          className={css("inputFrame")}
          data-has-leading-icon="true"
          data-has-trailing-icon="false"
        >
          <span
            aria-hidden="true"
            className={classNames(css("inputIcon"), css("inputIcon-leading"))}
            data-testid={`${id}-leading-icon`}
          >
            <Icon aria-hidden="true" name={leadingIcon} size={16} />
          </span>
          {select}
        </span>
      )}
    </FormField>
  );
}

export type CheckboxFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "checked" | "id" | "onChange" | "type"
> &
  Pick<FieldContract, "id" | "error" | "helpText" | "label" | "required"> &
  Partial<Pick<CheckboxContract, "indeterminate" | "variant">> & {
    readonly checked: boolean;
    readonly onCheckedChange?: ((checked: boolean) => void) | undefined;
  };

export function CheckboxField({
  checked,
  className,
  disabled = false,
  error,
  helpText,
  id,
  indeterminate = false,
  label,
  onCheckedChange,
  required = false,
  variant = "default",
  ...props
}: CheckboxFieldProps): ReactNode {
  const inputRef = useRef<HTMLInputElement>(null);
  const helpId = helpText === undefined ? undefined : `${id}-help`;
  const errorId = error === undefined ? undefined : `${id}-error`;

  useEffect(() => {
    if (inputRef.current !== null) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <div
      className={classNames(css("formField"), css("checkboxField"), className)}
      data-disabled={disabled ? "true" : "false"}
      data-state={error === undefined ? "default" : "error"}
      data-variant={variant}
    >
      <label className={css("checkboxLabel")} htmlFor={id}>
        <input
          aria-describedby={[helpId, errorId].filter(Boolean).join(" ") || undefined}
          aria-invalid={error === undefined ? undefined : true}
          checked={checked}
          className={css("checkboxInput")}
          disabled={disabled}
          id={id}
          onChange={(event) => {
            if (disabled) {
              return;
            }
            onCheckedChange?.(event.currentTarget.checked);
          }}
          ref={inputRef}
          required={required}
          type="checkbox"
          {...props}
        />
        <span aria-hidden="true" className={css("checkboxBox")}>
          {indeterminate ? "-" : checked ? "✓" : null}
        </span>
        <span className={css("checkboxText")}>{label}</span>
      </label>
      {helpText === undefined ? null : (
        <p className={css("helpText")} id={helpId}>
          {helpText}
        </p>
      )}
      <ValidationMessage id={`${id}-error`}>{error}</ValidationMessage>
    </div>
  );
}

export type FormActionsProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  readonly align?: FormActionAlignment | undefined;
  readonly children: ReactNode;
  readonly label: string;
};

export function FormActions({
  align = "end",
  children,
  className,
  label,
  ...props
}: FormActionsProps): ReactNode {
  return (
    <div
      aria-label={label}
      className={classNames(css("formActions"), css(`formActions-${align}`), className)}
      role="group"
      {...props}
    >
      {children}
    </div>
  );
}

export type FormFieldProps = {
  readonly children: ReactNode;
  readonly error?: string | undefined;
  readonly helpText?: string | undefined;
  readonly id: string;
  readonly label: string;
  readonly required?: boolean | undefined;
};

export function FormField({
  children,
  error,
  helpText,
  id,
  label,
  required = false,
}: FormFieldProps): ReactNode {
  return (
    <div className={css("formField")} data-state={error === undefined ? "default" : "error"}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children}
      {helpText === undefined ? null : (
        <p className={css("helpText")} id={`${id}-help`}>
          {helpText}
        </p>
      )}
      <ValidationMessage id={`${id}-error`}>{error}</ValidationMessage>
    </div>
  );
}

export type LabelProps = {
  readonly children: ReactNode;
  readonly htmlFor: string;
  readonly required?: boolean;
};

export function Label({ children, htmlFor, required = false }: LabelProps): ReactNode {
  return (
    <label className={css("label")} htmlFor={htmlFor}>
      <span>{children}</span>
      {required ? <span aria-hidden="true">*</span> : null}
    </label>
  );
}

export type ValidationMessageProps = {
  readonly children?: ReactNode;
  readonly id: string;
};

export function ValidationMessage({ children, id }: ValidationMessageProps): ReactNode {
  if (children === undefined || children === null || children === "") {
    return null;
  }

  return (
    <p className={css("validationMessage")} id={id} role="alert">
      {children}
    </p>
  );
}

export type ScreenProps = {
  readonly children: ReactNode;
  readonly mode?: Exclude<ThemeMode, "system">;
};

export function Screen({ children, mode = "light" }: ScreenProps): ReactNode {
  return (
    <div
      className={css("screen")}
      data-theme={mode}
      style={themeStyle(mode === "dark" ? darkTheme : lightTheme)}
    >
      {children}
    </div>
  );
}

export type ContainerProps = {
  readonly children: ReactNode;
  readonly size?: "narrow" | "default" | "wide";
};

export function Container({ children, size = "default" }: ContainerProps): ReactNode {
  return <div className={classNames(css("container"), css(`container-${size}`))}>{children}</div>;
}

export type StackProps = {
  readonly children: ReactNode;
  readonly gap?: "sm" | "md" | "lg";
};

export function Stack({ children, gap = "md" }: StackProps): ReactNode {
  return <div className={classNames(css("stack"), css(`stack-${gap}`))}>{children}</div>;
}

export type StateProps = {
  readonly action?: ReactNode;
  readonly description?: ReactNode;
  readonly icon?: IconName | undefined;
  readonly title: ReactNode;
};

export function EmptyState({ action, description, icon = "help", title }: StateProps): ReactNode {
  return (
    <StateFrame
      icon={icon}
      action={action}
      description={description}
      title={title}
      tone="neutral"
    />
  );
}

export function ErrorState({ action, description, icon = "alert", title }: StateProps): ReactNode {
  return (
    <StateFrame icon={icon} action={action} description={description} title={title} tone="danger" />
  );
}

export function LoadingState({
  description,
  title,
}: Omit<StateProps, "action" | "icon">): ReactNode {
  return (
    <section
      aria-label={nodeText(title)}
      aria-live="polite"
      className={css("loadingStateFrame")}
      data-testid="web-loading-state"
      role="status"
    >
      <ShipmentPulseMark
        animated
        className={css("loadingRouteMark")}
        data-testid="web-loading-route-mark"
      />
      <div className={css("loadingStateTextBlock")}>
        <h2 className={css("loadingStateTitle")}>{title}</h2>
        {description === undefined ? null : (
          <p className={css("loadingStateDescription")}>{description}</p>
        )}
      </div>
    </section>
  );
}

export type EnvironmentBadgeProps = {
  readonly appEnv: "local" | "test" | "staging" | "production";
};

export function EnvironmentBadge({ appEnv }: EnvironmentBadgeProps): ReactNode {
  if (appEnv === "production") {
    return null;
  }

  return <span className={css("environmentBadge")}>{appEnv}</span>;
}

export type ThemeControlProps = {
  readonly mode: ThemeMode;
  readonly onModeChange: (mode: ThemeMode) => void;
};

export function ThemeControl({ mode, onModeChange }: ThemeControlProps): ReactNode {
  return (
    <div aria-label="Theme" className={css("segmentedControl")} role="group">
      {themeModes.map((themeMode) => (
        <button
          aria-pressed={mode === themeMode}
          className={css("segment")}
          key={themeMode}
          onClick={() => {
            onModeChange(themeMode);
          }}
          type="button"
        >
          {themeMode === "light" ? <Icon aria-hidden="true" name="sun" size={14} /> : null}
          {themeMode === "dark" ? <Icon aria-hidden="true" name="moon" size={14} /> : null}
          {themeMode === "system" ? <Icon aria-hidden="true" name="help" size={14} /> : null}
          <span>{themeMode}</span>
        </button>
      ))}
    </div>
  );
}

export type BrandLockupProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> &
  Partial<BrandLockupContract>;

export function BrandLockup({
  className,
  name = "Shipment Pulse",
  variant = "horizontal",
  ...props
}: BrandLockupProps): ReactNode {
  return (
    <span
      className={classNames(css("brandLockup"), css(`brandLockup-${variant}`), className)}
      {...props}
    >
      <span aria-hidden="true" className={css("brandMark")}>
        <ShipmentPulseMark className={css("brandRouteMark")} data-testid="web-brand-route-mark" />
      </span>
      {variant === "mark" ? null : <span className={css("brandName")}>{name}</span>}
    </span>
  );
}

export type AvatarState = "default" | "unavailable" | "impersonating";

export type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  readonly initials: string;
  readonly label: string;
  readonly meta?: ReactNode | undefined;
  readonly state?: AvatarState | undefined;
};

export function Avatar({
  className,
  initials,
  label,
  meta,
  state = "default",
  ...props
}: AvatarProps): ReactNode {
  return (
    <span
      aria-label={avatarAccessibleLabel(label, state)}
      className={classNames(css("avatar"), className)}
      data-state={state}
      role="img"
      {...props}
    >
      <span aria-hidden="true" className={css("avatarInitials")}>
        {initials}
      </span>
      {meta === undefined ? null : <span className={css("avatarMeta")}>{meta}</span>}
    </span>
  );
}

export type CommandHintProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  readonly children: ReactNode;
  readonly disabled?: boolean | undefined;
};

export function CommandHint({
  children,
  className,
  disabled = false,
  ...props
}: CommandHintProps): ReactNode {
  return (
    <span
      aria-disabled={disabled ? true : undefined}
      className={classNames(css("commandHint"), className)}
      data-disabled={disabled ? "true" : "false"}
      {...props}
    >
      {children}
    </span>
  );
}

export type TopBarProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  readonly actions?: ReactNode | undefined;
  readonly brand?: ReactNode | undefined;
  readonly center?: ReactNode | undefined;
  readonly variant?: ShellVariant | undefined;
};

export function TopBar({
  actions,
  brand = <BrandLockup />,
  center,
  className,
  variant = "customer",
  ...props
}: TopBarProps): ReactNode {
  return (
    <header className={classNames(css("topBar"), className)} data-variant={variant} {...props}>
      <div className={css("topBarBrand")}>{brand}</div>
      {center === undefined ? null : <div className={css("topBarCenter")}>{center}</div>}
      {actions === undefined ? null : <div className={css("topBarActions")}>{actions}</div>}
    </header>
  );
}

export type ShellNavigationItem = Omit<NavigationItemContract, "icon"> & {
  readonly href?: string | undefined;
  readonly icon?: IconName | undefined;
  readonly onSelect?: ((id: string) => void) | undefined;
};

export type SideNavProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  readonly collapsed?: boolean | undefined;
  readonly items: readonly ShellNavigationItem[];
  readonly onCollapseToggle?: (() => void) | undefined;
  readonly variant?: ShellVariant | undefined;
};

export function SideNav({
  className,
  collapsed = false,
  items,
  onCollapseToggle,
  variant = "customer",
  ...props
}: SideNavProps): ReactNode {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const activeItem = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    const scroller = listRef.current?.parentElement;

    if (activeItem == null || scroller == null) {
      return;
    }

    const activeRect = activeItem.getBoundingClientRect();
    const scrollerRect = scroller.getBoundingClientRect();
    const centeredOffset =
      activeRect.left -
      scrollerRect.left -
      Math.max((scrollerRect.width - activeRect.width) / 2, 0);

    scroller.scrollLeft += centeredOffset;
  }, [items]);

  return (
    <nav
      className={classNames(css("sideNav"), className)}
      data-collapsed={collapsed ? "true" : "false"}
      data-variant={variant}
      {...props}
    >
      <ul className={css("sideNavList")} ref={listRef}>
        {items.map((item) => (
          <li className={css("sideNavListItem")} key={item.id}>
            <SideNavItem collapsed={collapsed} item={item} />
          </li>
        ))}
      </ul>
      {onCollapseToggle === undefined ? null : (
        <button
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          className={css("sideNavCollapseButton")}
          onClick={onCollapseToggle}
          type="button"
        >
          <Icon aria-hidden="true" name="chevronRight" size={18} />
          <span className={css("sideNavLabel")}>
            {collapsed ? "Expand navigation" : "Collapse navigation"}
          </span>
        </button>
      )}
    </nav>
  );
}

export type PanelProps = Omit<HTMLAttributes<HTMLElement>, "children"> &
  Omit<Partial<PanelContract>, "stateMessage"> & {
    readonly children: ReactNode;
    readonly footer?: ReactNode | undefined;
    readonly header?: ReactNode | undefined;
    readonly stateMessage?: ReactNode | undefined;
  };

export function Panel({
  children,
  className,
  footer,
  header,
  state = "default",
  stateMessage,
  variant = "standard",
  ...props
}: PanelProps): ReactNode {
  const generatedHeaderId = useId();
  const { labelledBy, node: headerNode } = panelHeaderNode(header, generatedHeaderId);

  return (
    <section
      aria-busy={panelIsBusy(state) ? true : undefined}
      aria-labelledby={props["aria-label"] === undefined ? labelledBy : undefined}
      className={classNames(css("panel"), css(`panel-${variant}`), className)}
      data-state={state}
      role="region"
      {...props}
    >
      {headerNode === undefined ? null : <div className={css("panelHeader")}>{headerNode}</div>}
      {stateMessage === undefined ? null : (
        <div className={css("panelStateMessage")} role={panelStateMessageRole(state)}>
          {stateMessage}
        </div>
      )}
      <div className={css("panelBody")}>{children}</div>
      {footer === undefined ? null : <div className={css("panelFooter")}>{footer}</div>}
    </section>
  );
}

function panelIsBusy(state: ComponentState): boolean {
  return state === "loading" || state === "pending";
}

function panelStateMessageRole(state: ComponentState): "alert" | "status" {
  if (state === "error" || state === "danger") {
    return "alert";
  }
  return "status";
}

export type HeroHeaderProps = Omit<HTMLAttributes<HTMLElement>, "children"> &
  Partial<Pick<HeroHeaderContract, "variant">> & {
    readonly actions?: ReactNode | undefined;
    readonly badges?: ReactNode | undefined;
    readonly eyebrow?: ReactNode | undefined;
    readonly metadata?: ReactNode | undefined;
    readonly subtitle?: ReactNode | undefined;
    readonly title: ReactNode;
  };

export function HeroHeader({
  actions,
  badges,
  className,
  eyebrow,
  metadata,
  subtitle,
  title,
  variant = "page",
  ...props
}: HeroHeaderProps): ReactNode {
  const titleText = nodeText(title);

  return (
    <section
      aria-label={titleText}
      className={classNames(css("heroHeader"), css(`heroHeader-${variant}`), className)}
      role="region"
      {...props}
    >
      <div className={css("heroHeaderMain")}>
        <div className={css("heroHeaderText")}>
          {eyebrow === undefined ? null : <p className={css("heroEyebrow")}>{eyebrow}</p>}
          <div className={css("heroTitleRow")}>
            <h1 className={css("heroTitle")}>{title}</h1>
            {badges === undefined ? null : <div className={css("heroBadges")}>{badges}</div>}
          </div>
          {subtitle === undefined ? null : <p className={css("heroSubtitle")}>{subtitle}</p>}
        </div>
        {actions === undefined ? null : <div className={css("heroActions")}>{actions}</div>}
      </div>
      {metadata === undefined ? null : <div className={css("heroMetadata")}>{metadata}</div>}
    </section>
  );
}

export type MetadataStripProps = Omit<HTMLAttributes<HTMLDListElement>, "children"> &
  Partial<Pick<MetadataStripContract, "variant">> &
  Pick<MetadataStripContract, "items" | "label">;

export function MetadataStrip({
  className,
  items,
  label,
  variant = "inline",
  ...props
}: MetadataStripProps): ReactNode {
  const generatedId = useId();

  return (
    <dl
      aria-label={label}
      className={classNames(css("metadataStrip"), css(`metadataStrip-${variant}`), className)}
      {...props}
    >
      {items.map((item) => {
        const labelId = `${generatedId}-${item.id}-label`;
        return <MetadataItem item={item} key={item.id} labelId={labelId} />;
      })}
    </dl>
  );
}

export type ActionCardProps = Omit<HTMLAttributes<HTMLElement>, "children"> &
  Partial<Pick<ActionCardContract, "description" | "meta" | "state" | "tone" | "variant">> & {
    readonly action?: ReactNode | undefined;
    readonly icon?: IconName | undefined;
    readonly title: ReactNode;
  };

export function ActionCard({
  action,
  className,
  description,
  icon,
  meta,
  state = "default",
  title,
  tone = "neutral",
  variant = "default",
  ...props
}: ActionCardProps): ReactNode {
  const titleId = useId();
  const descriptionId = description === undefined ? undefined : `${titleId}-description`;
  const metaId = meta === undefined ? undefined : `${titleId}-meta`;

  return (
    <section
      aria-busy={panelIsBusy(state) ? true : undefined}
      aria-describedby={[descriptionId, metaId].filter(Boolean).join(" ") || undefined}
      aria-disabled={state === "disabled" ? true : undefined}
      aria-labelledby={titleId}
      aria-live={state === "stale" || state === "live" ? "polite" : undefined}
      className={classNames(
        css("actionCard"),
        css(`actionCard-${variant}`),
        css(`tone-${tone}`),
        className,
      )}
      data-state={state}
      role="group"
      {...props}
    >
      {icon === undefined ? null : (
        <span aria-hidden="true" className={css("actionCardIcon")}>
          <Icon name={icon} size={20} />
        </span>
      )}
      <div className={css("actionCardBody")}>
        <span className={css("actionCardTitle")} id={titleId}>
          {title}
        </span>
        {description === undefined ? null : (
          <p className={css("actionCardDescription")} id={descriptionId}>
            {description}
          </p>
        )}
        {meta === undefined ? null : (
          <p className={css("actionCardMeta")} id={metaId}>
            {meta}
          </p>
        )}
      </div>
      {action === undefined ? null : <div className={css("actionCardAction")}>{action}</div>}
    </section>
  );
}

function MetadataItem({
  item,
  labelId,
}: {
  readonly item: MetadataItemContract;
  readonly labelId: string;
}): ReactNode {
  return (
    <div className={classNames(css("metadataItem"), css(`tone-${item.tone ?? "neutral"}`))}>
      <dt className={css("metadataLabel")} id={labelId}>
        {item.label}
      </dt>
      <dd aria-labelledby={labelId} className={css("metadataValue")} role="definition">
        {item.value}
      </dd>
      {item.meta === undefined ? null : <dd className={css("metadataMeta")}>{item.meta}</dd>}
    </div>
  );
}

export type RouteMapFrameProps = Omit<HTMLAttributes<HTMLElement>, "children"> &
  Partial<RouteMapFrameContract> & {
    readonly children: ReactNode;
    readonly controls?: ReactNode | undefined;
    readonly label: string;
    readonly legend?: ReactNode | undefined;
  };

export function RouteMapFrame({
  children,
  className,
  controls,
  label,
  legend,
  state = "default",
  variant = "customerPreview",
  ...props
}: RouteMapFrameProps): ReactNode {
  return (
    <section
      aria-busy={state === "loading" ? true : undefined}
      aria-label={label}
      className={classNames(css("routeMapFrame"), css(`routeMapFrame-${variant}`), className)}
      data-state={state}
      data-variant={variant}
      role="region"
      {...props}
    >
      <div className={css("routeMapViewport")}>{children}</div>
      {controls === undefined ? null : <div className={css("routeMapControls")}>{controls}</div>}
      {legend === undefined ? null : <div className={css("routeMapLegendSlot")}>{legend}</div>}
    </section>
  );
}

export type MapMarkerProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> &
  Partial<Pick<MapMarkerContract, "meta" | "selected" | "tone">> &
  Pick<MapMarkerContract, "label" | "variant">;

export function MapMarker({
  className,
  label,
  meta,
  selected = false,
  tone,
  variant,
  ...props
}: MapMarkerProps): ReactNode {
  const markerTone = tone ?? mapMarkerTone(variant);
  const accessibleLabel = meta === undefined ? label : `${label}, ${meta}`;

  return (
    <span
      aria-current={selected ? "location" : undefined}
      aria-label={accessibleLabel}
      className={classNames(css("mapMarker"), css(`tone-${markerTone}`), className)}
      data-selected={selected ? "true" : "false"}
      data-variant={variant}
      role="img"
      {...props}
    >
      <span aria-hidden="true" className={css("mapMarkerGlyph")} />
      {meta === undefined ? null : <span className={css("mapMarkerMeta")}>{meta}</span>}
    </span>
  );
}

export type MapLegendProps = Omit<HTMLAttributes<HTMLUListElement>, "children"> &
  Partial<Pick<MapLegendContract, "variant">> &
  Pick<MapLegendContract, "items" | "label">;

export function MapLegend({
  className,
  items,
  label,
  variant = "customer",
  ...props
}: MapLegendProps): ReactNode {
  return (
    <ul
      aria-label={label}
      className={classNames(css("mapLegend"), className)}
      data-variant={variant}
      {...props}
    >
      {items.map((item) => (
        <li className={css("mapLegendItem")} key={item.id}>
          <span
            aria-hidden="true"
            className={classNames(css("mapLegendSwatch"), css(`tone-${item.tone ?? "neutral"}`))}
            data-marker={item.marker ?? "checkpoint"}
          />
          <span className={css("mapLegendLabel")}>{item.label}</span>
          {item.value === undefined ? null : (
            <span className={css("mapLegendValue")}>{item.value}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export type MapControlItem = Omit<MapControlContract, "icon"> & {
  readonly icon: IconName;
  readonly onClick?: ButtonProps["onClick"] | undefined;
};

export type MapControlsProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  readonly controls: readonly MapControlItem[];
  readonly label: string;
};

export function MapControls({ className, controls, label, ...props }: MapControlsProps): ReactNode {
  return (
    <div
      aria-label={label}
      className={classNames(css("mapControls"), className)}
      role="toolbar"
      {...props}
    >
      {controls.map((control) => (
        <IconButton
          aria-pressed={control.active === true ? true : undefined}
          data-control-variant={control.variant ?? "settings"}
          disabled={control.disabled ?? false}
          icon={control.icon}
          key={control.label}
          label={control.label}
          onClick={control.onClick}
          variant="secondary"
        />
      ))}
    </div>
  );
}

export type SectionHeaderState = "default" | "live" | "stale" | "countChanged";

export type SectionHeaderProps = {
  readonly actions?: ReactNode | undefined;
  readonly badge?: ReactNode | undefined;
  readonly description?: ReactNode | undefined;
  readonly expanded?: boolean | undefined;
  readonly icon?: IconName | undefined;
  readonly id?: string | undefined;
  readonly state?: SectionHeaderState | undefined;
  readonly title: ReactNode;
};

export function SectionHeader({
  actions,
  badge,
  description,
  expanded,
  icon,
  id,
  state = "default",
  title,
}: SectionHeaderProps): ReactNode {
  return (
    <div
      aria-live={state === "live" || state === "countChanged" ? "polite" : undefined}
      className={css("sectionHeader")}
      data-expanded={expanded === undefined ? undefined : expanded ? "true" : "false"}
      data-section-header
      data-state={state}
    >
      <div className={css("sectionHeaderText")}>
        <div className={css("sectionHeaderTitleRow")}>
          {icon === undefined ? null : (
            <span aria-hidden="true" className={css("sectionIcon")}>
              <Icon name={icon} size={18} />
            </span>
          )}
          <h2 className={css("sectionTitle")} id={id}>
            {title}
          </h2>
          {badge === undefined ? null : badge}
        </div>
        {description === undefined ? null : (
          <p className={css("sectionDescription")}>{description}</p>
        )}
      </div>
      {actions === undefined ? null : <div className={css("sectionActions")}>{actions}</div>}
    </div>
  );
}

export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> &
  Partial<BadgeContract> & {
    readonly children: ReactNode;
  };

export function Badge({
  children,
  className,
  state = "default",
  tone = "neutral",
  variant = "status",
  ...props
}: BadgeProps): ReactNode {
  return (
    <span
      aria-disabled={state === "disabled" ? true : undefined}
      aria-live={state === "live" ? "polite" : undefined}
      className={classNames(css("badge"), css(`badge-${variant}`), css(`tone-${tone}`), className)}
      data-state={state}
      {...props}
    >
      {children}
    </span>
  );
}

export type StatusDotProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  readonly label: ReactNode;
  readonly tone?: ComponentTone | undefined;
};

export function StatusDot({
  className,
  label,
  tone = "neutral",
  ...props
}: StatusDotProps): ReactNode {
  return (
    <span className={classNames(css("statusDot"), css(`tone-${tone}`), className)} {...props}>
      <span aria-hidden="true" className={css("statusDotGlyph")} />
      <span className={css("statusDotLabel")}>{label}</span>
    </span>
  );
}

export type MetricCardProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> &
  Omit<MetricCardContract, "tone"> &
  Partial<Pick<MetricCardContract, "tone">> & {
    readonly icon?: IconName | undefined;
  };

export function MetricCard({
  className,
  icon,
  label,
  state = "default",
  tone = "neutral",
  trend,
  value,
  ...props
}: MetricCardProps): ReactNode {
  return (
    <div
      aria-busy={state === "loading" || state === "pending" ? true : undefined}
      aria-live={state === "stale" || state === "live" ? "polite" : undefined}
      className={classNames(css("metricCard"), css(`tone-${tone}`), className)}
      data-state={state}
      {...props}
    >
      <span className={css("metricLabelRow")}>
        {icon === undefined ? null : (
          <Icon aria-hidden="true" className={css("metricIcon")} name={icon} size={16} />
        )}
        <span className={css("metricLabel")}>{label}</span>
      </span>
      <span className={css("metricValue")}>{value}</span>
      {trend === undefined ? null : <MetricTrend trend={trend} />}
    </div>
  );
}

export type MetricStripProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> &
  Omit<Partial<MetricStripContract>, "stateMessage"> & {
    readonly children: ReactNode;
    readonly stateMessage?: ReactNode | undefined;
  };

export function MetricStrip({
  children,
  className,
  state = "default",
  stateMessage,
  ...props
}: MetricStripProps): ReactNode {
  return (
    <div
      aria-busy={panelIsBusy(state) ? true : undefined}
      aria-live={state === "stale" || state === "live" ? "polite" : undefined}
      className={classNames(css("metricStrip"), className)}
      data-state={state}
      {...props}
    >
      {stateMessage === undefined ? null : (
        <div className={css("metricStripStateMessage")} role={panelStateMessageRole(state)}>
          {stateMessage}
        </div>
      )}
      {children}
    </div>
  );
}

export type RecordListItem = {
  readonly action?: ReactNode | undefined;
  readonly id: string;
  readonly meta?: ReactNode | undefined;
  readonly status?: ReactNode | undefined;
  readonly title: ReactNode;
};

export type RecordListProps = Omit<HTMLAttributes<HTMLUListElement>, "children"> &
  Omit<Partial<RecordListContract>, "stateMessage"> & {
    readonly emptyState?: ReactNode | undefined;
    readonly items: readonly RecordListItem[];
    readonly stateMessage?: ReactNode | undefined;
  };

export function RecordList({
  "aria-label": ariaLabel,
  className,
  emptyState,
  items,
  label,
  state = "default",
  stateMessage,
  ...props
}: RecordListProps): ReactNode {
  return (
    <ul
      aria-busy={panelIsBusy(state) ? true : undefined}
      aria-label={ariaLabel ?? label}
      aria-live={state === "stale" || state === "live" ? "polite" : undefined}
      className={classNames(css("recordList"), className)}
      data-state={state}
      {...props}
    >
      {stateMessage === undefined ? null : (
        <li className={css("recordListStateItem")}>
          <span className={css("recordListStateMessage")} role={panelStateMessageRole(state)}>
            {stateMessage}
          </span>
        </li>
      )}
      {items.length === 0 && emptyState !== undefined ? (
        <li className={css("recordListEmpty")}>{emptyState}</li>
      ) : null}
      {items.length === 0
        ? null
        : items.map((item) => (
            <li aria-label={recordItemLabel(item)} className={css("recordItem")} key={item.id}>
              {item.status === undefined ? null : (
                <div className={css("recordStatus")}>{item.status}</div>
              )}
              <div className={css("recordBody")}>
                <span className={css("recordTitle")}>{item.title}</span>
                {item.meta === undefined ? null : (
                  <span className={css("recordMeta")}>{item.meta}</span>
                )}
              </div>
              {item.action === undefined ? null : (
                <div className={css("recordAction")}>{item.action}</div>
              )}
            </li>
          ))}
    </ul>
  );
}

export type SegmentedControlOption = SegmentedControlOptionContract;

export type SegmentedControlProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onChange"
> & {
  readonly label: string;
  readonly onValueChange: (value: string) => void;
  readonly options: readonly SegmentedControlOption[];
  readonly value: string;
  readonly variant?: SegmentedControlVariant | undefined;
};

export function SegmentedControl({
  className,
  label,
  onValueChange,
  options,
  value,
  variant = "status",
  ...props
}: SegmentedControlProps): ReactNode {
  return (
    <div
      aria-label={label}
      className={classNames(css("segmentedControl"), className)}
      data-variant={variant}
      role="group"
      {...props}
    >
      {options.map((option) => (
        <button
          aria-label={
            option.count === undefined ? option.label : `${option.label} ${String(option.count)}`
          }
          aria-pressed={option.value === value}
          className={css("segment")}
          disabled={option.disabled === true}
          key={option.value}
          onClick={() => {
            onValueChange(option.value);
          }}
          type="button"
        >
          <span>{option.label}</span>
          {option.count === undefined ? null : (
            <span className={css("segmentCount")}>{option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export type DataTableColumn = DataTableColumnContract;

export type DataTableRow = DataTableRowContract & {
  readonly cells: Readonly<Record<string, ReactNode>>;
};

export type DataTableProps = Omit<HTMLAttributes<HTMLTableElement>, "children"> & {
  readonly caption: string;
  readonly columns: readonly DataTableColumn[];
  readonly emptyState?: ReactNode | undefined;
  readonly rows: readonly DataTableRow[];
  readonly variant?: DataTableVariant | undefined;
};

export function DataTable({
  caption,
  className,
  columns,
  emptyState,
  rows,
  variant = "standard",
  ...props
}: DataTableProps): ReactNode {
  if (rows.length === 0 && emptyState !== undefined) {
    return <div className={css("dataTableEmpty")}>{emptyState}</div>;
  }

  return (
    <div
      aria-label={`${caption} scroll area`}
      className={css("dataTableScroller")}
      role="region"
      tabIndex={0}
    >
      <table
        className={classNames(css("dataTable"), css(`dataTable-${variant}`), className)}
        {...props}
      >
        <caption className={css("visuallyHidden")}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                className={css("dataTableHeaderCell")}
                data-align={column.align ?? "start"}
                key={column.id}
                scope="col"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              aria-disabled={row.disabled === true ? "true" : undefined}
              aria-selected={row.selected === true ? "true" : undefined}
              className={css("dataTableRow")}
              data-disabled={row.disabled === true ? "true" : "false"}
              data-selected={row.selected === true ? "true" : "false"}
              key={row.id}
            >
              {columns.map((column) => (
                <td
                  className={css("dataTableCell")}
                  data-align={column.align ?? "start"}
                  key={`${row.id}-${column.id}`}
                >
                  {row.cells[column.id]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type PaginationProps = Omit<HTMLAttributes<HTMLElement>, "children"> &
  PaginationContract & {
    readonly label: string;
    readonly onNext?: (() => void) | undefined;
    readonly onPrevious?: (() => void) | undefined;
  };

export function Pagination({
  className,
  label,
  onNext,
  onPrevious,
  page,
  pageCount,
  rangeLabel,
  state = "default",
  variant = "full",
  ...props
}: PaginationProps): ReactNode {
  const paginationDisabled = state === "disabled" || panelIsBusy(state);
  const previousDisabled = paginationDisabled || page <= 1;
  const nextDisabled = paginationDisabled || page >= pageCount;

  return (
    <nav
      aria-busy={panelIsBusy(state) ? true : undefined}
      aria-disabled={state === "disabled" ? true : undefined}
      aria-label={label}
      className={classNames(css("pagination"), css(`pagination-${variant}`), className)}
      data-state={state}
      {...props}
    >
      <span className={css("paginationRange")}>{rangeLabel}</span>
      <div className={css("paginationActions")}>
        <button
          aria-label="Previous page"
          className={css("paginationButton")}
          disabled={previousDisabled}
          onClick={onPrevious}
          type="button"
        >
          Previous
        </button>
        <span className={css("paginationPage")}>
          {page} / {pageCount}
        </span>
        <button
          aria-label="Next page"
          className={css("paginationButton")}
          disabled={nextDisabled}
          onClick={onNext}
          type="button"
        >
          Next
        </button>
      </div>
    </nav>
  );
}

export type CapacityBarProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> &
  CapacityBarContract;

export function CapacityBar({
  className,
  label,
  max,
  tone = "primary",
  value,
  variant = "capacity",
  ...props
}: CapacityBarProps): ReactNode {
  const safeMax = max <= 0 ? 1 : max;
  const rawValue = Math.max(value, 0);
  const boundedValue = Math.min(rawValue, safeMax);
  const percent = Math.round((rawValue / safeMax) * 100);
  const fillPercent = Math.min(percent, 100);
  const overCapacity = rawValue > safeMax;
  const valueText = `${String(rawValue)} of ${String(safeMax)}, ${String(percent)}%${
    overCapacity ? ", over capacity" : ""
  }`;

  return (
    <div
      className={classNames(css("capacityBar"), css(`tone-${tone}`), className)}
      data-over-capacity={overCapacity ? "true" : "false"}
      data-variant={variant}
      {...props}
    >
      <div className={css("capacityBarHeader")}>
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div
        aria-label={label}
        aria-valuemax={safeMax}
        aria-valuemin={0}
        aria-valuenow={boundedValue}
        aria-valuetext={valueText}
        className={css("capacityTrack")}
        role="progressbar"
      >
        <span className={css("capacityFill")} style={{ inlineSize: `${String(fillPercent)}%` }} />
      </div>
    </div>
  );
}

export type TimelineEvent = TimelineEventContract;

export type TimelineProps = Omit<HTMLAttributes<HTMLOListElement>, "children"> & {
  readonly events: readonly TimelineEvent[];
  readonly label: string;
  readonly variant?: TimelineVariant | undefined;
};

export function Timeline({
  className,
  events,
  label,
  variant = "audit",
  ...props
}: TimelineProps): ReactNode {
  return (
    <ol
      aria-label={label}
      className={classNames(css("timeline"), css(`timeline-${variant}`), className)}
      data-variant={variant}
      {...props}
    >
      {events.map((event) => (
        <li
          aria-current={event.selected === true ? "step" : undefined}
          aria-label={timelineEventLabel(event)}
          className={classNames(css("timelineItem"), css(`tone-${event.tone ?? "neutral"}`))}
          data-selected={event.selected === true ? "true" : "false"}
          key={event.id}
        >
          <span aria-hidden="true" className={css("timelineMarker")} />
          <span className={css("timelineTimestamp")}>{event.timestamp}</span>
          <span className={css("timelineContent")}>
            <span className={css("timelineTitle")}>{event.title}</span>
            {event.meta === undefined ? null : (
              <span className={css("timelineMeta")}>{event.meta}</span>
            )}
          </span>
          {event.visibility === undefined ? null : (
            <Badge tone={event.tone ?? "neutral"} variant="environment">
              {event.visibility}
            </Badge>
          )}
          {event.durationMs === undefined ? null : (
            <span className={css("timelineDuration")}>{formatDuration(event.durationMs)}</span>
          )}
        </li>
      ))}
    </ol>
  );
}

export type WorkflowStep = WorkflowStepContract;

export type WorkflowListProps = Omit<HTMLAttributes<HTMLOListElement>, "children" | "onSelect"> &
  Omit<WorkflowListContract, "steps"> & {
    readonly onStepSelect?: ((step: WorkflowStep) => void) | undefined;
    readonly steps: readonly WorkflowStep[];
  };

export function WorkflowList({
  className,
  label,
  onStepSelect,
  steps,
  variant = "checkpointList",
  ...props
}: WorkflowListProps): ReactNode {
  return (
    <ol
      aria-label={label}
      className={classNames(css("workflowList"), css(`workflowList-${variant}`), className)}
      data-variant={variant}
      {...props}
    >
      {steps.map((step) => {
        const status = step.status ?? "pending";
        const tone = step.tone ?? workflowStepTone(status);
        const selected = step.selected === true || status === "current";
        const labelText = workflowStepLabel(step);
        const content = (
          <>
            <span aria-hidden="true" className={css("workflowMarkerSlot")}>
              <span className={css("workflowMarker")}>
                {status === "completed" ? (
                  <Icon aria-hidden="true" name="check" size={11} />
                ) : status === "exception" ? (
                  <Icon aria-hidden="true" name="alert" size={11} />
                ) : null}
              </span>
            </span>
            <span className={css("workflowBody")}>
              <span className={css("workflowTitle")}>{step.title}</span>
              {step.meta === undefined ? null : (
                <span className={css("workflowMeta")}>{step.meta}</span>
              )}
            </span>
            <span className={css("workflowStatus")}>{workflowStatusLabel(status)}</span>
            {step.trailing === undefined ? null : (
              <span className={css("workflowTrailing")}>{step.trailing}</span>
            )}
            {onStepSelect === undefined ? null : (
              <Icon aria-hidden="true" className={css("workflowChevron")} name="chevronRight" />
            )}
          </>
        );

        return (
          <li
            aria-current={selected ? "step" : undefined}
            aria-label={labelText}
            className={classNames(css("workflowStep"), css(`tone-${tone}`))}
            data-disabled={step.disabled === true ? "true" : "false"}
            data-selected={selected ? "true" : "false"}
            data-status={status}
            key={step.id}
          >
            {onStepSelect === undefined ? (
              <div className={css("workflowStepFrame")}>{content}</div>
            ) : (
              <button
                aria-label={labelText}
                className={css("workflowStepFrame")}
                disabled={step.disabled === true}
                onClick={() => {
                  onStepSelect(step);
                }}
                type="button"
              >
                {content}
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export type IconProps = {
  readonly "aria-hidden"?: "true";
  readonly className?: string | undefined;
  readonly name: IconName;
  readonly size?: number;
};

export function Icon({ className, name, size = 20, ...props }: IconProps): ReactNode {
  const Component = iconMap[name];
  return (
    <Component className={className} focusable="false" size={size} strokeWidth={2} {...props} />
  );
}

export type ShipmentPulseMarkProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  readonly animated?: boolean | undefined;
};

export function ShipmentPulseMark({
  animated = false,
  className,
  ...props
}: ShipmentPulseMarkProps): ReactNode {
  return (
    <svg
      aria-hidden="true"
      className={classNames(
        css("shipmentPulseMark"),
        animated ? css("shipmentPulseMark-animated") : undefined,
        className,
      )}
      focusable="false"
      viewBox="0 0 220 140"
      {...props}
    >
      <path className={css("shipmentPulseRoutePath")} d={loadingRoutePath} fill="none" />
      {animated
        ? loadingRouteFlowOffsets.map((offset) => (
            <circle
              className={css("loadingRouteFlowDot")}
              cx="0"
              cy="0"
              key={`flow-${String(offset)}`}
              r="5"
              style={{ "--route-flow-delay": `${String(offset * -1500)}ms` } as CSSProperties}
            />
          ))
        : null}
      {animated
        ? loadingRouteNodes.map((node, index) => (
            <circle
              className={classNames(css("loadingRouteNodePulse"), css(`routeNode-${node.color}`))}
              cx={node.x}
              cy={node.y}
              key={`${node.color}-pulse`}
              r="22"
              style={{ "--route-pulse-delay": `${String(index * 180)}ms` } as CSSProperties}
            />
          ))
        : null}
      {loadingRouteNodes.map((node) => (
        <circle
          className={css(`routeNode-${node.color}`)}
          cx={node.x}
          cy={node.y}
          key={`${node.color}-${String(node.x)}`}
          r="18"
        />
      ))}
    </svg>
  );
}

function buttonIconSize(size: ButtonSize): number {
  return size === "sm" ? 14 : 16;
}

function avatarAccessibleLabel(label: string, state: AvatarState): string {
  if (state === "unavailable") {
    return `${label}, unavailable`;
  }
  if (state === "impersonating") {
    return `${label}, impersonating local role`;
  }
  return label;
}

function StateFrame({
  action,
  description,
  icon,
  spinning = false,
  title,
  tone,
}: StateProps & {
  readonly icon: IconName;
  readonly spinning?: boolean;
  readonly tone: ComponentTone;
}): ReactNode {
  return (
    <section
      aria-label={nodeText(title)}
      className={classNames(css("stateFrame"), css(`tone-${tone}`))}
    >
      <Icon
        aria-hidden="true"
        className={spinning ? css("spin") : undefined}
        name={icon}
        size={24}
      />
      <div>
        <h2 className={css("stateTitle")}>{title}</h2>
        {description === undefined ? null : (
          <p className={css("stateDescription")}>{description}</p>
        )}
      </div>
      {action === undefined ? null : <div>{action}</div>}
    </section>
  );
}

function SideNavItem({
  collapsed,
  item,
}: {
  readonly collapsed: boolean;
  readonly item: ShellNavigationItem;
}): ReactNode {
  const content = (
    <>
      {item.icon === undefined ? null : <Icon aria-hidden="true" name={item.icon} size={18} />}
      <span className={css("sideNavLabel")}>{item.label}</span>
      {item.badge === undefined ? null : (
        <Badge tone={item.active === true ? "primary" : "neutral"} variant="count">
          {item.badge}
        </Badge>
      )}
    </>
  );
  const className = classNames(css("sideNavItem"), css(`sideNavItem-${item.variant ?? "side"}`));
  const label = collapsed ? item.label : undefined;

  if (item.disabled === true) {
    return (
      <button aria-label={label} className={className} disabled type="button">
        {content}
      </button>
    );
  }

  if (item.href !== undefined) {
    return (
      <a
        aria-current={item.active === true ? "page" : undefined}
        aria-label={label}
        className={className}
        data-active={item.active === true ? "true" : "false"}
        href={item.href}
        onClick={(event) => {
          if (item.onSelect !== undefined) {
            event.preventDefault();
          }
          item.onSelect?.(item.id);
        }}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      aria-label={label}
      className={className}
      data-active={item.active === true ? "true" : "false"}
      onClick={() => {
        item.onSelect?.(item.id);
      }}
      type="button"
    >
      {content}
    </button>
  );
}

function MetricTrend({ trend }: { readonly trend: MetricTrendContract }): ReactNode {
  return (
    <span className={css("metricTrend")} data-direction={trend.direction}>
      <span className={css("metricTrendDirection")}>{trend.direction}</span>
      <span>{trend.label}</span>
    </span>
  );
}

function panelHeaderNode(
  header: ReactNode | undefined,
  generatedHeaderId: string,
): { readonly labelledBy?: string | undefined; readonly node?: ReactNode | undefined } {
  if (!isValidElement(header) || header.type !== SectionHeader) {
    return { node: header };
  }

  const sectionHeader = header as ReactElement<SectionHeaderProps>;
  const headerId = sectionHeader.props.id ?? generatedHeaderId;
  return {
    labelledBy: headerId,
    node: cloneElement(sectionHeader, { id: headerId }),
  };
}

function recordItemLabel(item: RecordListItem): string | undefined {
  const labelParts = [nodeText(item.title), nodeText(item.meta)].filter(
    (value): value is string => value !== undefined && value.length > 0,
  );
  return labelParts.length === 0 ? undefined : labelParts.join(" ");
}

function timelineEventLabel(event: TimelineEvent): string {
  return [
    event.timestamp,
    event.title,
    event.meta,
    event.visibility,
    event.durationMs === undefined ? undefined : formatDuration(event.durationMs),
  ]
    .filter((value): value is string => value !== undefined && value.length > 0)
    .join(" ");
}

function iconButtonAccessibleLabel(
  label: string,
  badge: number | string | undefined,
  badgeLabel: string | undefined,
): string {
  if (badgeLabel !== undefined) {
    return `${label}, ${badgeLabel}`;
  }
  if (badge !== undefined) {
    return `${label}, ${String(badge)} updates`;
  }
  return label;
}

function workflowStepLabel(step: WorkflowStep): string {
  return [step.title, step.meta, workflowStatusLabel(step.status ?? "pending"), step.trailing]
    .filter((value): value is string => value !== undefined && value.length > 0)
    .join(" ");
}

function workflowStepTone(status: NonNullable<WorkflowStep["status"]>): ComponentTone {
  if (status === "completed") {
    return "success";
  }
  if (status === "current") {
    return "primary";
  }
  if (status === "exception") {
    return "danger";
  }
  if (status === "delayed") {
    return "warning";
  }
  return "neutral";
}

function workflowStatusLabel(status: NonNullable<WorkflowStep["status"]>): string {
  if (status === "completed") {
    return "Completed";
  }
  if (status === "current") {
    return "Current";
  }
  if (status === "exception") {
    return "Exception";
  }
  if (status === "delayed") {
    return "Delayed";
  }
  return "Pending";
}

function formatDuration(durationMs: number): string {
  if (durationMs < 1000) {
    return `${String(Math.round(durationMs))}ms`;
  }
  return `${(durationMs / 1000).toFixed(2)}s`;
}

function nodeText(node: ReactNode): string | undefined {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  return undefined;
}

function fieldValueLength(value: string | number | readonly string[] | undefined): number {
  if (typeof value === "string") {
    return value.length;
  }
  if (typeof value === "number") {
    return value.toString().length;
  }
  if (Array.isArray(value)) {
    return value.join("").length;
  }
  return 0;
}

function mapMarkerTone(variant: MapMarkerContract["variant"]): ComponentTone {
  if (variant === "exception") {
    return "danger";
  }
  if (variant === "completed" || variant === "customer") {
    return "success";
  }
  if (variant === "current" || variant === "driver") {
    return "primary";
  }
  if (variant === "pending") {
    return "neutral";
  }
  return "info";
}

function themeStyle(theme: SemanticTheme): CSSProperties {
  return {
    "--ui-color-surface-canvas": theme.color.surfaceCanvas,
    "--ui-color-surface-shell": theme.color.surfaceShell,
    "--ui-color-surface-panel": theme.color.surfacePanel,
    "--ui-color-surface-panel-raised": theme.color.surfacePanelRaised,
    "--ui-color-surface-panel-glass": theme.color.surfacePanelGlass,
    "--ui-color-surface": theme.color.surface,
    "--ui-color-surface-raised": theme.color.surfaceRaised,
    "--ui-color-text": theme.color.text,
    "--ui-color-text-secondary": theme.color.textSecondary,
    "--ui-color-text-muted": theme.color.textMuted,
    "--ui-color-text-disabled": theme.color.textDisabled,
    "--ui-color-border": theme.color.border,
    "--ui-color-border-subtle": theme.color.borderSubtle,
    "--ui-color-border-strong": theme.color.borderStrong,
    "--ui-color-primary": theme.color.primary,
    "--ui-color-primary-strong": theme.color.primaryStrong,
    "--ui-color-primary-soft": theme.color.primarySoft,
    "--ui-color-primary-text": theme.color.primaryText,
    "--ui-color-info": theme.color.info,
    "--ui-color-info-text": theme.color.infoText,
    "--ui-color-success": theme.color.success,
    "--ui-color-success-text": theme.color.successText,
    "--ui-color-warning": theme.color.warning,
    "--ui-color-warning-text": theme.color.warningText,
    "--ui-color-danger": theme.color.danger,
    "--ui-color-danger-text": theme.color.dangerText,
    "--ui-color-neutral": theme.color.neutral,
    "--ui-color-neutral-text": theme.color.neutralText,
    "--ui-color-map-route-active": theme.color.mapRouteActive,
    "--ui-color-map-route-exception": theme.color.mapRouteException,
    "--ui-color-map-route-pending": theme.color.mapRoutePending,
    "--ui-color-focus": theme.color.focus,
    "--ui-font-family-primary": theme.font.family.primary,
    "--ui-font-family-mono": theme.font.family.mono,
    "--ui-font-size-eyebrow": toPx(theme.font.size.eyebrow),
    "--ui-font-size-body": toPx(theme.font.size.body),
    "--ui-font-size-body-large": toPx(theme.font.size.bodyLarge),
    "--ui-font-size-section-title": toPx(theme.font.size.sectionTitle),
    "--ui-font-size-metric": toPx(theme.font.size.metricDesktop),
    "--ui-space-xs": toPx(theme.space.xs),
    "--ui-space-sm": toPx(theme.space.sm),
    "--ui-space-md": toPx(theme.space.md),
    "--ui-space-lg": toPx(theme.space.lg),
    "--ui-space-xl": toPx(theme.space.xl),
    "--ui-space-xxl": toPx(theme.space.xxl),
    "--ui-radius-sm": toPx(Math.min(theme.radius.sm, 8)),
    "--ui-radius-md": toPx(Math.min(theme.radius.md, 8)),
    "--ui-radius-lg": toPx(Math.min(theme.radius.lg, 8)),
    "--ui-radius-full": toPx(theme.radius.full),
    "--ui-topbar-desktop": toPx(theme.size.topbarDesktop),
    "--ui-sidebar-expanded": toPx(theme.size.sidebarDesktopExpanded),
    "--ui-sidebar-collapsed": toPx(theme.size.sidebarDesktopCollapsed),
    "--ui-control-min-desktop": toPx(theme.size.controlMinDesktop),
    "--ui-control-min-mobile": toPx(theme.size.controlMinMobile),
    "--ui-icon-button-desktop": toPx(theme.size.iconButtonDesktop),
    "--ui-icon-button-mobile": toPx(theme.size.iconButtonMobile),
    "--ui-shadow-panel": theme.shadow.panel,
    "--ui-shadow-glow-primary": theme.shadow.glowPrimary,
    "--ui-shadow-glow-danger": theme.shadow.glowDanger,
    "--ui-opacity-disabled": String(theme.opacity.disabled),
    "--ui-motion-instant": `${String(theme.motion.duration.instant)}ms`,
    "--ui-motion-fast": `${String(theme.motion.duration.fast)}ms`,
    "--ui-motion-base": `${String(theme.motion.duration.base)}ms`,
    "--ui-motion-slow": `${String(theme.motion.duration.slow)}ms`,
    "--ui-motion-easing-standard": theme.motion.easing.standard,
    "--ui-motion-easing-emphasized": theme.motion.easing.emphasized,
  } as CSSProperties;
}

function toPx(value: number): string {
  return `${String(value)}px`;
}

function classNames(...values: readonly (string | undefined)[]): string {
  return values.filter((value) => value !== undefined && value !== "").join(" ");
}

function css(name: string): string {
  return styles[name] ?? name;
}

export type { ButtonSize, ButtonVariant };
