import { ComponentProps, ReactNode, Ref, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bridge, BRIDGE_MARGIN, colors, fonts, SCREEN_MARGIN, type } from "../lib/theme";

// The ink ring is the focus state, so hide the browser's own focus ring on web. React Native's types don't allow "none".
const noWebOutline = (Platform.OS === "web" ? { outlineStyle: "none" } : {}) as object;

export type TextInputHandle = React.ComponentRef<typeof TextInput>;

export function Divider({ soft }: { soft?: boolean }) {
  return <View style={soft ? styles.dividerSoft : styles.divider} />;
}

export function Label({ children, style }: { children: ReactNode; style?: ComponentProps<typeof Text>["style"] }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

type NavBarProps = {
  title?: string;
  onBack?: () => void;
  action?: { label: string; onPress: () => void; disabled?: boolean };
  right?: ReactNode;
};

// The one top bar: chunky back arrow on the left, an uppercase title in the middle, and the screen's next step on the right.
export function NavBar({ title, onBack, action, right }: NavBarProps) {
  return (
    <View style={styles.navBar}>
      {title ? <Text style={styles.navTitle}>{title}</Text> : null}
      {onBack ? (
        <Pressable hitSlop={16} accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={styles.navSide}>
          <Image source={require("../assets/images/arrow-back.svg")} style={styles.navArrow} />
        </Pressable>
      ) : (
        <View style={styles.navSide} />
      )}
      {action ? (
        <Pressable
          hitSlop={16}
          accessibilityRole="button"
          accessibilityLabel={action.label}
          accessibilityState={{ disabled: !!action.disabled }}
          disabled={action.disabled}
          onPress={action.onPress}
          style={[styles.navSide, styles.navSideRight, action.disabled && styles.navDisabled]}
        >
          <Image source={require("../assets/images/arrow-next.svg")} style={styles.navArrow} />
        </Pressable>
      ) : null}
      {right ? <View style={[styles.navSide, styles.navSideRight]}>{right}</View> : null}
    </View>
  );
}

// Onboarding buttons and fields use the newer bridge tokens (see `bridge` in lib/theme.ts).

// Filled accent, one per screen.
// `fill` stretches it to its container, which the design allows inside sheets.
// `compact` sizes it to its label, for a primary inside a row (7.2 add friend).
export function PrimaryButton({ label, onPress, disabled, fill, compact }: { label: string; onPress: () => void; disabled?: boolean; fill?: boolean; compact?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.primary, fill && styles.fill, compact && styles.compact, disabled && styles.primaryDisabled]}
    >
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

// Ink hairline, can repeat down a list.
export function SecondaryButton({ label, onPress, accessibilityLabel, quiet, disabled }: { label: string; onPress: () => void; accessibilityLabel?: string; quiet?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.secondary, (quiet || disabled) && styles.secondaryQuiet]}
    >
      <Text style={[styles.secondaryText, (quiet || disabled) && styles.secondaryTextQuiet]}>{label}</Text>
    </Pressable>
  );
}

// Text only, low emphasis.
export function TertiaryButton({ label, onPress, fill }: { label: string; onPress: () => void; fill?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.tertiary, fill && styles.fill]}>
      <Text style={styles.tertiaryText}>{label}</Text>
    </Pressable>
  );
}

// Label above in mono, never as a placeholder. Focus puts an ink ring on the box.
type FieldProps = Omit<ComponentProps<typeof TextInput>, "style"> & {
  label: string;
  hideLabel?: boolean;
  inputRef?: Ref<TextInputHandle>;
  style?: StyleProp<ViewStyle>;
};

export function Field({ label, hideLabel, inputRef, style, multiline, ...input }: FieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, style]}>
      {hideLabel ? null : <Text style={type.monoSection}>{label}</Text>}
      <TextInput
        {...input}
        ref={inputRef}
        multiline={multiline}
        scrollEnabled={multiline ? false : undefined}
        accessibilityLabel={label}
        placeholderTextColor={bridge.labelSecondary}
        selectionColor={bridge.labelPrimary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.fieldBox, multiline && styles.fieldMultiline, focused && styles.fieldFocused]}
      />
    </View>
  );
}

export function FieldButton({ label, value, placeholder, focused, onPress, style }: { label: string; value: string | null; placeholder: string; focused?: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.field, style]}>
      <Label>{label}</Label>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `${label}, ${value}` : label}
        onPress={onPress}
        style={[styles.fieldBox, styles.fieldButtonBox, focused && styles.fieldFocused]}
      >
        <Text style={[styles.fieldValue, !value && styles.mutedText]} numberOfLines={1}>
          {value ?? placeholder}
        </Text>
      </Pressable>
    </View>
  );
}

export function SearchBox(props: { placeholder: string; value: string; onChangeText: (text: string) => void }) {
  return (
    <View style={styles.search}>
      <Image source={require("../assets/images/icon-search.svg")} style={styles.searchIcon} />
      <TextInput
        {...props}
        accessibilityLabel={props.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor={bridge.labelSecondary}
        selectionColor={bridge.labelPrimary}
        style={styles.searchInput}
      />
    </View>
  );
}

// The onboarding top bar: just a back chevron. The Figma component can also show the step count as a title, but the
// onboarding frames leave it blank.
export function BackBar({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.backBar}>
      <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={styles.backButton}>
        <Image source={require("../assets/images/onboarding/chevron-left.svg")} style={styles.chevron} />
      </Pressable>
    </View>
  );
}

