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
} from "lucide-react-native";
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
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput as NativeTextInput,
  type TextInputProps as NativeTextInputProps,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";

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

export const lightMobileTheme = lightTheme;
export const darkMobileTheme = darkTheme;

export type ButtonProps = Partial<ButtonContract> & {
  readonly accessibilityLabel?: string | undefined;
  readonly children: ReactNode;
  readonly onPress?: (() => void) | undefined;
  readonly testID?: string | undefined;
};

export function Button({
  accessibilityLabel,
  children,
  disabled = false,
  loading = false,
  onPress,
  size = "md",
  testID,
  tone = "neutral",
  variant = "primary",
}: ButtonProps): ReactNode {
  const isDisabled = disabled || loading;
  const theme = lightMobileTheme;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        buttonSizeStyle(size),
        buttonVariantStyle(theme, variant, tone),
        isDisabled ? styles.disabled : undefined,
        pressed && !isDisabled ? styles.pressed : undefined,
      ]}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={buttonTextColor(theme, variant, tone)} size="small" />
      ) : null}
      <Text style={[styles.buttonText, { color: buttonTextColor(theme, variant, tone) }]}>
        {children}
      </Text>
    </Pressable>
  );
}

export type IconButtonProps = Omit<ButtonProps, "accessibilityLabel" | "children"> & {
  readonly icon: IconName;
  readonly label: string;
};

export function IconButton({ icon, label, ...props }: IconButtonProps): ReactNode {
  return (
    <Button accessibilityLabel={label} {...props}>
      <Icon
        color={buttonTextColor(
          lightMobileTheme,
          props.variant ?? "primary",
          props.tone ?? "neutral",
        )}
        name={icon}
        size={18}
      />
    </Button>
  );
}

export type TextInputProps = Omit<NativeTextInputProps, "accessibilityLabel"> &
  Pick<FieldContract, "id" | "error" | "helpText" | "label" | "required">;

export function TextInput({
  error,
  helpText,
  id,
  label,
  required = false,
  ...props
}: TextInputProps): ReactNode {
  return (
    <FormField error={error} helpText={helpText} id={id} label={label} required={required}>
      <NativeTextInput
        accessibilityLabel={label}
        accessibilityState={{ disabled: props.editable === false }}
        style={[styles.input, error === undefined ? undefined : styles.inputError]}
        testID={props.testID ?? id}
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
    <View style={styles.formField} testID={`${id}-field`}>
      <Label required={required}>{label}</Label>
      {children}
      {helpText === undefined ? null : <Text style={styles.helpText}>{helpText}</Text>}
      <ValidationMessage>{error}</ValidationMessage>
    </View>
  );
}

export type LabelProps = {
  readonly children: ReactNode;
  readonly required?: boolean | undefined;
};

export function Label({ children, required = false }: LabelProps): ReactNode {
  return (
    <Text style={styles.label}>
      {children}
      {required ? <Text> *</Text> : null}
    </Text>
  );
}

export type ValidationMessageProps = {
  readonly children?: ReactNode;
};

export function ValidationMessage({ children }: ValidationMessageProps): ReactNode {
  if (children === undefined || children === null || children === "") {
    return null;
  }

  return (
    <Text accessibilityRole="alert" style={styles.validationMessage}>
      {children}
    </Text>
  );
}

export type ScreenProps = {
  readonly children: ReactNode;
  readonly mode?: Exclude<ThemeMode, "system"> | undefined;
};

export function Screen({ children, mode = "light" }: ScreenProps): ReactNode {
  const theme = mode === "dark" ? darkMobileTheme : lightMobileTheme;
  return <View style={[styles.screen, themedSurface(theme)]}>{children}</View>;
}

export type ContainerProps = {
  readonly children: ReactNode;
  readonly size?: "narrow" | "default" | "wide" | undefined;
};

export function Container({ children, size = "default" }: ContainerProps): ReactNode {
  return <View style={[styles.container, containerStyle(size)]}>{children}</View>;
}

export type StackProps = {
  readonly children: ReactNode;
  readonly gap?: "sm" | "md" | "lg" | undefined;
};

