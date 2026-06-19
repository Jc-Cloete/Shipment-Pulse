import {
  AlertCircle,
  Archive,
  Bell,
  Calendar,
  Camera,
  Check,
  ChevronRight,
  CircleHelp,
  Cloud,
  Filter,
  Flag,
  Gauge,
  Layers,
  LoaderCircle,
  Map,
  Menu,
  Maximize2,
  MoreHorizontal,
  Moon,
  Plus,
  RefreshCw,
  Route,
  Search,
  Settings,
  Sun,
  Thermometer,
  Truck,
  User,
  Users,
  type LucideIcon,
} from "lucide-react-native";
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
  FieldContract,
  FormActionAlignment,
  HeroHeaderContract,
  MapControlContract,
  MapLegendContract,
  MapMarkerContract,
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
  SelectOptionContract,
  TextAreaContract,
  TimelineEventContract,
  TimelineVariant,
  WorkflowListContract,
  WorkflowListVariant,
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
  createContext,
  isValidElement,
  useEffect,
  useContext,
  useRef,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput as NativeTextInput,
  type TextInputProps as NativeTextInputProps,
  View,
  type DimensionValue,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

const iconMap = {
  alert: AlertCircle,
  archive: Archive,
  bell: Bell,
  calendar: Calendar,
  camera: Camera,
  check: Check,
  chevronRight: ChevronRight,
  cloud: Cloud,
  filter: Filter,
  flag: Flag,
  gauge: Gauge,
  help: CircleHelp,
  loader: LoaderCircle,
  layers: Layers,
  map: Map,
  menu: Menu,
  maximize: Maximize2,
  more: MoreHorizontal,
  moon: Moon,
  plus: Plus,
  refresh: RefreshCw,
  route: Route,
  search: Search,
  settings: Settings,
  sun: Sun,
  thermometer: Thermometer,
  truck: Truck,
  user: User,
  users: Users,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconMap;

export const lightMobileTheme = lightTheme;
export const darkMobileTheme = darkTheme;

const MobileThemeContext = createContext<SemanticTheme>(lightMobileTheme);
const loadingRoutePath = "M12 34C24 20 34 20 44 34C54 48 64 48 76 34";
const loadingRouteNodes = [
  { color: "success", x: 12, y: 34 },
  { color: "primary", x: 44, y: 34 },
  { color: "pending", x: 76, y: 34 },
] as const;
const loadingRouteFlowOffsets = [0, 0.18, 0.36] as const;

export type MobileThemeProviderProps = {
  readonly children: ReactNode;
  readonly mode?: Exclude<ThemeMode, "system"> | undefined;
};

export function MobileThemeProvider({
  children,
  mode = "light",
}: MobileThemeProviderProps): ReactNode {
  const theme = mode === "dark" ? darkMobileTheme : lightMobileTheme;

  return <MobileThemeContext.Provider value={theme}>{children}</MobileThemeContext.Provider>;
}

export function useMobileTheme(): SemanticTheme {
  return useContext(MobileThemeContext);
}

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
  const theme = useMobileTheme();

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
      {isTextButtonChild(children) ? (
        <Text style={[styles.buttonText, { color: buttonTextColor(theme, variant, tone) }]}>
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

export type IconButtonProps = Omit<ButtonProps, "accessibilityLabel" | "children"> & {
  readonly badge?: number | string | undefined;
  readonly badgeLabel?: string | undefined;
  readonly icon: IconName;
  readonly label: string;
};

export function IconButton({
  badge,
  badgeLabel,
  icon,
  label,
  tone = "neutral",
  variant = "primary",
  ...props
}: IconButtonProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <Button
      accessibilityLabel={iconButtonAccessibleLabel(label, badge, badgeLabel)}
      tone={tone}
      variant={variant}
      {...props}
    >
      <View style={styles.iconButtonContent}>
        <Icon color={buttonTextColor(theme, variant, tone)} name={icon} size={18} />
        {badge === undefined ? null : (
          <View style={styles.iconButtonBadge}>
            <Text style={styles.iconButtonBadgeText}>{badge}</Text>
          </View>
        )}
      </View>
    </Button>
  );
}

export type TextInputProps = Omit<NativeTextInputProps, "accessibilityLabel"> &
  Pick<FieldContract, "id" | "error" | "helpText" | "label" | "required"> & {
    readonly leadingIcon?: IconName | undefined;
    readonly pending?: boolean | undefined;
    readonly trailingIcon?: IconName | undefined;
  };

export function TextInput({
  editable,
  error,
  helpText,
  id,
  label,
  leadingIcon,
  pending = false,
  placeholderTextColor,
  required = false,
  selectionColor,
  style,
  trailingIcon,
  ...props
}: TextInputProps): ReactNode {
  const inputEditable = pending ? false : editable;
  const theme = useMobileTheme();
  const input = (
    <NativeTextInput
      accessibilityLabel={label}
      accessibilityState={{ busy: pending, disabled: inputEditable === false && !pending }}
      editable={inputEditable}
      placeholderTextColor={placeholderTextColor ?? theme.color.textMuted}
      selectionColor={selectionColor ?? theme.color.primary}
      style={[
        styles.input,
        inputThemeStyle(theme),
        leadingIcon === undefined ? undefined : styles.inputWithLeadingIcon,
        trailingIcon === undefined ? undefined : styles.inputWithTrailingIcon,
        error === undefined ? undefined : { borderColor: theme.color.danger },
        pending ? inputPendingStyle(theme) : undefined,
        style,
      ]}
      testID={props.testID ?? id}
      {...props}
    />
  );

  return (
    <FormField error={error} helpText={helpText} id={id} label={label} required={required}>
      {leadingIcon === undefined && trailingIcon === undefined ? (
        input
      ) : (
        <View style={styles.inputFrame}>
          {leadingIcon === undefined ? null : (
            <View
              accessible={false}
              importantForAccessibility="no"
              style={[styles.inputIcon, styles.inputIconLeading]}
              testID={`${id}-leading-icon`}
            >
              <Icon color={theme.color.textMuted} name={leadingIcon} size={16} />
            </View>
          )}
          {input}
          {trailingIcon === undefined ? null : (
            <View
              accessible={false}
              importantForAccessibility="no"
              style={[styles.inputIcon, styles.inputIconTrailing]}
              testID={`${id}-trailing-icon`}
            >
              <Icon color={theme.color.textMuted} name={trailingIcon} size={16} />
            </View>
          )}
        </View>
      )}
    </FormField>
  );
}

export type TextAreaProps = Omit<NativeTextInputProps, "accessibilityLabel" | "multiline"> &
  Pick<FieldContract, "id" | "error" | "helpText" | "label" | "required"> &
  Partial<Pick<TextAreaContract, "variant">> & {
    readonly pending?: boolean | undefined;
  };

export function TextArea({
  editable,
  error,
  helpText,
  id,
  label,
  maxLength,
  pending = false,
  placeholderTextColor,
  required = false,
  selectionColor,
  style,
  value,
  variant = "note",
  ...props
}: TextAreaProps): ReactNode {
  const inputEditable = pending ? false : editable;
  const theme = useMobileTheme();

  return (
    <FormField error={error} helpText={helpText} id={id} label={label} required={required}>
      <NativeTextInput
        accessibilityLabel={label}
        accessibilityState={{ busy: pending, disabled: inputEditable === false && !pending }}
        editable={inputEditable}
        maxLength={maxLength}
        multiline
        placeholderTextColor={placeholderTextColor ?? theme.color.textMuted}
        selectionColor={selectionColor ?? theme.color.primary}
        style={[
          styles.input,
          inputThemeStyle(theme),
          styles.textArea,
          textAreaVariantStyle(variant),
          error === undefined ? undefined : { borderColor: theme.color.danger },
          pending ? inputPendingStyle(theme) : undefined,
          style,
        ]}
        testID={props.testID ?? id}
        textAlignVertical="top"
        value={value}
        {...props}
      />
      {maxLength === undefined ? null : (
        <Text style={[styles.fieldCounter, { color: theme.color.textMuted }]}>
          {fieldValueLength(value ?? props.defaultValue)} / {maxLength}
        </Text>
      )}
    </FormField>
  );
}

export type SelectOption = SelectOptionContract;

export type SelectFieldProps = Pick<
  FieldContract,
  "id" | "error" | "helpText" | "label" | "required"
> & {
  readonly leadingIcon?: IconName | undefined;
  readonly loading?: boolean | undefined;
  readonly onValueChange?: ((value: string) => void) | undefined;
  readonly options: readonly SelectOption[];
  readonly testID?: string | undefined;
  readonly value: string;
  readonly variant?: SelectContract["variant"] | undefined;
};

export function SelectField({
  error,
  helpText,
  id,
  label,
  leadingIcon,
  loading = false,
  onValueChange,
  options,
  required = false,
  testID,
  value,
  variant = "form",
}: SelectFieldProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <FormField error={error} helpText={helpText} id={id} label={label} required={required}>
      <View
        accessibilityLabel={label}
        accessibilityRole="radiogroup"
        accessibilityState={{ busy: loading, disabled: loading }}
        style={[
          styles.selectField,
          selectFieldThemeStyle(theme),
          leadingIcon === undefined ? undefined : styles.selectFieldWithLeadingIcon,
          selectVariantStyle(variant),
          loading ? inputPendingStyle(theme) : undefined,
        ]}
        testID={testID ?? id}
      >
        {leadingIcon === undefined ? null : (
          <View
            accessible={false}
            importantForAccessibility="no"
            style={styles.selectLeadingIcon}
            testID={`${id}-leading-icon`}
          >
            <Icon color={theme.color.textMuted} name={leadingIcon} size={16} />
          </View>
        )}
        {options.map((option) => (
          <Pressable
            accessibilityLabel={option.label}
            accessibilityRole="button"
            accessibilityState={{
              disabled: option.disabled === true || loading,
              selected: option.value === value,
            }}
            disabled={option.disabled === true || loading}
            key={option.value}
            onPress={() => {
              onValueChange?.(option.value);
            }}
            style={({ pressed }) => [
              styles.selectOption,
              option.value === value ? selectedOptionStyle(theme) : undefined,
              option.disabled === true || loading ? styles.disabled : undefined,
              pressed && option.disabled !== true && !loading ? styles.pressed : undefined,
            ]}
          >
            <Text
              style={[
                styles.selectOptionText,
                {
                  color: option.value === value ? theme.color.primary : theme.color.textSecondary,
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </FormField>
  );
}

export type CheckboxFieldProps = Pick<
  FieldContract,
  "id" | "error" | "helpText" | "label" | "required"
> &
  Partial<Pick<CheckboxContract, "disabled" | "indeterminate" | "variant">> & {
    readonly checked: boolean;
    readonly onCheckedChange?: ((checked: boolean) => void) | undefined;
    readonly testID?: string | undefined;
  };

export function CheckboxField({
  checked,
  disabled = false,
  error,
  helpText,
  id,
  indeterminate = false,
  label,
  onCheckedChange,
  required = false,
  testID,
  variant = "default",
}: CheckboxFieldProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View style={styles.formField} testID={`${id}-field`}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="checkbox"
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        onPress={() => {
          onCheckedChange?.(!checked);
        }}
        style={({ pressed }) => [
          styles.checkboxLabel,
          checkboxLabelThemeStyle(theme),
          checkboxVariantStyle(variant),
          disabled ? styles.disabled : undefined,
          pressed && !disabled ? styles.pressed : undefined,
        ]}
        testID={testID ?? id}
      >
        <View
          style={[
            styles.checkboxBox,
            checkboxBoxThemeStyle(theme),
            checked || indeterminate ? checkboxBoxCheckedStyle(theme) : undefined,
          ]}
        >
          <Text style={[styles.checkboxGlyph, { color: theme.color.primaryText }]}>
            {indeterminate ? "-" : checked ? "✓" : ""}
          </Text>
        </View>
        <Text style={[styles.checkboxText, { color: theme.color.text }]}>
          {label}
          {required ? " *" : ""}
        </Text>
      </Pressable>
      {helpText === undefined ? null : (
        <Text style={[styles.helpText, { color: theme.color.textMuted }]}>{helpText}</Text>
      )}
      <ValidationMessage>{error}</ValidationMessage>
    </View>
  );
}

export type FormActionsProps = {
  readonly align?: FormActionAlignment | undefined;
  readonly children: ReactNode;
  readonly label: string;
  readonly testID?: string | undefined;
};

export function FormActions({
  align = "stretch",
  children,
  label,
  testID,
}: FormActionsProps): ReactNode {
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[styles.formActions, formActionsAlignmentStyle(align)]}
      testID={testID}
    >
      {children}
    </View>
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
  const theme = useMobileTheme();

  return (
    <View style={styles.formField} testID={`${id}-field`}>
      <Label required={required}>{label}</Label>
      {children}
      {helpText === undefined ? null : (
        <Text style={[styles.helpText, { color: theme.color.textMuted }]}>{helpText}</Text>
      )}
      <ValidationMessage>{error}</ValidationMessage>
    </View>
  );
}

export type LabelProps = {
  readonly children: ReactNode;
  readonly required?: boolean | undefined;
};

export function Label({ children, required = false }: LabelProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <Text style={[styles.label, { color: theme.color.text }]}>
      {children}
      {required ? <Text> *</Text> : null}
    </Text>
  );
}

export type ValidationMessageProps = {
  readonly children?: ReactNode;
};

export function ValidationMessage({ children }: ValidationMessageProps): ReactNode {
  const theme = useMobileTheme();

  if (children === undefined || children === null || children === "") {
    return null;
  }

  return (
    <Text
      accessibilityRole="alert"
      style={[styles.validationMessage, { color: theme.color.danger }]}
    >
      {children}
    </Text>
  );
}

export type ScreenProps = {
  readonly children: ReactNode;
  readonly mode?: Exclude<ThemeMode, "system"> | undefined;
  readonly scrollEnabled?: boolean | undefined;
  readonly testID?: string | undefined;
};

export function Screen({
  children,
  mode = "light",
  scrollEnabled = true,
  testID,
}: ScreenProps): ReactNode {
  const theme = mode === "dark" ? darkMobileTheme : lightMobileTheme;
  return (
    <ScrollView
      contentContainerStyle={styles.screenContent}
      keyboardShouldPersistTaps="handled"
      scrollEnabled={scrollEnabled}
      style={[styles.screen, themedSurface(theme)]}
      testID={testID}
    >
      {children}
    </ScrollView>
  );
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
  readonly testID?: string | undefined;
};

export function ThemeControl({ mode, onModeChange, testID }: ThemeControlProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessibilityLabel="Theme"
      accessibilityRole="radiogroup"
      style={[styles.segmentedControl, segmentedControlThemeStyle(theme)]}
      testID={testID}
    >
      {themeModes.map((themeMode) => {
        const selected = mode === themeMode;
        const color = selected ? theme.color.primary : theme.color.textSecondary;

        return (
          <Pressable
            accessibilityLabel={`Use ${themeMode} theme`}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            key={themeMode}
            onPress={() => {
              onModeChange(themeMode);
            }}
            style={[styles.segment, selected ? selectedOptionStyle(theme) : undefined]}
          >
            <Icon color={color} name={themeModeIcon(themeMode)} size={14} />
            <Text style={[styles.segmentText, { color }]}>{themeMode}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export type BrandLockupProps = Partial<BrandLockupContract> & {
  readonly testID?: string | undefined;
};

export function BrandLockup({
  name = "Shipment Pulse",
  testID,
  variant = "horizontal",
}: BrandLockupProps): ReactNode {
  return (
    <View
      style={[styles.brandLockup, variant === "compact" ? styles.brandLockupCompact : undefined]}
      testID={testID}
    >
      <View style={styles.brandMark}>
        <Text style={styles.brandMarkText}>SP</Text>
      </View>
      {variant === "mark" ? null : <Text style={styles.brandName}>{name}</Text>}
    </View>
  );
}

export type AvatarState = "default" | "unavailable" | "impersonating";

export type AvatarProps = {
  readonly initials: string;
  readonly label: string;
  readonly meta?: ReactNode | undefined;
  readonly state?: AvatarState | undefined;
  readonly testID?: string | undefined;
};

export function Avatar({
  initials,
  label,
  meta,
  state = "default",
  testID,
}: AvatarProps): ReactNode {
  return (
    <View
      accessible
      accessibilityLabel={avatarAccessibleLabel(label, state)}
      accessibilityState={{ disabled: state === "unavailable" }}
      style={[styles.avatar, avatarStateStyle(state)]}
      testID={testID}
    >
      <Text style={[styles.avatarInitials, avatarInitialsStateStyle(state)]}>{initials}</Text>
      {meta === undefined ? null : <Text style={styles.avatarMeta}>{meta}</Text>}
    </View>
  );
}

export type CommandHintProps = {
  readonly children: ReactNode;
  readonly disabled?: boolean | undefined;
  readonly testID?: string | undefined;
};

export function CommandHint({ children, disabled = false, testID }: CommandHintProps): ReactNode {
  return (
    <View
      accessibilityLabel={nodeText(children)}
      accessibilityState={{ disabled }}
      accessible
      style={[styles.commandHint, disabled ? styles.commandHintDisabled : undefined]}
      testID={testID}
    >
      <Text style={[styles.commandHintText, disabled ? styles.disabled : undefined]}>
        {children}
      </Text>
    </View>
  );
}

export type MobileAppHeaderProps = {
  readonly actions?: ReactNode | undefined;
  readonly brand?: ReactNode | undefined;
  readonly menu?:
    | {
        readonly label: string;
        readonly onPress?: (() => void) | undefined;
      }
    | undefined;
  readonly syncStatus?: ReactNode | undefined;
  readonly testID?: string | undefined;
};

export function MobileAppHeader({
  actions,
  brand = <BrandLockup variant="compact" />,
  menu,
  syncStatus,
  testID,
}: MobileAppHeaderProps): ReactNode {
  return (
    <View style={styles.mobileAppHeader} testID={testID}>
      <View style={styles.mobileHeaderLeading}>
        {menu === undefined ? null : (
          <IconButton icon="menu" label={menu.label} onPress={menu.onPress} variant="ghost" />
        )}
        <View style={styles.mobileHeaderBrand}>{brand}</View>
      </View>
      <View style={styles.mobileHeaderActions}>
        {syncStatus}
        {actions}
      </View>
    </View>
  );
}

export type BottomTabBarItem = Omit<NavigationItemContract, "icon"> & {
  readonly icon?: IconName | undefined;
  readonly onPress?: (() => void) | undefined;
};

export type BottomTabBarAction = {
  readonly icon?: IconName | undefined;
  readonly label: string;
  readonly onPress?: (() => void) | undefined;
};

export type BottomTabBarProps = {
  readonly accessibilityLabel?: string | undefined;
  readonly centralAction?: BottomTabBarAction | undefined;
  readonly items: readonly BottomTabBarItem[];
  readonly testID?: string | undefined;
};

export function BottomTabBar({
  accessibilityLabel = "Bottom navigation",
  centralAction,
  items,
  testID,
}: BottomTabBarProps): ReactNode {
  return (
    <View accessibilityLabel={accessibilityLabel} style={styles.bottomTabBar} testID={testID}>
      {items.map((item) => (
        <Pressable
          accessibilityLabel={bottomTabLabel(item)}
          accessibilityRole="button"
          accessibilityState={{ disabled: item.disabled === true, selected: item.active === true }}
          disabled={item.disabled === true}
          key={item.id}
          onPress={item.onPress}
          style={({ pressed }) => [
            styles.bottomTabItem,
            item.active === true ? styles.bottomTabItemActive : undefined,
            pressed && item.disabled !== true ? styles.pressed : undefined,
          ]}
        >
          {item.icon === undefined ? null : (
            <Icon
              color={
                item.active === true
                  ? lightMobileTheme.color.primary
                  : lightMobileTheme.color.textMuted
              }
              name={item.icon}
              size={20}
            />
          )}
          <Text
            style={[
              styles.bottomTabLabel,
              item.active === true ? styles.bottomTabLabelActive : undefined,
            ]}
          >
            {item.label}
          </Text>
          {item.badge === undefined ? null : (
            <Text style={styles.bottomTabBadge}>{item.badge}</Text>
          )}
        </Pressable>
      ))}
      {centralAction === undefined ? null : (
        <Pressable
          accessibilityLabel={centralAction.label}
          accessibilityRole="button"
          onPress={centralAction.onPress}
          style={({ pressed }) => [styles.bottomTabAction, pressed ? styles.pressed : undefined]}
        >
          {centralAction.icon === undefined ? null : (
            <Icon color={lightMobileTheme.color.primaryText} name={centralAction.icon} size={22} />
          )}
          <Text style={styles.bottomTabActionText}>{centralAction.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

export type PanelProps = Omit<Partial<PanelContract>, "stateMessage"> & {
  readonly accessibilityLabel?: string | undefined;
  readonly children: ReactNode;
  readonly footer?: ReactNode | undefined;
  readonly header?: ReactNode | undefined;
  readonly stateMessage?: ReactNode | undefined;
  readonly testID?: string | undefined;
};

export function Panel({
  accessibilityLabel,
  children,
  footer,
  header,
  state = "default",
  stateMessage,
  testID,
  variant = "standard",
}: PanelProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessibilityLabel={accessibilityLabel ?? panelAccessibilityLabel(header)}
      accessibilityRole="summary"
      accessibilityState={{
        busy: panelIsBusy(state),
        disabled: state === "disabled",
        selected: state === "selected",
      }}
      style={[
        styles.panel,
        panelVariantStyle(variant),
        { backgroundColor: theme.color.surfacePanel, borderColor: theme.color.borderSubtle },
        state === "disabled" ? styles.disabled : undefined,
      ]}
      testID={testID}
    >
      {header === undefined ? null : <View style={styles.panelHeader}>{header}</View>}
      {stateMessage === undefined ? null : (
        <Text
          accessibilityLiveRegion={panelStateMessageLiveRegion(state)}
          accessibilityRole={panelStateMessageRole(state)}
          style={[
            styles.panelStateMessage,
            {
              color:
                state === "error" || state === "danger" ? theme.color.danger : theme.color.text,
            },
            panelStateMessageStyle(state),
          ]}
        >
          {stateMessage}
        </Text>
      )}
      <View style={styles.panelBody}>{children}</View>
      {footer === undefined ? null : <View style={styles.panelFooter}>{footer}</View>}
    </View>
  );
}

function panelIsBusy(state: ComponentState): boolean {
  return state === "loading" || state === "pending";
}

function panelStateMessageLiveRegion(state: ComponentState): "polite" | undefined {
  if (state === "error" || state === "danger") {
    return undefined;
  }
  return "polite";
}

function panelStateMessageRole(state: ComponentState): "alert" | undefined {
  if (state === "error" || state === "danger") {
    return "alert";
  }
  return undefined;
}

function panelStateMessageStyle(state: ComponentState): StyleProp<TextStyle> {
  if (state === "error" || state === "danger") {
    return styles.panelStateMessageDanger;
  }
  if (state === "stale") {
    return styles.panelStateMessageStale;
  }
  return undefined;
}

export type HeroHeaderProps = Partial<Pick<HeroHeaderContract, "variant">> & {
  readonly actions?: ReactNode | undefined;
  readonly badges?: ReactNode | undefined;
  readonly eyebrow?: ReactNode | undefined;
  readonly metadata?: ReactNode | undefined;
  readonly subtitle?: ReactNode | undefined;
  readonly testID?: string | undefined;
  readonly title: ReactNode;
};

export function HeroHeader({
  actions,
  badges,
  eyebrow,
  metadata,
  subtitle,
  testID,
  title,
  variant = "page",
}: HeroHeaderProps): ReactNode {
  const titleText = nodeText(title);
  const theme = useMobileTheme();

  return (
    <View
      accessible
      accessibilityLabel={titleText}
      accessibilityRole="header"
      style={[
        styles.heroHeader,
        heroHeaderVariantStyle(variant),
        { backgroundColor: theme.color.surfacePanel, borderColor: theme.color.borderSubtle },
      ]}
      testID={testID}
    >
      <View style={styles.heroHeaderMain}>
        <View style={styles.heroHeaderText}>
          {eyebrow === undefined ? null : (
            <Text style={[styles.heroEyebrow, { color: theme.color.textMuted }]}>{eyebrow}</Text>
          )}
          <View style={styles.heroTitleRow}>
            <Text style={[styles.heroTitle, { color: theme.color.text }]}>{title}</Text>
            {badges === undefined ? null : <View style={styles.heroBadges}>{badges}</View>}
          </View>
          {subtitle === undefined ? null : (
            <Text style={[styles.heroSubtitle, { color: theme.color.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
        {actions === undefined ? null : <View style={styles.heroActions}>{actions}</View>}
      </View>
      {metadata === undefined ? null : <View style={styles.heroMetadata}>{metadata}</View>}
    </View>
  );
}

export type MetadataStripProps = Partial<Pick<MetadataStripContract, "variant">> &
  Pick<MetadataStripContract, "items" | "label"> & {
    readonly testID?: string | undefined;
  };

export function MetadataStrip({
  items,
  label,
  testID,
  variant = "inline",
}: MetadataStripProps): ReactNode {
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[styles.metadataStrip, metadataStripVariantStyle(variant)]}
      testID={testID}
    >
      {items.map((item) => (
        <MetadataItem item={item} key={item.id} />
      ))}
    </View>
  );
}

export type ActionCardProps = Partial<
  Pick<ActionCardContract, "description" | "meta" | "state" | "tone" | "variant">
> & {
  readonly action?: ReactNode | undefined;
  readonly icon?: IconName | undefined;
  readonly testID?: string | undefined;
  readonly title: ReactNode;
};

export function ActionCard({
  action,
  description,
  icon,
  meta,
  state = "default",
  testID,
  title,
  tone = "neutral",
  variant = "default",
}: ActionCardProps): ReactNode {
  const titleText = nodeText(title);
  const accessibilityLabel = [titleText, description, meta].filter(Boolean).join(", ");
  const theme = useMobileTheme();

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="summary"
      accessibilityState={{
        busy: state === "loading" || state === "pending",
        disabled: state === "disabled",
        selected: state === "selected",
      }}
      style={[
        styles.actionCard,
        actionCardVariantStyle(variant),
        toneSurfaceStyle(tone, theme),
        actionCardStateStyle(state, tone, theme),
      ]}
      testID={testID}
    >
      {icon === undefined ? null : (
        <View style={[styles.actionCardIcon, { borderColor: toneColor(theme, tone) }]}>
          <Icon color={toneColor(theme, tone)} name={icon} size={20} />
        </View>
      )}
      <View style={styles.actionCardBody}>
        <Text style={[styles.actionCardTitle, { color: theme.color.text }]}>{title}</Text>
        {description === undefined ? null : (
          <Text style={[styles.actionCardDescription, { color: theme.color.textSecondary }]}>
            {description}
          </Text>
        )}
        {meta === undefined ? null : (
          <Text style={[styles.actionCardMeta, { color: theme.color.textMuted }]}>{meta}</Text>
        )}
      </View>
      {action === undefined ? null : <View style={styles.actionCardAction}>{action}</View>}
    </View>
  );
}

function MetadataItem({ item }: { readonly item: MetadataItemContract }): ReactNode {
  const theme = useMobileTheme();

  return (
    <View style={[styles.metadataItem, toneSurfaceStyle(item.tone ?? "neutral", theme)]}>
      <Text style={[styles.metadataLabel, { color: theme.color.textMuted }]}>{item.label}</Text>
      <Text style={[styles.metadataValue, { color: theme.color.text }]}>{item.value}</Text>
      {item.meta === undefined ? null : (
        <Text style={[styles.metadataMeta, { color: theme.color.textMuted }]}>{item.meta}</Text>
      )}
    </View>
  );
}

export type RouteMapFrameProps = Partial<RouteMapFrameContract> & {
  readonly children: ReactNode;
  readonly controls?: ReactNode | undefined;
  readonly label: string;
  readonly legend?: ReactNode | undefined;
  readonly testID?: string | undefined;
};

export function RouteMapFrame({
  children,
  controls,
  label,
  legend,
  state = "default",
  testID,
  variant = "customerPreview",
}: RouteMapFrameProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessible
      accessibilityLabel={label}
      accessibilityRole="summary"
      accessibilityState={{
        busy: state === "loading",
        disabled: state === "disabled",
        selected: state === "selected",
      }}
      style={[
        styles.routeMapFrame,
        routeMapFrameThemeStyle(theme),
        routeMapVariantStyle(variant),
        stateRouteMapStyle(state, theme),
      ]}
      testID={testID}
    >
      <View
        style={[
          styles.routeMapViewport,
          routeMapViewportThemeStyle(theme),
          routeMapViewportVariantStyle(variant),
        ]}
        testID={testID === undefined ? undefined : `${testID}.viewport`}
      >
        {children}
      </View>
      {controls === undefined ? null : <View style={styles.routeMapControls}>{controls}</View>}
      {legend === undefined ? null : <View style={styles.routeMapLegendSlot}>{legend}</View>}
    </View>
  );
}

export type MapMarkerProps = Partial<Pick<MapMarkerContract, "meta" | "selected" | "tone">> &
  Pick<MapMarkerContract, "label" | "variant"> & {
    readonly testID?: string | undefined;
  };

export function MapMarker({
  label,
  meta,
  selected = false,
  testID,
  tone,
  variant,
}: MapMarkerProps): ReactNode {
  const markerTone = tone ?? mapMarkerTone(variant);
  const theme = useMobileTheme();
  const color = toneColor(theme, markerTone);

  return (
    <View
      accessible
      accessibilityLabel={meta === undefined ? label : `${label}, ${meta}`}
      accessibilityRole="image"
      accessibilityState={{ selected }}
      style={styles.mapMarker}
      testID={testID}
    >
      <View
        style={[
          styles.mapMarkerGlyph,
          variant === "exception" ? styles.mapMarkerException : undefined,
          { backgroundColor: theme.color.surface, borderColor: color, shadowColor: color },
          selected ? styles.mapMarkerSelected : undefined,
        ]}
      >
        <View style={[styles.mapMarkerDot, { backgroundColor: color }]} />
      </View>
      {meta === undefined ? null : (
        <Text style={[styles.mapMarkerMeta, { color: theme.color.textMuted }]}>{meta}</Text>
      )}
    </View>
  );
}

export type MapLegendProps = Partial<Pick<MapLegendContract, "variant">> &
  Pick<MapLegendContract, "items" | "label"> & {
    readonly testID?: string | undefined;
  };

export function MapLegend({
  items,
  label,
  testID,
  variant = "customer",
}: MapLegendProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[styles.mapLegend, mapLegendThemeStyle(theme), mapLegendVariantStyle(variant)]}
      testID={testID}
    >
      {items.map((item) => {
        const markerTone = item.tone ?? mapMarkerTone(item.marker ?? "checkpoint");
        return (
          <View key={item.id} style={styles.mapLegendItem}>
            <View
              style={[
                styles.mapLegendSwatch,
                { backgroundColor: toneColor(theme, markerTone) },
                item.marker === "exception" ? styles.mapLegendSwatchException : undefined,
              ]}
            />
            <Text style={[styles.mapLegendLabel, { color: theme.color.textSecondary }]}>
              {item.label}
            </Text>
            {item.value === undefined ? null : (
              <Text style={[styles.mapLegendValue, { color: theme.color.textMuted }]}>
                {item.value}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

export type MapControlItem = Omit<MapControlContract, "icon"> & {
  readonly icon: IconName;
  readonly onPress?: (() => void) | undefined;
};

export type MapControlsProps = {
  readonly controls: readonly MapControlItem[];
  readonly label: string;
  readonly testID?: string | undefined;
};

export function MapControls({ controls, label, testID }: MapControlsProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[styles.mapControls, mapControlsThemeStyle(theme)]}
      testID={testID}
    >
      {controls.map((control) => (
        <Pressable
          accessibilityLabel={control.label}
          accessibilityRole="button"
          accessibilityState={{ disabled: control.disabled === true, selected: control.active }}
          disabled={control.disabled === true}
          key={control.label}
          onPress={control.onPress}
          style={({ pressed }) => [
            styles.mapControlButton,
            mapControlButtonThemeStyle(theme),
            control.active === true ? mapControlButtonActiveStyle(theme) : undefined,
            pressed && control.disabled !== true ? styles.pressed : undefined,
            control.disabled === true ? styles.disabled : undefined,
          ]}
        >
          <Icon
            color={control.active === true ? theme.color.primary : theme.color.text}
            name={control.icon}
            size={18}
          />
        </Pressable>
      ))}
    </View>
  );
}

export type SectionHeaderProps = {
  readonly actions?: ReactNode | undefined;
  readonly badge?: ReactNode | undefined;
  readonly description?: ReactNode | undefined;
  readonly expanded?: boolean | undefined;
  readonly state?: SectionHeaderState | undefined;
  readonly title: ReactNode;
};

export type SectionHeaderState = "default" | "live" | "stale" | "countChanged";

export function SectionHeader({
  actions,
  badge,
  description,
  expanded,
  state = "default",
  title,
}: SectionHeaderProps): ReactNode {
  const accessibilityLabel = sectionHeaderAccessibilityLabel(title, state, expanded);
  const theme = useMobileTheme();

  return (
    <View
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ expanded }}
      style={[styles.sectionHeader, sectionHeaderStateStyle(state)]}
    >
      <View style={styles.sectionHeaderText}>
        <View style={styles.sectionHeaderTitleRow}>
          <Text style={[styles.sectionTitle, { color: theme.color.text }]}>{title}</Text>
          {badge === undefined ? null : badge}
        </View>
        {description === undefined ? null : (
          <Text style={[styles.sectionDescription, { color: theme.color.textSecondary }]}>
            {description}
          </Text>
        )}
      </View>
      {actions === undefined ? null : <View style={styles.sectionActions}>{actions}</View>}
    </View>
  );
}

export type BadgeProps = Partial<BadgeContract> & {
  readonly children: ReactNode;
  readonly testID?: string | undefined;
};

export function Badge({
  children,
  state = "default",
  testID,
  tone = "neutral",
  variant = "status",
}: BadgeProps): ReactNode {
  const label = nodeText(children);
  const theme = useMobileTheme();

  return (
    <View
      accessibilityLabel={label}
      accessibilityLiveRegion={state === "live" ? "polite" : undefined}
      accessibilityState={{
        disabled: state === "disabled",
        selected: state === "selected",
      }}
      accessible
      style={[
        styles.badge,
        badgeVariantStyle(variant),
        toneSurfaceStyle(tone, theme),
        badgeStateStyle(state),
      ]}
      testID={testID}
    >
      {state === "live" ? (
        <View style={[styles.badgeLiveDot, { backgroundColor: toneColor(theme, tone) }]} />
      ) : null}
      <Text
        accessibilityLiveRegion={state === "live" ? "polite" : undefined}
        style={[styles.badgeText, { color: toneColor(theme, tone) }]}
      >
        {children}
      </Text>
    </View>
  );
}

export type StatusDotProps = {
  readonly label: ReactNode;
  readonly tone?: ComponentTone | undefined;
};

export function StatusDot({ label, tone = "neutral" }: StatusDotProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View accessible accessibilityLabel={nodeText(label)} style={styles.statusDot}>
      <View style={[styles.statusDotGlyph, { backgroundColor: toneColor(theme, tone) }]} />
      <Text style={[styles.statusDotLabel, { color: theme.color.text }]}>{label}</Text>
    </View>
  );
}

export type MetricCardProps = Omit<MetricCardContract, "tone"> &
  Partial<Pick<MetricCardContract, "tone">>;

export function MetricCard({
  label,
  state = "default",
  tone = "neutral",
  trend,
  value,
}: MetricCardProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessibilityLabel={`${label} ${value}`}
      accessibilityLiveRegion={state === "stale" || state === "live" ? "polite" : undefined}
      accessibilityRole="summary"
      accessibilityState={{
        busy: state === "loading" || state === "pending",
        disabled: state === "disabled",
        selected: state === "selected",
      }}
      style={[
        styles.metricCard,
        toneSurfaceStyle(tone, theme),
        metricCardStateStyle(state, tone, theme),
      ]}
    >
      <Text style={[styles.metricLabel, { color: theme.color.textMuted }]}>{label}</Text>
      <Text style={[styles.metricValue, { color: theme.color.text }]}>{value}</Text>
      {trend === undefined ? null : <MetricTrend trend={trend} />}
    </View>
  );
}

function metricCardStateStyle(
  state: NonNullable<MetricCardContract["state"]>,
  tone: ComponentTone,
  theme: SemanticTheme = lightMobileTheme,
): StyleProp<ViewStyle> {
  if (state === "selected") {
    return [styles.metricCardSelected, { borderColor: toneColor(theme, tone) }];
  }
  if (state === "loading" || state === "pending") {
    return styles.metricCardLoading;
  }
  if (state === "stale") {
    return styles.metricCardStale;
  }
  if (state === "disabled") {
    return styles.disabled;
  }
  return undefined;
}

export type MetricStripProps = Omit<Partial<MetricStripContract>, "stateMessage"> & {
  readonly accessibilityLabel?: string | undefined;
  readonly children: ReactNode;
  readonly stateMessage?: ReactNode | undefined;
  readonly testID?: string | undefined;
};

export function MetricStrip({
  accessibilityLabel,
  children,
  state = "default",
  stateMessage,
  testID,
}: MetricStripProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityLiveRegion={state === "stale" || state === "live" ? "polite" : undefined}
      accessibilityRole="summary"
      accessibilityState={{
        busy: panelIsBusy(state),
        disabled: state === "disabled",
        selected: state === "selected",
      }}
      style={[
        styles.metricStrip,
        { backgroundColor: theme.color.surfacePanel, borderColor: theme.color.borderSubtle },
        metricStripStateStyle(state),
      ]}
      testID={testID}
    >
      {stateMessage === undefined ? null : (
        <Text
          accessibilityLiveRegion={panelStateMessageLiveRegion(state)}
          accessibilityRole={panelStateMessageRole(state)}
          style={[
            styles.metricStripStateMessage,
            {
              color:
                state === "error" || state === "danger" ? theme.color.danger : theme.color.text,
            },
            panelStateMessageStyle(state),
          ]}
        >
          {stateMessage}
        </Text>
      )}
      {children}
    </View>
  );
}

function metricStripStateStyle(
  state: NonNullable<MetricStripContract["state"]>,
): StyleProp<ViewStyle> {
  if (state === "loading" || state === "pending") {
    return styles.metricStripLoading;
  }
  if (state === "stale") {
    return styles.metricStripStale;
  }
  if (state === "disabled") {
    return styles.disabled;
  }
  return undefined;
}

export type RecordListItem = {
  readonly action?: ReactNode | undefined;
  readonly id: string;
  readonly meta?: ReactNode | undefined;
  readonly status?: ReactNode | undefined;
  readonly title: ReactNode;
};

export type RecordListProps = Omit<Partial<RecordListContract>, "stateMessage"> & {
  readonly accessibilityLabel?: string | undefined;
  readonly emptyState?: ReactNode | undefined;
  readonly items: readonly RecordListItem[];
  readonly stateMessage?: ReactNode | undefined;
  readonly testID?: string | undefined;
};

export function RecordList({
  accessibilityLabel,
  emptyState,
  items,
  label,
  state = "default",
  stateMessage,
  testID,
}: RecordListProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityLiveRegion={state === "stale" || state === "live" ? "polite" : undefined}
      accessibilityRole="summary"
      accessibilityState={{
        busy: panelIsBusy(state),
        disabled: state === "disabled",
        selected: state === "selected",
      }}
      style={[
        styles.recordList,
        { backgroundColor: theme.color.surfacePanel, borderColor: theme.color.borderSubtle },
        recordListStateStyle(state),
      ]}
      testID={testID}
    >
      {stateMessage === undefined ? null : (
        <Text
          accessibilityLiveRegion={panelStateMessageLiveRegion(state)}
          accessibilityRole={panelStateMessageRole(state)}
          style={[
            styles.recordListStateMessage,
            {
              color:
                state === "error" || state === "danger" ? theme.color.danger : theme.color.text,
            },
            panelStateMessageStyle(state),
          ]}
        >
          {stateMessage}
        </Text>
      )}
      {items.length === 0 && emptyState !== undefined ? (
        <View style={styles.recordListEmpty}>{emptyState}</View>
      ) : null}
      {items.length === 0
        ? null
        : items.map((item) => (
            <View
              key={item.id}
              style={[
                styles.recordItem,
                {
                  backgroundColor: theme.color.surfacePanelRaised,
                  borderColor: theme.color.borderSubtle,
                },
              ]}
            >
              {item.status === undefined ? null : (
                <View style={styles.recordStatus}>{item.status}</View>
              )}
              <View style={styles.recordBody}>
                <Text style={[styles.recordTitle, { color: theme.color.text }]}>{item.title}</Text>
                {item.meta === undefined ? null : (
                  <Text style={[styles.recordMeta, { color: theme.color.textMuted }]}>
                    {item.meta}
                  </Text>
                )}
              </View>
              {item.action === undefined ? null : (
                <View style={styles.recordAction}>{item.action}</View>
              )}
            </View>
          ))}
    </View>
  );
}

function recordListStateStyle(
  state: NonNullable<RecordListContract["state"]>,
): StyleProp<ViewStyle> {
  if (state === "loading" || state === "pending") {
    return styles.recordListLoading;
  }
  if (state === "stale") {
    return styles.recordListStale;
  }
  if (state === "disabled") {
    return styles.disabled;
  }
  return undefined;
}

export type SegmentedControlOption = SegmentedControlOptionContract;

export type SegmentedControlProps = {
  readonly label: string;
  readonly onValueChange: (value: string) => void;
  readonly options: readonly SegmentedControlOption[];
  readonly testID?: string | undefined;
  readonly value: string;
  readonly variant?: SegmentedControlVariant | undefined;
};

export function SegmentedControl({
  label,
  onValueChange,
  options,
  testID,
  value,
  variant = "status",
}: SegmentedControlProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="radiogroup"
      style={[
        styles.segmentedControl,
        segmentedControlThemeStyle(theme),
        segmentedControlVariantStyle(variant),
      ]}
      testID={testID}
    >
      {options.map((option) => (
        <Pressable
          accessibilityLabel={segmentedOptionLabel(option)}
          accessibilityRole="button"
          accessibilityState={{
            disabled: option.disabled === true,
            selected: option.value === value,
          }}
          disabled={option.disabled === true}
          key={option.value}
          onPress={() => {
            onValueChange(option.value);
          }}
          style={({ pressed }) => [
            styles.segment,
            option.value === value ? selectedOptionStyle(theme) : undefined,
            pressed && option.disabled !== true ? styles.pressed : undefined,
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              {
                color: option.value === value ? theme.color.primary : theme.color.textSecondary,
              },
            ]}
          >
            {option.label}
          </Text>
          {option.count === undefined ? null : (
            <Text style={styles.segmentCount}>{option.count}</Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}

export type PaginationProps = PaginationContract & {
  readonly label: string;
  readonly onNext?: (() => void) | undefined;
  readonly onPrevious?: (() => void) | undefined;
  readonly testID?: string | undefined;
};

export function Pagination({
  label,
  onNext,
  onPrevious,
  page,
  pageCount,
  rangeLabel,
  state = "default",
  testID,
  variant = "full",
}: PaginationProps): ReactNode {
  const paginationDisabled = state === "disabled" || panelIsBusy(state);
  const previousDisabled = paginationDisabled || page <= 1;
  const nextDisabled = paginationDisabled || page >= pageCount;

  return (
    <View
      accessibilityLabel={label}
      accessibilityState={{
        busy: panelIsBusy(state),
        disabled: state === "disabled",
      }}
      style={[
        styles.pagination,
        variant === "compact" ? styles.paginationCompact : undefined,
        paginationStateStyle(state),
      ]}
      testID={testID}
    >
      <Text style={styles.paginationRange}>{rangeLabel}</Text>
      <View style={styles.paginationActions}>
        <Pressable
          accessibilityLabel="Previous page"
          accessibilityRole="button"
          accessibilityState={{ busy: panelIsBusy(state), disabled: previousDisabled }}
          disabled={previousDisabled}
          onPress={onPrevious}
          style={[styles.paginationButton, previousDisabled ? styles.disabled : undefined]}
        >
          <Text style={styles.paginationButtonText}>Previous</Text>
        </Pressable>
        <Text style={styles.paginationPage}>
          {page} / {pageCount}
        </Text>
        <Pressable
          accessibilityLabel="Next page"
          accessibilityRole="button"
          accessibilityState={{ busy: panelIsBusy(state), disabled: nextDisabled }}
          disabled={nextDisabled}
          onPress={onNext}
          style={[styles.paginationButton, nextDisabled ? styles.disabled : undefined]}
        >
          <Text style={styles.paginationButtonText}>Next</Text>
        </Pressable>
      </View>
    </View>
  );
}

function paginationStateStyle(
  state: NonNullable<PaginationContract["state"]>,
): StyleProp<ViewStyle> {
  if (state === "loading" || state === "pending") {
    return styles.paginationLoading;
  }
  if (state === "disabled") {
    return styles.disabled;
  }
  return undefined;
}

export type CapacityBarProps = CapacityBarContract & {
  readonly testID?: string | undefined;
};

export function CapacityBar({
  label,
  max,
  testID,
  tone = "primary",
  value,
}: CapacityBarProps): ReactNode {
  const safeMax = max <= 0 ? 1 : max;
  const rawValue = Math.max(value, 0);
  const boundedValue = Math.min(rawValue, safeMax);
  const percent = Math.round((rawValue / safeMax) * 100);
  const fillPercent = Math.min(percent, 100);
  const overCapacity = rawValue > safeMax;
  const valueText = `${String(percent)}%${overCapacity ? ", over capacity" : ""}`;
  const accessibilityLabel = `${label}, ${String(rawValue)} of ${String(safeMax)}, ${valueText}`;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{ max: safeMax, min: 0, now: boundedValue, text: valueText }}
      style={[styles.capacityBar, overCapacity ? styles.capacityBarOver : undefined]}
      testID={testID}
    >
      <View style={styles.capacityHeader}>
        <Text style={styles.capacityLabel}>{label}</Text>
        <Text style={styles.capacityValue}>{percent}%</Text>
      </View>
      <View style={styles.capacityTrack}>
        <View
          style={[
            styles.capacityFill,
            {
              backgroundColor: toneColor(lightMobileTheme, tone),
              width: `${String(fillPercent)}%` as DimensionValue,
            },
          ]}
        />
      </View>
    </View>
  );
}

export type TimelineEvent = TimelineEventContract;

export type TimelineProps = {
  readonly events: readonly TimelineEvent[];
  readonly label: string;
  readonly testID?: string | undefined;
  readonly variant?: TimelineVariant | undefined;
};

export function Timeline({ events, label, testID }: TimelineProps): ReactNode {
  return (
    <View accessibilityLabel={label} style={styles.timeline} testID={testID}>
      {events.map((event) => (
        <View
          accessible
          accessibilityLabel={timelineEventLabel(event)}
          accessibilityState={{ selected: event.selected === true }}
          key={event.id}
          style={[
            styles.timelineItem,
            toneSurfaceStyle(event.tone ?? "neutral"),
            event.selected === true ? styles.timelineItemSelected : undefined,
          ]}
        >
          <View
            style={[
              styles.timelineMarker,
              { backgroundColor: toneColor(lightMobileTheme, event.tone ?? "neutral") },
            ]}
          />
          <View style={styles.timelineBody}>
            <Text style={styles.timelineTitle}>{event.title}</Text>
            {event.meta === undefined ? null : (
              <Text style={styles.timelineMeta}>{event.meta}</Text>
            )}
          </View>
          <View style={styles.timelineAside}>
            <Text style={styles.timelineTimestamp}>{event.timestamp}</Text>
            {event.visibility === undefined ? null : (
              <Text style={styles.timelineVisibility}>{event.visibility}</Text>
            )}
            {event.durationMs === undefined ? null : (
              <Text style={styles.timelineDuration}>{formatDuration(event.durationMs)}</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

export type WorkflowStep = WorkflowStepContract;

export type WorkflowListProps = Omit<WorkflowListContract, "steps"> & {
  readonly onStepSelect?: ((step: WorkflowStep) => void) | undefined;
  readonly steps: readonly WorkflowStep[];
  readonly testID?: string | undefined;
};

export function WorkflowList({
  label,
  onStepSelect,
  steps,
  testID,
  variant = "checkpointList",
}: WorkflowListProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      accessibilityLabel={label}
      style={[styles.workflowList, workflowListVariantStyle(variant)]}
      testID={testID}
    >
      {steps.map((step) => {
        const status = step.status ?? "pending";
        const tone = step.tone ?? workflowStepTone(status);
        const selected = step.selected === true || status === "current";
        const disabled = step.disabled === true;
        const labelText = workflowStepLabel(step);
        const rowStyles: StyleProp<ViewStyle> = [
          styles.workflowStep,
          toneSurfaceStyle(tone, theme),
          selected ? styles.workflowStepSelected : undefined,
          disabled ? styles.disabled : undefined,
        ];
        const content = (
          <>
            <View style={styles.workflowMarkerSlot}>
              <View
                style={[
                  styles.workflowMarker,
                  {
                    backgroundColor:
                      status === "pending" ? theme.color.surfaceRaised : toneColor(theme, tone),
                    borderColor: theme.color.surfacePanel,
                  },
                ]}
              >
                {status === "completed" ? (
                  <Icon color={toneTextColor(theme, tone)} name="check" size={11} />
                ) : status === "exception" ? (
                  <Icon color={toneTextColor(theme, tone)} name="alert" size={11} />
                ) : null}
              </View>
            </View>
            <View style={styles.workflowBody}>
              <Text style={[styles.workflowTitle, { color: theme.color.text }]}>{step.title}</Text>
              {step.meta === undefined ? null : (
                <Text style={[styles.workflowMeta, { color: theme.color.textMuted }]}>
                  {step.meta}
                </Text>
              )}
            </View>
            <View style={styles.workflowAside}>
              <Text style={[styles.workflowStatus, { color: toneColor(theme, tone) }]}>
                {workflowStatusLabel(status)}
              </Text>
              {step.trailing === undefined ? null : (
                <Text style={[styles.workflowTrailing, { color: theme.color.textMuted }]}>
                  {step.trailing}
                </Text>
              )}
            </View>
            {onStepSelect === undefined ? null : (
              <Icon color={theme.color.textMuted} name="chevronRight" size={16} />
            )}
          </>
        );

        if (onStepSelect === undefined) {
          return (
            <View
              accessible
              accessibilityLabel={labelText}
              accessibilityState={{ disabled, selected }}
              key={step.id}
              style={rowStyles}
            >
              {content}
            </View>
          );
        }

        return (
          <Pressable
            accessibilityLabel={labelText}
            accessibilityRole="button"
            accessibilityState={{ disabled, selected }}
            disabled={disabled}
            key={step.id}
            onPress={() => {
              onStepSelect(step);
            }}
            style={({ pressed }) => [rowStyles, pressed && !disabled ? styles.pressed : undefined]}
          >
            {content}
          </Pressable>
        );
      })}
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
  const theme = useMobileTheme();
  return (
    <View style={[styles.stateFrame, stateFrameThemeStyle(theme), stateToneStyle(theme, tone)]}>
      {spinning ? (
        <LoadingRouteMark theme={theme} />
      ) : (
        <Icon color={stateIconColor(theme, tone)} name={icon} size={24} />
      )}
      <View style={styles.stateTextBlock}>
        <Text style={[styles.stateTitle, { color: theme.color.text }]}>{title}</Text>
        {description === undefined ? null : (
          <Text style={[styles.stateDescription, { color: theme.color.textMuted }]}>
            {description}
          </Text>
        )}
      </View>
      {action === undefined ? null : <View>{action}</View>}
    </View>
  );
}

function LoadingRouteMark({ theme }: { readonly theme: SemanticTheme }): ReactNode {
  const flowProgress = useRef(new Animated.Value(0)).current;
  const pulseValues = useRef(loadingRouteNodes.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const flowLoop = Animated.loop(
      Animated.timing(flowProgress, {
        duration: 1500,
        easing: Easing.linear,
        toValue: 1,
        useNativeDriver: true,
      }),
    );
    const pulseLoop = Animated.loop(
      Animated.stagger(
        180,
        pulseValues.map((value) =>
          Animated.sequence([
            Animated.timing(value, {
              duration: 260,
              easing: Easing.out(Easing.quad),
              toValue: 1,
              useNativeDriver: true,
            }),
            Animated.timing(value, {
              duration: 540,
              easing: Easing.inOut(Easing.quad),
              toValue: 0,
              useNativeDriver: true,
            }),
          ]),
        ),
      ),
    );

    flowLoop.start();
    pulseLoop.start();

    return () => {
      flowLoop.stop();
      pulseLoop.stop();
      flowProgress.setValue(0);
      pulseValues.forEach((value) => {
        value.setValue(0);
      });
    };
  }, [flowProgress, pulseValues]);

  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      style={[styles.loadingRouteMark, loadingRouteMarkThemeStyle(theme)]}
      testID="mobile-loading-route-mark"
    >
      <Svg height={64} style={styles.loadingRouteSvg} viewBox="0 0 88 64" width={88}>
        <Path
          d={loadingRoutePath}
          fill="none"
          stroke={theme.color.mapRouteActive}
          strokeLinecap="round"
          strokeWidth={10}
        />
        {loadingRouteNodes.map((node) => (
          <Circle
            cx={node.x}
            cy={node.y}
            fill={loadingRouteNodeFill(theme, node.color)}
            key={`${node.color}-${String(node.x)}`}
            r={8}
            stroke={theme.color.surfacePanel}
            strokeWidth={4}
          />
        ))}
      </Svg>
      {loadingRouteNodes.map((node, index) => {
        const pulseValue = pulseValues[index];

        if (pulseValue === undefined) {
          return null;
        }

        return (
          <Animated.View
            key={`${node.color}-pulse`}
            style={[
              styles.loadingRouteNodePulse,
              {
                backgroundColor: loadingRouteNodeFill(theme, node.color),
                left: loadingRouteNodeLeft(node.x),
                opacity: pulseValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.16, 0.3],
                }),
                top: loadingRouteNodeTop(node.y),
                transform: [
                  {
                    scale: pulseValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.55],
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
      {loadingRouteFlowOffsets.map((offset) => {
        const phase = Animated.modulo(Animated.add(flowProgress, offset), 1);

        return (
          <Animated.View
            key={`flow-${String(offset)}`}
            style={[
              styles.loadingRouteFlowDot,
              {
                backgroundColor: theme.color.info,
                opacity: phase.interpolate({
                  inputRange: [0, 0.12, 0.78, 1],
                  outputRange: [0, 0.95, 0.95, 0],
                }),
                transform: [
                  {
                    translateX: phase.interpolate({
                      inputRange: [0, 0.34, 0.67, 1],
                      outputRange: [20, 52, 66, 84],
                    }),
                  },
                  {
                    translateY: phase.interpolate({
                      inputRange: [0, 0.34, 0.67, 1],
                      outputRange: [38, 26, 50, 38],
                    }),
                  },
                  {
                    scale: phase.interpolate({
                      inputRange: [0, 0.12, 0.78, 1],
                      outputRange: [0.72, 1, 1, 0.72],
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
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
  const activeColor = buttonVariantColor(theme, variant, tone);

  if (variant === "secondary") {
    return {
      backgroundColor: theme.color.surfaceRaised,
      borderColor: activeColor,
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

  if (variant === "destructive-outline") {
    return {
      backgroundColor: theme.color.surface,
      borderColor: theme.color.danger,
      borderWidth: StyleSheet.hairlineWidth,
    };
  }

  return {
    backgroundColor: activeColor,
    borderColor: activeColor,
    borderWidth: StyleSheet.hairlineWidth,
  };
}

function buttonTextColor(
  theme: SemanticTheme,
  variant: ButtonVariant,
  tone: ComponentTone,
): string {
  if (
    variant === "primary" ||
    variant === "danger" ||
    variant === "success" ||
    variant === "warning"
  ) {
    return buttonVariantTextColor(theme, variant, tone);
  }
  if (variant === "destructive-outline") {
    return theme.color.danger;
  }
  return buttonVariantColor(theme, variant, tone);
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

function textAreaVariantStyle(
  variant: NonNullable<TextAreaContract["variant"]>,
): StyleProp<ViewStyle> {
  if (variant === "operational") {
    return styles.textAreaOperational;
  }
  if (variant === "customer") {
    return styles.textAreaCustomer;
  }
  return undefined;
}

function selectVariantStyle(variant: NonNullable<SelectContract["variant"]>): StyleProp<ViewStyle> {
  if (variant === "toolbar" || variant === "inline") {
    return styles.selectFieldCompact;
  }
  if (variant === "danger") {
    return styles.selectFieldDanger;
  }
  return undefined;
}

function checkboxVariantStyle(
  variant: NonNullable<CheckboxContract["variant"]>,
): StyleProp<ViewStyle> {
  if (variant === "confirmation") {
    return styles.checkboxConfirmation;
  }
  return undefined;
}

function formActionsAlignmentStyle(align: FormActionAlignment): StyleProp<ViewStyle> {
  if (align === "start") {
    return styles.formActionsStart;
  }
  if (align === "end") {
    return styles.formActionsEnd;
  }
  return styles.formActionsStretch;
}

function heroHeaderVariantStyle(
  variant: NonNullable<HeroHeaderContract["variant"]>,
): StyleProp<ViewStyle> {
  if (variant === "shipment") {
    return styles.heroHeaderShipment;
  }
  if (variant === "mobile") {
    return styles.heroHeaderMobile;
  }
  return undefined;
}

function metadataStripVariantStyle(
  variant: NonNullable<MetadataStripContract["variant"]>,
): StyleProp<ViewStyle> {
  if (variant === "grid") {
    return styles.metadataStripGrid;
  }
  if (variant === "mobile") {
    return styles.metadataStripMobile;
  }
  return undefined;
}

function actionCardVariantStyle(
  variant: NonNullable<ActionCardContract["variant"]>,
): StyleProp<ViewStyle> {
  if (variant === "workflow") {
    return styles.actionCardWorkflow;
  }
  if (variant === "danger") {
    return styles.actionCardDanger;
  }
  if (variant === "success") {
    return styles.actionCardSuccess;
  }
  return undefined;
}

function actionCardStateStyle(
  state: NonNullable<ActionCardContract["state"]>,
  tone: ComponentTone,
  theme: SemanticTheme = lightMobileTheme,
): StyleProp<ViewStyle> {
  if (state === "selected") {
    return [styles.actionCardSelected, { borderColor: toneColor(theme, tone) }];
  }
  if (state === "loading" || state === "pending") {
    return styles.actionCardLoading;
  }
  if (state === "stale") {
    return styles.actionCardStale;
  }
  if (state === "disabled") {
    return styles.disabled;
  }
  return undefined;
}

function routeMapVariantStyle(
  variant: NonNullable<RouteMapFrameContract["variant"]>,
): StyleProp<ViewStyle> {
  if (variant === "mobileRouteStrip") {
    return styles.routeMapMobileStrip;
  }
  if (variant === "operationsOverview") {
    return styles.routeMapOperations;
  }
  if (variant === "shipmentDetail") {
    return styles.routeMapShipmentDetail;
  }
  return undefined;
}

function routeMapViewportVariantStyle(
  variant: NonNullable<RouteMapFrameContract["variant"]>,
): StyleProp<ViewStyle> {
  if (variant === "shipmentDetail") {
    return styles.routeMapViewportShipmentDetail;
  }
  return undefined;
}

function stateRouteMapStyle(
  state: NonNullable<RouteMapFrameContract["state"]>,
  theme: SemanticTheme = lightMobileTheme,
): StyleProp<ViewStyle> {
  if (state === "live") {
    return [styles.routeMapLive, { borderColor: theme.color.info }];
  }
  if (state === "stale") {
    return styles.routeMapStale;
  }
  if (state === "disabled") {
    return styles.disabled;
  }
  return undefined;
}

function mapLegendVariantStyle(
  variant: NonNullable<MapLegendContract["variant"]>,
): StyleProp<ViewStyle> {
  if (variant === "mobileCompact") {
    return styles.mapLegendCompact;
  }
  return undefined;
}

function routeMapFrameThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surfacePanel,
    borderColor: theme.color.border,
  };
}

function routeMapViewportThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surfaceRaised,
  };
}

function mapControlsThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surfacePanelGlass,
    borderColor: theme.color.border,
  };
}

function mapControlButtonThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surfacePanelRaised,
    borderColor: theme.color.borderStrong,
  };
}

function mapControlButtonActiveStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.primarySoft,
    borderColor: theme.color.primary,
  };
}

function mapLegendThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surfacePanelGlass,
    borderColor: theme.color.border,
  };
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

function stateToneStyle(theme: SemanticTheme, tone: ComponentTone): StyleProp<ViewStyle> {
  return {
    borderColor: tone === "neutral" ? theme.color.border : toneColor(theme, tone),
  };
}

function stateIconColor(theme: SemanticTheme, tone: ComponentTone): string {
  return tone === "neutral" ? theme.color.textMuted : toneColor(theme, tone);
}

function checkboxBoxThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surface,
    borderColor: theme.color.borderStrong,
  };
}

function checkboxBoxCheckedStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.primary,
    borderColor: theme.color.primary,
  };
}

function checkboxLabelThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    borderColor: theme.color.borderSubtle,
  };
}

function inputPendingStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.primarySoft,
    borderColor: theme.color.primary,
  };
}

function loadingRouteMarkThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surfacePanel,
    borderColor: theme.color.primary,
  };
}

function loadingRouteNodeFill(
  theme: SemanticTheme,
  color: (typeof loadingRouteNodes)[number]["color"],
): string {
  if (color === "success") {
    return theme.color.success;
  }

  if (color === "pending") {
    return theme.color.mapRoutePending;
  }

  return theme.color.primary;
}

function loadingRouteNodeLeft(x: number): number {
  return 12 + x - 12;
}

function loadingRouteNodeTop(y: number): number {
  return 8 + y - 12;
}

function inputThemeStyle(theme: SemanticTheme): StyleProp<TextStyle> {
  return {
    backgroundColor: theme.color.surface,
    borderColor: theme.color.border,
    color: theme.color.text,
  };
}

function segmentedControlThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    borderColor: theme.color.border,
  };
}

function selectFieldThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    borderColor: theme.color.border,
  };
}

function selectedOptionStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.primarySoft,
  };
}

function stateFrameThemeStyle(theme: SemanticTheme): StyleProp<ViewStyle> {
  return {
    backgroundColor: theme.color.surfaceRaised,
  };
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

function MetricTrend({ trend }: { readonly trend: MetricTrendContract }): ReactNode {
  return (
    <View style={styles.metricTrend}>
      <Text style={styles.metricTrendDirection}>{trend.direction}</Text>
      <Text style={styles.metricTrendLabel}>{trend.label}</Text>
    </View>
  );
}

function panelAccessibilityLabel(header: ReactNode | undefined): string | undefined {
  if (!isValidElement(header) || header.type !== SectionHeader) {
    return undefined;
  }

  const sectionHeader = header as ReactElement<SectionHeaderProps>;
  return nodeText(sectionHeader.props.title);
}

function nodeText(node: ReactNode): string | undefined {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  return undefined;
}

function isTextButtonChild(node: ReactNode): node is number | string {
  return typeof node === "string" || typeof node === "number";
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

function fieldValueLength(value: string | undefined): number {
  if (typeof value === "string") {
    return value.length;
  }
  return 0;
}

function bottomTabLabel(item: BottomTabBarItem): string {
  if (item.badge === undefined) {
    return `${item.label} tab`;
  }
  return `${item.label} tab, ${item.badge} updates`;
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

function avatarStateStyle(state: AvatarState): StyleProp<ViewStyle> {
  if (state === "unavailable") {
    return styles.avatarUnavailable;
  }
  return undefined;
}

function avatarInitialsStateStyle(state: AvatarState): StyleProp<TextStyle> {
  if (state === "unavailable") {
    return styles.avatarInitialsUnavailable;
  }
  if (state === "impersonating") {
    return styles.avatarInitialsImpersonating;
  }
  return undefined;
}

function sectionHeaderAccessibilityLabel(
  title: ReactNode,
  state: SectionHeaderState,
  expanded: boolean | undefined,
): string | undefined {
  const titleText = nodeText(title);
  if (titleText === undefined) {
    return undefined;
  }
  if (state === "default" && expanded === undefined) {
    return undefined;
  }

  const stateText = sectionHeaderStateLabel(state);
  const expandedText = expanded === undefined ? undefined : expanded ? "expanded" : "collapsed";
  return [titleText, stateText, expandedText]
    .filter((value): value is string => value !== undefined)
    .join(", ");
}

function sectionHeaderStateLabel(state: SectionHeaderState): string | undefined {
  if (state === "live") {
    return "live";
  }
  if (state === "stale") {
    return "stale";
  }
  if (state === "countChanged") {
    return "count changed";
  }
  return undefined;
}

function sectionHeaderStateStyle(state: SectionHeaderState): StyleProp<ViewStyle> {
  if (state === "live") {
    return styles.sectionHeaderLive;
  }
  if (state === "stale") {
    return styles.sectionHeaderStale;
  }
  if (state === "countChanged") {
    return styles.sectionHeaderCountChanged;
  }
  return undefined;
}

function segmentedControlVariantStyle(variant: SegmentedControlVariant): StyleProp<ViewStyle> {
  if (variant === "risk") {
    return styles.segmentedControlRisk;
  }
  if (variant === "visibility") {
    return styles.segmentedControlVisibility;
  }
  if (variant === "map") {
    return styles.segmentedControlMap;
  }
  return undefined;
}

function segmentedOptionLabel(option: SegmentedControlOption): string {
  if (option.count === undefined) {
    return option.label;
  }
  return `${option.label} ${String(option.count)}`;
}

function workflowListVariantStyle(variant: WorkflowListVariant): StyleProp<ViewStyle> {
  if (variant === "compact") {
    return styles.workflowListCompact;
  }
  if (variant === "stopList") {
    return styles.workflowListStop;
  }
  return undefined;
}

function workflowStepLabel(step: WorkflowStep): string {
  return [step.title, step.meta, workflowStatusLabel(step.status ?? "pending"), step.trailing]
    .filter((value): value is string => value !== undefined && value.length > 0)
    .join(", ");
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

function timelineEventLabel(event: TimelineEvent): string {
  return [
    event.timestamp,
    event.title,
    event.meta,
    event.visibility,
    event.durationMs === undefined ? undefined : formatDuration(event.durationMs),
  ]
    .filter((value): value is string => value !== undefined && value.length > 0)
    .join(", ");
}

function formatDuration(durationMs: number): string {
  if (durationMs < 1000) {
    return `${String(Math.round(durationMs))}ms`;
  }
  return `${(durationMs / 1000).toFixed(2)}s`;
}

function panelVariantStyle(variant: PanelContract["variant"]): StyleProp<ViewStyle> {
  if (variant === "raised") {
    return styles.panelRaised;
  }
  if (variant === "glass") {
    return styles.panelGlass;
  }
  if (variant === "map") {
    return styles.panelMap;
  }
  if (variant === "workflow") {
    return styles.panelWorkflow;
  }
  return undefined;
}

function badgeVariantStyle(variant: BadgeContract["variant"]): StyleProp<ViewStyle> {
  if (variant === "environment") {
    return styles.badgeEnvironment;
  }
  if (variant === "count") {
    return styles.badgeCount;
  }
  return undefined;
}

function badgeStateStyle(state: NonNullable<BadgeContract["state"]>): StyleProp<ViewStyle> {
  if (state === "selected") {
    return styles.badgeSelected;
  }
  if (state === "disabled") {
    return styles.disabled;
  }
  if (state === "stale") {
    return styles.badgeStale;
  }
  return undefined;
}

function buttonVariantColor(
  theme: SemanticTheme,
  variant: ButtonVariant,
  tone: ComponentTone,
): string {
  if (variant === "danger") {
    return theme.color.danger;
  }
  if (variant === "success") {
    return theme.color.success;
  }
  if (variant === "warning") {
    return theme.color.warning;
  }
  if (variant === "destructive-outline") {
    return theme.color.danger;
  }
  if (tone !== "neutral") {
    return toneColor(theme, tone);
  }
  return theme.color.primary;
}

function buttonVariantTextColor(
  theme: SemanticTheme,
  variant: ButtonVariant,
  tone: ComponentTone,
): string {
  if (variant === "danger") {
    return theme.color.dangerText;
  }
  if (variant === "success") {
    return theme.color.successText;
  }
  if (variant === "warning") {
    return theme.color.warningText;
  }
  if (variant === "destructive-outline") {
    return theme.color.danger;
  }
  if (tone !== "neutral") {
    return toneTextColor(theme, tone);
  }
  return theme.color.primaryText;
}

function toneColor(theme: SemanticTheme, tone: ComponentTone): string {
  if (tone === "primary") {
    return theme.color.primary;
  }
  if (tone === "info") {
    return theme.color.info;
  }
  if (tone === "success") {
    return theme.color.success;
  }
  if (tone === "warning") {
    return theme.color.warning;
  }
  if (tone === "danger") {
    return theme.color.danger;
  }
  return theme.color.neutral;
}

function toneTextColor(theme: SemanticTheme, tone: ComponentTone): string {
  if (tone === "info") {
    return theme.color.infoText;
  }
  if (tone === "success") {
    return theme.color.successText;
  }
  if (tone === "warning") {
    return theme.color.warningText;
  }
  if (tone === "danger") {
    return theme.color.dangerText;
  }
  if (tone === "neutral") {
    return theme.color.neutralText;
  }
  return theme.color.primaryText;
}

function toneSurfaceStyle(
  tone: ComponentTone,
  theme: SemanticTheme = lightMobileTheme,
): StyleProp<ViewStyle> {
  const color = toneColor(theme, tone);
  return {
    backgroundColor: `${color}1f`,
    borderColor: color,
  };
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
  iconButtonContent: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 20,
    minWidth: 20,
  },
  iconButtonBadge: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.danger,
    borderColor: lightMobileTheme.color.surface,
    borderRadius: lightMobileTheme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    minHeight: 18,
    minWidth: 18,
    paddingHorizontal: 4,
    position: "absolute",
    right: -10,
    top: -10,
  },
  iconButtonBadgeText: {
    color: lightMobileTheme.color.dangerText,
    fontSize: 11,
    fontWeight: "800",
    lineHeight: 13,
  },
  badge: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: lightMobileTheme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    minHeight: 24,
    paddingHorizontal: lightMobileTheme.space.sm,
    paddingVertical: lightMobileTheme.space.xs,
  },
  badgeCount: {
    minWidth: 28,
  },
  badgeEnvironment: {
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
  },
  badgeLiveDot: {
    borderRadius: lightMobileTheme.radius.full,
    height: 6,
    width: 6,
  },
  badgeSelected: {
    borderColor: lightMobileTheme.color.primary,
    shadowColor: lightMobileTheme.color.primary,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.24,
    shadowRadius: 8,
  },
  badgeStale: {
    borderColor: lightMobileTheme.color.warning,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  avatar: {
    alignItems: "center",
    flexDirection: "row",
    gap: lightMobileTheme.space.sm,
  },
  avatarUnavailable: {
    opacity: 0.74,
  },
  avatarInitialsImpersonating: {
    backgroundColor: lightMobileTheme.color.primarySoft,
    borderColor: lightMobileTheme.color.primary,
    color: lightMobileTheme.color.primary,
  },
  avatarInitials: {
    ...textBase,
    backgroundColor: lightMobileTheme.color.surfacePanelRaised,
    borderColor: lightMobileTheme.color.borderStrong,
    borderRadius: lightMobileTheme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    color: lightMobileTheme.color.text,
    fontSize: 12,
    fontWeight: "700",
    height: 34,
    lineHeight: 34,
    overflow: "hidden",
    textAlign: "center",
    width: 34,
  },
  avatarInitialsUnavailable: {
    backgroundColor: lightMobileTheme.color.surface,
    borderColor: lightMobileTheme.color.textDisabled,
    color: lightMobileTheme.color.textMuted,
  },
  avatarMeta: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  bottomTabAction: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: lightMobileTheme.color.primary,
    borderRadius: lightMobileTheme.radius.full,
    gap: lightMobileTheme.space.xs,
    justifyContent: "center",
    marginHorizontal: lightMobileTheme.space.xs,
    minHeight: 58,
    minWidth: 64,
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  bottomTabActionText: {
    color: lightMobileTheme.color.primaryText,
    fontSize: 12,
    fontWeight: "700",
  },
  bottomTabBadge: {
    ...textBase,
    backgroundColor: lightMobileTheme.color.danger,
    borderRadius: lightMobileTheme.radius.full,
    color: lightMobileTheme.color.dangerText,
    fontSize: 11,
    fontWeight: "700",
    minWidth: 18,
    overflow: "hidden",
    paddingHorizontal: lightMobileTheme.space.xs,
    textAlign: "center",
  },
  bottomTabBar: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surfaceShell,
    borderColor: lightMobileTheme.color.borderSubtle,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: lightMobileTheme.space.xs,
    justifyContent: "space-around",
    minHeight: lightMobileTheme.size.bottomNavMobile,
    paddingHorizontal: lightMobileTheme.space.sm,
    paddingVertical: lightMobileTheme.space.md,
    width: "100%",
  },
  bottomTabItem: {
    alignItems: "center",
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    flex: 1,
    gap: lightMobileTheme.space.xs,
    justifyContent: "center",
    minHeight: lightMobileTheme.size.controlMinMobile,
    paddingHorizontal: lightMobileTheme.space.xs,
    paddingVertical: lightMobileTheme.space.sm,
  },
  bottomTabItemActive: {
    backgroundColor: lightMobileTheme.color.primarySoft,
  },
  bottomTabLabel: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  bottomTabLabelActive: {
    color: lightMobileTheme.color.primary,
  },
  brandLockup: {
    alignItems: "center",
    flexDirection: "row",
    gap: lightMobileTheme.space.sm,
  },
  brandLockupCompact: {
    gap: lightMobileTheme.space.xs,
  },
  brandMark: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.primarySoft,
    borderColor: lightMobileTheme.color.primary,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  brandMarkText: {
    color: lightMobileTheme.color.primary,
    fontSize: 11,
    fontWeight: "800",
  },
  brandName: {
    ...textBase,
    flexShrink: 1,
    fontSize: 16,
    fontWeight: "700",
  },
  commandHint: {
    alignSelf: "flex-start",
    backgroundColor: lightMobileTheme.color.surfacePanelRaised,
    borderColor: lightMobileTheme.color.borderSubtle,
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: lightMobileTheme.space.sm,
    paddingVertical: lightMobileTheme.space.xs,
  },
  commandHintDisabled: {
    borderColor: lightMobileTheme.color.textDisabled,
  },
  commandHintText: {
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  checkboxBox: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surface,
    borderColor: lightMobileTheme.color.borderStrong,
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
    borderWidth: StyleSheet.hairlineWidth,
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  checkboxBoxChecked: {
    backgroundColor: lightMobileTheme.color.primary,
    borderColor: lightMobileTheme.color.primary,
  },
  checkboxConfirmation: {
    borderColor: lightMobileTheme.color.info,
  },
  checkboxGlyph: {
    color: lightMobileTheme.color.primaryText,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 18,
  },
  checkboxLabel: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderColor: lightMobileTheme.color.borderSubtle,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: lightMobileTheme.space.sm,
    minHeight: 44,
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  checkboxText: {
    ...textBase,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "700",
  },
  capacityBar: {
    gap: lightMobileTheme.space.xs,
    width: "100%",
  },
  capacityBarOver: {
    borderColor: lightMobileTheme.color.danger,
    borderLeftWidth: 2,
    paddingLeft: lightMobileTheme.space.sm,
  },
  capacityFill: {
    borderRadius: lightMobileTheme.radius.full,
    height: "100%",
  },
  capacityHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  capacityLabel: {
    ...textBase,
    color: lightMobileTheme.color.textSecondary,
    fontSize: 12,
    fontWeight: "700",
  },
  capacityTrack: {
    backgroundColor: lightMobileTheme.color.surface,
    borderColor: lightMobileTheme.color.borderSubtle,
    borderRadius: lightMobileTheme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    height: 10,
    overflow: "hidden",
    width: "100%",
  },
  capacityValue: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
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
  fieldCounter: {
    ...textBase,
    alignSelf: "flex-end",
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  formActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.sm,
    width: "100%",
  },
  formActionsEnd: {
    justifyContent: "flex-end",
  },
  formActionsStart: {
    justifyContent: "flex-start",
  },
  formActionsStretch: {
    alignItems: "stretch",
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
  inputPending: {
    backgroundColor: lightMobileTheme.color.primarySoft,
    borderColor: lightMobileTheme.color.primary,
  },
  inputFrame: {
    justifyContent: "center",
    minWidth: 0,
  },
  inputIcon: {
    position: "absolute",
    zIndex: 1,
  },
  inputIconLeading: {
    left: lightMobileTheme.space.md,
  },
  inputIconTrailing: {
    right: lightMobileTheme.space.md,
  },
  inputWithLeadingIcon: {
    paddingLeft: lightMobileTheme.space.xxl,
  },
  inputWithTrailingIcon: {
    paddingRight: lightMobileTheme.space.xxl,
  },
  selectField: {
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    gap: lightMobileTheme.space.xs,
    padding: lightMobileTheme.space.xs,
    position: "relative",
    width: "100%",
  },
  selectFieldWithLeadingIcon: {
    paddingLeft: lightMobileTheme.space.xxl,
  },
  selectLeadingIcon: {
    left: lightMobileTheme.space.md,
    position: "absolute",
    top: lightMobileTheme.space.md,
    zIndex: 1,
  },
  selectFieldCompact: {
    alignSelf: "flex-start",
    width: undefined,
  },
  selectFieldDanger: {
    borderColor: lightMobileTheme.color.danger,
  },
  selectOption: {
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  selectOptionSelected: {
    backgroundColor: lightMobileTheme.color.primarySoft,
  },
  selectOptionText: {
    ...textBase,
    color: lightMobileTheme.color.textSecondary,
    fontSize: 14,
    fontWeight: "700",
  },
  selectOptionTextSelected: {
    color: lightMobileTheme.color.primary,
  },
  label: {
    ...textBase,
    fontSize: 14,
    fontWeight: "700",
  },
  loadingRouteFlowDot: {
    borderRadius: lightMobileTheme.radius.full,
    height: 8,
    position: "absolute",
    width: 8,
  },
  loadingRouteMark: {
    alignItems: "center",
    borderRadius: Math.min(lightMobileTheme.radius.lg, 12),
    borderWidth: StyleSheet.hairlineWidth,
    height: 80,
    justifyContent: "center",
    overflow: "hidden",
    width: 112,
  },
  loadingRouteNodePulse: {
    borderRadius: lightMobileTheme.radius.full,
    height: 24,
    position: "absolute",
    width: 24,
  },
  loadingRouteSvg: {
    left: 12,
    position: "absolute",
    top: 8,
  },
  actionCard: {
    alignItems: "center",
    borderRadius: Math.min(lightMobileTheme.radius.lg, 12),
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.md,
    padding: lightMobileTheme.space.md,
    width: "100%",
  },
  actionCardAction: {
    alignItems: "stretch",
    flexGrow: 1,
    minWidth: 160,
  },
  actionCardBody: {
    flex: 1,
    gap: lightMobileTheme.space.xs,
    minWidth: 160,
  },
  actionCardDanger: {
    borderColor: lightMobileTheme.color.danger,
  },
  actionCardDescription: {
    ...textBase,
    color: lightMobileTheme.color.textSecondary,
    fontSize: 14,
    fontWeight: "700",
  },
  actionCardIcon: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surface,
    borderRadius: lightMobileTheme.radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  actionCardMeta: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  actionCardLoading: {
    opacity: 0.82,
  },
  actionCardSelected: {
    shadowColor: lightMobileTheme.color.primary,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
  },
  actionCardStale: {
    borderColor: lightMobileTheme.color.warning,
  },
  actionCardSuccess: {
    borderColor: lightMobileTheme.color.success,
  },
  actionCardTitle: {
    ...textBase,
    fontSize: 14,
    fontWeight: "800",
  },
  actionCardWorkflow: {
    borderColor: lightMobileTheme.color.primary,
  },
  heroActions: {
    alignItems: "flex-end",
    gap: lightMobileTheme.space.sm,
  },
  heroBadges: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.sm,
  },
  heroEyebrow: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  heroHeader: {
    backgroundColor: lightMobileTheme.color.surfacePanel,
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.lg, 12),
    borderWidth: StyleSheet.hairlineWidth,
    gap: lightMobileTheme.space.md,
    padding: lightMobileTheme.space.lg,
    width: "100%",
  },
  heroHeaderMain: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.md,
    justifyContent: "space-between",
  },
  heroHeaderMobile: {
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    padding: lightMobileTheme.space.md,
  },
  heroHeaderShipment: {
    backgroundColor: lightMobileTheme.color.surfacePanelRaised,
    borderColor: lightMobileTheme.color.borderStrong,
  },
  heroHeaderText: {
    flex: 1,
    gap: lightMobileTheme.space.xs,
    minWidth: 220,
  },
  heroMetadata: {
    width: "100%",
  },
  heroSubtitle: {
    ...textBase,
    color: lightMobileTheme.color.textSecondary,
    fontSize: 14,
    fontWeight: "700",
  },
  heroTitle: {
    ...textBase,
    flexShrink: 1,
    fontSize: lightMobileTheme.font.size.pageTitleMobile,
    fontWeight: "800",
  },
  heroTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.sm,
  },
  mapControlButton: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surfacePanelRaised,
    borderColor: lightMobileTheme.color.borderStrong,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  mapControlButtonActive: {
    backgroundColor: lightMobileTheme.color.primarySoft,
    borderColor: lightMobileTheme.color.primary,
  },
  mapControls: {
    alignSelf: "flex-end",
    backgroundColor: lightMobileTheme.color.surfacePanelGlass,
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: lightMobileTheme.space.xs,
    padding: lightMobileTheme.space.xs,
  },
  mapLegend: {
    alignSelf: "flex-start",
    backgroundColor: lightMobileTheme.color.surfacePanelGlass,
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.xs,
    padding: lightMobileTheme.space.xs,
  },
  mapLegendCompact: {
    width: "100%",
  },
  mapLegendItem: {
    alignItems: "center",
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
    flexDirection: "row",
    gap: lightMobileTheme.space.xs,
    minHeight: 28,
    paddingHorizontal: lightMobileTheme.space.sm,
  },
  mapLegendLabel: {
    ...textBase,
    color: lightMobileTheme.color.textSecondary,
    fontSize: 12,
    fontWeight: "700",
  },
  mapLegendSwatch: {
    borderRadius: lightMobileTheme.radius.full,
    height: 10,
    width: 10,
  },
  mapLegendSwatchException: {
    borderRadius: Math.min(lightMobileTheme.radius.xs, 4),
    transform: [{ rotate: "45deg" }],
  },
  mapLegendValue: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  mapMarker: {
    alignItems: "center",
    gap: lightMobileTheme.space.xs,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
  },
  mapMarkerDot: {
    borderRadius: lightMobileTheme.radius.full,
    height: 8,
    width: 8,
  },
  mapMarkerException: {
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
    transform: [{ rotate: "45deg" }],
  },
  mapMarkerGlyph: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surface,
    borderRadius: lightMobileTheme.radius.full,
    borderWidth: 2,
    height: 24,
    justifyContent: "center",
    shadowOpacity: 0.24,
    shadowRadius: 12,
    width: 24,
  },
  mapMarkerMeta: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  mapMarkerSelected: {
    shadowOpacity: 0.4,
    transform: [{ scale: 1.08 }],
  },
  metadataItem: {
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    gap: 2,
    minWidth: 128,
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  metadataLabel: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  metadataMeta: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  metadataStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.sm,
    width: "100%",
  },
  metadataStripGrid: {
    alignItems: "stretch",
  },
  metadataStripMobile: {
    gap: lightMobileTheme.space.xs,
  },
  metadataValue: {
    ...textBase,
    fontSize: 14,
    fontWeight: "800",
  },
  metricCard: {
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: lightMobileTheme.space.sm,
    minWidth: 144,
    padding: lightMobileTheme.space.md,
  },
  metricCardLoading: {
    opacity: 0.78,
  },
  metricCardSelected: {
    shadowColor: lightMobileTheme.color.primary,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
  },
  metricCardStale: {
    borderColor: lightMobileTheme.color.warning,
  },
  metricLabel: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  metricStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.md,
    width: "100%",
  },
  metricStripLoading: {
    opacity: 0.82,
  },
  metricStripStale: {
    borderColor: lightMobileTheme.color.warning,
    borderLeftWidth: 2,
    paddingLeft: lightMobileTheme.space.sm,
  },
  metricStripStateMessage: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
    width: "100%",
  },
  metricTrend: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.xs,
  },
  metricTrendDirection: {
    ...textBase,
    backgroundColor: lightMobileTheme.color.surfaceRaised,
    borderRadius: Math.min(lightMobileTheme.radius.sm, 8),
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: lightMobileTheme.space.xs,
    textTransform: "uppercase",
  },
  metricTrendLabel: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  metricValue: {
    ...textBase,
    fontSize: lightMobileTheme.font.size.metricMobile,
    fontWeight: "700",
  },
  mobileAppHeader: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surfaceShell,
    borderBottomColor: lightMobileTheme.color.borderSubtle,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: lightMobileTheme.space.md,
    justifyContent: "space-between",
    minHeight: lightMobileTheme.size.topbarDesktop,
    paddingHorizontal: lightMobileTheme.space.lg,
    paddingVertical: lightMobileTheme.space.md,
    width: "100%",
  },
  mobileHeaderActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: lightMobileTheme.space.sm,
    justifyContent: "flex-end",
  },
  mobileHeaderBrand: {
    flexShrink: 1,
  },
  mobileHeaderLeading: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: lightMobileTheme.space.sm,
  },
  panel: {
    backgroundColor: lightMobileTheme.color.surfacePanel,
    borderColor: lightMobileTheme.color.borderSubtle,
    borderRadius: Math.min(lightMobileTheme.radius.lg, 12),
    borderWidth: StyleSheet.hairlineWidth,
    gap: lightMobileTheme.space.lg,
    padding: lightMobileTheme.space.lg,
    width: "100%",
  },
  panelBody: {
    gap: lightMobileTheme.space.lg,
  },
  panelFooter: {
    alignItems: "flex-start",
  },
  panelGlass: {
    backgroundColor: lightMobileTheme.color.surfacePanelGlass,
  },
  panelHeader: {
    width: "100%",
  },
  panelStateMessage: {
    ...textBase,
    backgroundColor: lightMobileTheme.color.primarySoft,
    borderColor: lightMobileTheme.color.borderSubtle,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    color: lightMobileTheme.color.textSecondary,
    fontSize: 14,
    fontWeight: "700",
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  panelStateMessageDanger: {
    backgroundColor: "rgba(185, 28, 28, 0.1)",
    borderColor: lightMobileTheme.color.danger,
  },
  panelStateMessageStale: {
    backgroundColor: "rgba(146, 64, 14, 0.09)",
    borderColor: lightMobileTheme.color.warning,
  },
  panelMap: {
    overflow: "hidden",
    padding: 0,
  },
  panelRaised: {
    backgroundColor: lightMobileTheme.color.surfacePanelRaised,
    shadowColor: "#000000",
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  panelWorkflow: {
    borderColor: lightMobileTheme.color.borderStrong,
  },
  routeMapControls: {
    position: "absolute",
    right: lightMobileTheme.space.md,
    top: lightMobileTheme.space.md,
    zIndex: 2,
  },
  routeMapFrame: {
    backgroundColor: lightMobileTheme.color.surfacePanel,
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.lg, 12),
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 220,
    overflow: "hidden",
    position: "relative",
    width: "100%",
  },
  routeMapLegendSlot: {
    bottom: lightMobileTheme.space.md,
    left: lightMobileTheme.space.md,
    position: "absolute",
    right: lightMobileTheme.space.md,
    zIndex: 2,
  },
  routeMapLive: {
    borderColor: lightMobileTheme.color.info,
  },
  routeMapMobileStrip: {
    height: 164,
    maxHeight: 164,
    minHeight: 164,
  },
  routeMapOperations: {
    minHeight: 260,
  },
  routeMapShipmentDetail: {
    minHeight: 0,
  },
  routeMapStale: {
    opacity: 0.86,
  },
  routeMapViewport: {
    alignItems: "center",
    flexDirection: "row",
    gap: lightMobileTheme.space.lg,
    justifyContent: "center",
    minHeight: "100%",
    padding: lightMobileTheme.space.xl,
  },
  routeMapViewportShipmentDetail: {
    alignItems: "stretch",
    justifyContent: "flex-start",
    minHeight: 0,
    padding: 0,
  },
  pagination: {
    alignItems: "center",
    flexDirection: "row",
    gap: lightMobileTheme.space.md,
    justifyContent: "space-between",
    width: "100%",
  },
  paginationActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: lightMobileTheme.space.sm,
  },
  paginationButton: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surfacePanelRaised,
    borderColor: lightMobileTheme.color.border,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: lightMobileTheme.space.md,
  },
  paginationButtonText: {
    ...textBase,
    color: lightMobileTheme.color.textSecondary,
    fontSize: 12,
    fontWeight: "700",
  },
  paginationCompact: {
    justifyContent: "flex-start",
  },
  paginationLoading: {
    opacity: 0.82,
  },
  paginationPage: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  paginationRange: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.78,
  },
  recordAction: {
    alignItems: "center",
  },
  recordBody: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  recordItem: {
    alignItems: "center",
    backgroundColor: lightMobileTheme.color.surfacePanelRaised,
    borderColor: lightMobileTheme.color.borderSubtle,
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: lightMobileTheme.space.md,
    minHeight: 52,
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  recordList: {
    gap: lightMobileTheme.space.sm,
  },
  recordListEmpty: {
    minWidth: 0,
  },
  recordListLoading: {
    opacity: 0.82,
  },
  recordListStale: {
    borderColor: lightMobileTheme.color.warning,
    borderLeftWidth: 2,
    paddingLeft: lightMobileTheme.space.sm,
  },
  recordListStateMessage: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  recordMeta: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
  },
  recordStatus: {
    alignItems: "center",
  },
  recordTitle: {
    ...textBase,
    fontSize: 14,
    fontWeight: "700",
  },
  screen: {
    flex: 1,
  },
  screenContent: {
    paddingBottom: lightMobileTheme.space.xxl * 2,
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
  segmentCount: {
    ...textBase,
    backgroundColor: lightMobileTheme.color.primarySoft,
    borderRadius: lightMobileTheme.radius.full,
    color: lightMobileTheme.color.primary,
    fontSize: 12,
    fontWeight: "800",
    minWidth: 24,
    overflow: "hidden",
    paddingHorizontal: lightMobileTheme.space.xs,
    textAlign: "center",
  },
  segmentText: {
    ...textBase,
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  segmentTextSelected: {
    color: lightMobileTheme.color.primary,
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
  segmentedControlMap: {
    borderColor: lightMobileTheme.color.info,
  },
  segmentedControlRisk: {
    borderColor: lightMobileTheme.color.warning,
  },
  segmentedControlVisibility: {
    borderColor: lightMobileTheme.color.primary,
  },
  sectionActions: {
    alignItems: "center",
  },
  sectionDescription: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 14,
  },
  sectionHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: lightMobileTheme.space.md,
    justifyContent: "space-between",
    width: "100%",
  },
  sectionHeaderCountChanged: {
    borderLeftColor: lightMobileTheme.color.primary,
    borderLeftWidth: 2,
    paddingLeft: lightMobileTheme.space.sm,
  },
  sectionHeaderLive: {
    borderLeftColor: lightMobileTheme.color.success,
    borderLeftWidth: 2,
    paddingLeft: lightMobileTheme.space.sm,
  },
  sectionHeaderStale: {
    borderLeftColor: lightMobileTheme.color.warning,
    borderLeftWidth: 2,
    paddingLeft: lightMobileTheme.space.sm,
  },
  sectionHeaderText: {
    flex: 1,
    gap: lightMobileTheme.space.xs,
    minWidth: 0,
  },
  sectionHeaderTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: lightMobileTheme.space.sm,
  },
  sectionTitle: {
    ...textBase,
    flexShrink: 1,
    fontSize: lightMobileTheme.font.size.sectionTitle,
    fontWeight: "700",
  },
  stack: {
    width: "100%",
  },
  statusDot: {
    alignItems: "center",
    flexDirection: "row",
    gap: lightMobileTheme.space.xs,
  },
  statusDotGlyph: {
    borderRadius: lightMobileTheme.radius.full,
    height: 8,
    width: 8,
  },
  statusDotLabel: {
    ...textBase,
    color: lightMobileTheme.color.textSecondary,
    fontSize: 14,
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
  textArea: {
    minHeight: 112,
    paddingTop: lightMobileTheme.space.md,
  },
  textAreaCustomer: {
    borderColor: lightMobileTheme.color.info,
  },
  textAreaOperational: {
    minHeight: 144,
  },
  timeline: {
    gap: lightMobileTheme.space.sm,
    width: "100%",
  },
  timelineAside: {
    alignItems: "flex-end",
    gap: 2,
  },
  timelineBody: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  timelineDuration: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  timelineItem: {
    alignItems: "center",
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: lightMobileTheme.space.md,
    minHeight: 56,
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  timelineItemSelected: {
    borderWidth: 1,
  },
  timelineMarker: {
    borderColor: lightMobileTheme.color.surfacePanel,
    borderRadius: lightMobileTheme.radius.full,
    borderWidth: 2,
    height: 14,
    width: 14,
  },
  timelineMeta: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
  },
  timelineTimestamp: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  timelineTitle: {
    ...textBase,
    fontSize: 14,
    fontWeight: "700",
  },
  timelineVisibility: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  workflowAside: {
    alignItems: "flex-end",
    gap: 2,
  },
  workflowBody: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  workflowList: {
    gap: lightMobileTheme.space.sm,
    width: "100%",
  },
  workflowListCompact: {
    gap: lightMobileTheme.space.xs,
  },
  workflowListStop: {
    gap: lightMobileTheme.space.sm,
  },
  workflowMarker: {
    alignItems: "center",
    borderRadius: lightMobileTheme.radius.full,
    borderWidth: 2,
    height: 18,
    justifyContent: "center",
    width: 18,
  },
  workflowMarkerSlot: {
    alignItems: "center",
    justifyContent: "center",
    width: 24,
  },
  workflowMeta: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  workflowStatus: {
    ...textBase,
    backgroundColor: lightMobileTheme.color.surfaceRaised,
    borderRadius: lightMobileTheme.radius.full,
    fontSize: 12,
    fontWeight: "800",
    overflow: "hidden",
    paddingHorizontal: lightMobileTheme.space.sm,
    paddingVertical: 2,
  },
  workflowStep: {
    alignItems: "center",
    borderRadius: Math.min(lightMobileTheme.radius.md, 8),
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: lightMobileTheme.space.md,
    minHeight: 56,
    paddingHorizontal: lightMobileTheme.space.md,
    paddingVertical: lightMobileTheme.space.sm,
  },
  workflowStepSelected: {
    borderLeftWidth: 3,
  },
  workflowTitle: {
    ...textBase,
    fontSize: 14,
    fontWeight: "800",
  },
  workflowTrailing: {
    ...textBase,
    color: lightMobileTheme.color.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  validationMessage: {
    ...textBase,
    color: lightMobileTheme.color.danger,
    fontSize: 13,
    fontWeight: "600",
  },
});

export type { ButtonSize, ButtonVariant };
