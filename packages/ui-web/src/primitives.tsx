import {
  AlertCircle,
  Archive,
  Check,
  ChevronRight,
  CircleHelp,
  LoaderCircle,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  User,
  type LucideIcon,
} from "lucide-react";
import type {
  ButtonContract,
  ButtonSize,
  ButtonVariant,
  ComponentTone,
  FieldContract,
} from "@starter/ui-contracts";
import {
  darkTheme,
  lightTheme,
  themeModes,
  type SemanticTheme,
  type ThemeMode,
} from "@starter/tokens";
import type { ButtonHTMLAttributes, CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import styles from "./primitives.module.css";

const iconMap = {
  alert: AlertCircle,
  archive: Archive,
  check: Check,
  chevronRight: ChevronRight,
  help: CircleHelp,
  loader: LoaderCircle,
  moon: Moon,
  plus: Plus,
  refresh: RefreshCw,
  sun: Sun,
  user: User,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconMap;

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> &
  Partial<ButtonContract> & {
    readonly children: ReactNode;
  };

export function Button({
  children,
  className,
  disabled = false,
  loading = false,
  size = "md",
  tone = "neutral",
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
      {loading ? <Icon aria-hidden="true" className={css("spin")} name="loader" size={16} /> : null}
      <span className={css("buttonText")}>{children}</span>
    </button>
  );
}

export type IconButtonProps = Omit<ButtonProps, "children"> & {
  readonly label: string;
  readonly icon: IconName;
};

export function IconButton({ icon, label, ...props }: IconButtonProps): ReactNode {
  return (
    <Button aria-label={label} className={css("iconButton")} {...props}>
      <Icon aria-hidden="true" name={icon} size={18} />
    </Button>
  );
}

export type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> &
  Pick<FieldContract, "id" | "error" | "helpText" | "label" | "required">;

export function TextInput({
  error,
  helpText,
  id,
  label,
  required = false,
  ...props
}: TextInputProps): ReactNode {
  const helpId = helpText === undefined ? undefined : `${id}-help`;
  const errorId = error === undefined ? undefined : `${id}-error`;

  return (
    <FormField error={error} helpText={helpText} id={id} label={label} required={required}>
      <input
        aria-describedby={[helpId, errorId].filter(Boolean).join(" ") || undefined}
        aria-invalid={error === undefined ? undefined : true}
        className={css("input")}
        id={id}
        required={required}
        {...props}
      />
    </FormField>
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
  readonly title: ReactNode;
};

export function EmptyState({ action, description, title }: StateProps): ReactNode {
  return (
    <StateFrame
      icon="help"
      action={action}
      description={description}
      title={title}
      tone="neutral"
    />
  );
}

export function ErrorState({ action, description, title }: StateProps): ReactNode {
  return (
    <StateFrame
      icon="alert"
      action={action}
      description={description}
      title={title}
      tone="danger"
    />
  );
}

export function LoadingState({ description, title }: Omit<StateProps, "action">): ReactNode {
  return (
    <StateFrame icon="loader" description={description} title={title} tone="neutral" spinning />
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
    <section className={classNames(css("stateFrame"), css(`tone-${tone}`))}>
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

function themeStyle(theme: SemanticTheme): CSSProperties {
  return {
    "--ui-color-surface": theme.color.surface,
    "--ui-color-surface-raised": theme.color.surfaceRaised,
    "--ui-color-text": theme.color.text,
    "--ui-color-text-muted": theme.color.textMuted,
    "--ui-color-border": theme.color.border,
    "--ui-color-primary": theme.color.primary,
    "--ui-color-primary-text": theme.color.primaryText,
    "--ui-color-danger": theme.color.danger,
    "--ui-color-danger-text": theme.color.dangerText,
    "--ui-color-focus": theme.color.focus,
    "--ui-space-xs": toPx(theme.space.xs),
    "--ui-space-sm": toPx(theme.space.sm),
    "--ui-space-md": toPx(theme.space.md),
    "--ui-space-lg": toPx(theme.space.lg),
    "--ui-space-xl": toPx(theme.space.xl),
    "--ui-radius-sm": toPx(Math.min(theme.radius.sm, 8)),
    "--ui-radius-md": toPx(Math.min(theme.radius.md, 8)),
    "--ui-radius-lg": toPx(Math.min(theme.radius.lg, 8)),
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