export function Stack({ children, gap = "md" }: StackProps): ReactNode {
  return <View style={[styles.stack, { gap: lightMobileTheme.space[gap] }]}>{children}</View>;
}

export type StateProps = {
  readonly action?: ReactNode;
  readonly description?: ReactNode;
  readonly title: ReactNode;
};

export function EmptyState({ action, description, title }: StateProps): ReactNode {
  return (
    <StateFrame
      action={action}
      description={description}
      icon="help"
      title={title}
      tone="neutral"
    />
  );
}

export function ErrorState({ action, description, title }: StateProps): ReactNode {
  return (
    <StateFrame
      action={action}
      description={description}
      icon="alert"
      title={title}
      tone="danger"
    />
  );
}

export function LoadingState({ description, title }: Omit<StateProps, "action">): ReactNode {
  return (
    <StateFrame description={description} icon="loader" spinning title={title} tone="neutral" />
  );
}

export type EnvironmentBadgeProps = {
  readonly appEnv: "local" | "test" | "staging" | "production";
};

export function EnvironmentBadge({ appEnv }: EnvironmentBadgeProps): ReactNode {
  if (appEnv === "production") {
    return null;
  }

  return <Text style={styles.environmentBadge}>{appEnv}</Text>;
}

export type ThemeControlProps = {
  readonly mode: ThemeMode;
  readonly onModeChange: (mode: ThemeMode) => void;
};