// Buttons pinned to the bottom of an onboarding screen.
export function OnboardingFooter({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.onboardingFooter, { paddingBottom: Math.max(insets.bottom, 40) }]}>{children}</View>;
}

// The shared onboarding layout: back chevron, big title, scrolling body and buttons pinned to the bottom.
export function OnboardingScreen({
  title,
  subtitle,
  onBack,
  footer,
  children,
  bodyStyle,
  subtitleStyle,
}: {
  title: string;
  subtitle: string;
  onBack: () => void;
  footer: ReactNode;
  children?: ReactNode;
  bodyStyle?: StyleProp<ViewStyle>;
  subtitleStyle?: ComponentProps<typeof Text>["style"];
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.onboardingScreen, { paddingTop: insets.top }]}>
      <BackBar onBack={onBack} />
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={[styles.onboardingBody, bodyStyle]}>
        <Text style={type.bigTitle}>{title}</Text>
        <Text style={[styles.onboardingSubtitle, subtitleStyle]}>{subtitle}</Text>
        {children}
      </ScrollView>
      <OnboardingFooter>{footer}</OnboardingFooter>
    </KeyboardAvoidingView>
  );
}

export const sharedStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  headline: {
    fontFamily: fonts.bold,
    fontSize: 52,
    lineHeight: 56,
    letterSpacing: -1,
    color: colors.ink,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
  },
  footer: {
    paddingTop: 16,
    paddingHorizontal: SCREEN_MARGIN,
    alignItems: "center",
    gap: 8,
  },
});

const styles = StyleSheet.create({
  screen: sharedStyles.screen,
  headline: sharedStyles.headline,
  subtitle: sharedStyles.subtitle,
  footer: sharedStyles.footer,
  divider: {
    height: 0.5,
    backgroundColor: colors.line,
  },
  dividerSoft: {
    height: 0.67,
    backgroundColor: colors.lineSoft,
  },
  mutedText: {
    color: colors.muted,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
    textTransform: "uppercase",
  },
  navBar: {
    height: 58.5,
    paddingLeft: 25,
    paddingRight: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navTitle: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.ink,
    textTransform: "uppercase",
  },
  navSide: {
    minWidth: 56,
  },
  navSideRight: {
    alignItems: "flex-end",
  },
  navArrow: {
    width: 11,
    height: 16,
  },
  navDisabled: {
    opacity: 0.35,
  },
  primary: {
    width: 240,
    height: 52,
    paddingHorizontal: 32,
    borderRadius: 999,
    backgroundColor: bridge.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  fill: {
    width: "100%",
  },
  compact: {
    width: undefined,
  },
  primaryDisabled: {
    opacity: 0.35,
  },
  primaryText: {
    ...type.bodyRow,
    color: bridge.accentOn,
  },
  secondary: {
    height: 44,
    paddingHorizontal: BRIDGE_MARGIN,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: bridge.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryQuiet: {
    borderColor: bridge.separator,
  },
  secondaryText: type.bodyRow,
  secondaryTextQuiet: {
    color: bridge.labelSecondary,
  },
  tertiary: {
    width: 240,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  tertiaryText: {
    ...type.bodyRow,
    color: bridge.labelSecondary,
  },
  field: {
    gap: 8,
  },
  fieldBox: {
    ...type.bodyRow,
    height: 52,
    paddingHorizontal: 16,
    // The frames draw the box as a pill (radius 34 on a 52pt box), though the component note says radius 8.
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: bridge.bgSurface,
    ...noWebOutline,
  },
  fieldMultiline: {
    height: undefined,
    minHeight: 160,
    paddingTop: 14,
    paddingBottom: 14,
    borderRadius: 8,
    textAlignVertical: "top",
  },
  fieldFocused: {
    borderColor: bridge.borderStrong,
  },
  fieldButtonBox: {
    justifyContent: "center",
  },
  fieldValue: {
    fontFamily: fonts.regular,
    fontSize: 17,
    color: colors.ink,
  },
  search: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: bridge.bgSurface,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchIcon: {
    width: 16,
    height: 16,
  },
  searchInput: {
    ...type.bodyDefault,
    flex: 1,
    height: 44,
    ...noWebOutline,
  },
  backBar: {
    height: 60,
    paddingHorizontal: BRIDGE_MARGIN,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
  },
  chevron: {
    width: 24,
    height: 24,
  },
  onboardingScreen: {
    flex: 1,
    backgroundColor: bridge.bgBase,
    overflow: "hidden",
  },
  onboardingBody: {
    paddingTop: 40,
    paddingHorizontal: BRIDGE_MARGIN,
    paddingBottom: 20,
    gap: 16,
  },
  onboardingSubtitle: {
    ...type.bodyRow,
    color: bridge.labelSecondary,
  },
  onboardingFooter: {
    paddingTop: 16,
    paddingHorizontal: BRIDGE_MARGIN,
    alignItems: "center",
    gap: 8,
  },
});