export function ThemeControl({ mode, onModeChange }: ThemeControlProps): ReactNode {
  return (
    <View accessibilityLabel="Theme" accessibilityRole="radiogroup" style={styles.segmentedControl}>
      {themeModes.map((themeMode) => (
        <Pressable
          accessibilityLabel={`Use ${themeMode} theme`}
          accessibilityRole="button"
          accessibilityState={{ selected: mode === themeMode }}
          key={themeMode}
          onPress={() => {
            onModeChange(themeMode);
          }}
          style={[styles.segment, mode === themeMode ? styles.segmentSelected : undefined]}
        >
          <Icon color={lightMobileTheme.color.text} name={themeModeIcon(themeMode)} size={14} />
          <Text style={styles.segmentText}>{themeMode}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export type IconProps = {
  readonly color?: string | undefined;
  readonly name: IconName;
  readonly size?: number | undefined;
};

export function Icon({
  color = lightMobileTheme.color.text,
  name,
  size = 20,
}: IconProps): ReactNode {
  const Component = iconMap[name];
  return <Component color={color} size={size} strokeWidth={2} />;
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
  readonly spinning?: boolean | undefined;
  readonly tone: ComponentTone;
}): ReactNode {
  const theme = lightMobileTheme;
  return (
    <View style={[styles.stateFrame, stateToneStyle(theme, tone)]}>
      {spinning ? (
        <ActivityIndicator color={theme.color.textMuted} />
      ) : (
        <Icon color={stateIconColor(theme, tone)} name={icon} size={24} />
      )}
      <View style={styles.stateTextBlock}>
        <Text style={styles.stateTitle}>{title}</Text>
        {description === undefined ? null : (
          <Text style={styles.stateDescription}>{description}</Text>
        )}
      </View>
      {action === undefined ? null : <View>{action}</View>}
    </View>
  );
}

function buttonSizeStyle(size: ButtonSize): StyleProp<ViewStyle> {
  if (size === "sm") {
    return styles.buttonSm;
  }
  if (size === "lg") {
    return styles.buttonLg;
  }
  return styles.buttonMd;
}

function buttonVariantStyle(
  theme: SemanticTheme,
  variant: ButtonVariant,
  tone: ComponentTone,
): StyleProp<ViewStyle> {
  const toneColor = tone === "danger" ? theme.color.danger : theme.color.primary;

  if (variant === "secondary") {
    return {
      backgroundColor: theme.color.surfaceRaised,
      borderColor: toneColor,
      borderWidth: StyleSheet.hairlineWidth,
    };
  }

  if (variant === "ghost") {
    return {
      backgroundColor: theme.color.surface,
      borderColor: theme.color.border,
      borderWidth: StyleSheet.hairlineWidth,
    };
  }

  return {
    backgroundColor: toneColor,
    borderColor: toneColor,
    borderWidth: StyleSheet.hairlineWidth,
  };
}

function buttonTextColor(
  theme: SemanticTheme,
  variant: ButtonVariant,
  tone: ComponentTone,
): string {
  if (variant === "primary") {
    return tone === "danger" ? theme.color.dangerText : theme.color.primaryText;
  }
  return tone === "danger" ? theme.color.danger : theme.color.primary;
}

function containerStyle(size: "narrow" | "default" | "wide"): StyleProp<ViewStyle> {
  if (size === "narrow") {
    return styles.containerNarrow;
  }
  if (size === "wide") {
    return styles.containerWide;
  }
  return styles.containerDefault;
}

function stateToneStyle(theme: SemanticTheme, tone: ComponentTone): StyleProp<ViewStyle> {
  return {
    borderColor: tone === "danger" ? theme.color.danger : theme.color.border,
  };
}

function stateIconColor(theme: SemanticTheme, tone: ComponentTone): string {
  return tone === "danger" ? theme.color.danger : theme.color.textMuted;
}

function themedSurface(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surface,
  };
}

function themeModeIcon(themeMode: ThemeMode): IconName {
  if (themeMode === "light") {
    return "sun";
  }
  if (themeMode === "dark") {
    return "moon";
  }
  return "help";
}

const textBase: TextStyle = {
  color: lightMobileTheme.color.text,
};

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    flexDirection: "row",
    gap: lightMobileTheme.space.sm,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
  },
  buttonLg: {
    paddingHorizontal: lightMobileTheme.space.xl,
    paddingVertical: lightMobileTheme.space.lg,
  },
  buttonMd: {
    paddingHorizontal: lightMobileTheme.space.lg,
    paddingVertical: lightMobileTheme.space.md,
  },
  buttonSm: {
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  container: {
    alignSelf: "center",
    width: "100%",
  },
  containerDefault: {
    maxWidth: 720,
  },
  containerNarrow: {
    maxWidth: 480,
  },
  containerWide: {
    maxWidth: 960,
  },
  disabled: {
    opacity: 0.56,
  },
  environmentBadge: {
    ...textBase,
    alignSelf: "flex-start",
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
    borderWidth: StyleSheet.hairlineWidth,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: lightMobileTheme.space.sm,
    paddingVertical: lightMobileTheme.space.xs,
    textTransform: "uppercase",
  },
  formField: {
    gap: lightMobileTheme.space.xs,
  },
  helpText: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 13,
  },
  input: {
    ...textBase,
    backgroundColor: lightMobileTheme.color.surface,
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    fontSize: 16,
    minHeight: 44,
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  inputError: {
    borderColor: lightMobileTheme.color.danger,
  },
  label: {
    ...textBase,
    fontSize: 14,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.78,
  },
  screen: {
    flex: 1,
  },
  segment: {
    alignItems: "center",
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
    flexDirection: "row",
    gap: lightMobileTheme.space.xs,
    minHeight: 44,
    paddingHorizontal: lightMobileTheme.space.md,
  },
  segmentSelected: {
    backgroundColor: lightMobileTheme.color.surfaceRaised,
  },
  segmentText: {
    ...textBase,
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  segmentedControl: {
    alignSelf: "flex-start",
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: lightMobileTheme.space.xs,
    padding: lightMobileTheme.space.xs,
  },
  stack: {
    width: "100%",
  },
  stateDescription: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 14,
  },
  stateFrame: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surfaceRaised,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    gap: lightMobileTheme.space.md,
    padding: lightMobileTheme.space.lg,
  },
  stateTextBlock: {
    alignItems: "center",
    gap: lightMobileTheme.space.xs,
  },
  stateTitle: {
    ...textBase,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  validationMessage: {
    ...textBase,
    color: lightMobileTheme.color.danger,
    fontSize: 13,
    fontWeight: "600",
  },
});

export type { ButtonSize, ButtonVariant };
